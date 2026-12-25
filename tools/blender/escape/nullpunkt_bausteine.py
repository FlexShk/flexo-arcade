# Nullpunkt, Raum 1: Blender-Bausteine. Ablauf: mkdir -p /tmp/w/r; cd /tmp/w; nullpunkt_see.py, dann nullpunkt_wohnen.py grund|kamin|steh|pendel|decke|regal 100 40, nullpunkt_gang|server|titel.py 100 48, zuletzt nullpunkt_fertig.py wohnen gang server titel
import bpy, math, random, numpy as np, sys, os
from mathutils import Vector
random.seed(4); np.random.seed(4)
def neu():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'
    s.render.resolution_x=1920; s.render.resolution_y=1080
    s.cycles.use_denoising=True; s.cycles.denoiser='OPENIMAGEDENOISE'
    s.cycles.max_bounces=7; s.cycles.diffuse_bounces=4; s.cycles.glossy_bounces=4; s.cycles.transmission_bounces=6
    s.cycles.caustics_reflective=False; s.cycles.caustics_refractive=False; s.cycles.sample_clamp_indirect=4
    s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.03
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.02,.05,.09,1); w.node_tree.nodes['Background'].inputs[1].default_value=.25
    s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'
    return s
def mat(name,col,rough=.5,metal=0,bump=0,scale=8,var=0,spec=.5,coat=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Specular IOR Level'].default_value=spec; b.inputs['Coat Weight'].default_value=coat
    if bump or var:
        t=n.new('ShaderNodeTexCoord'); z=n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=scale; z.inputs['Detail'].default_value=8; l.new(t.outputs['Object'],z.inputs['Vector'])
        if var:
            r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.3; r.color_ramp.elements[1].position=.72
            r.color_ramp.elements[0].color=(*[c*(1-var) for c in col],1); r.color_ramp.elements[1].color=(*[min(1,c*(1+var)) for c in col],1)
            l.new(z.outputs['Fac'],r.inputs[0]); l.new(r.outputs[0],b.inputs['Base Color'])
            q=n.new('ShaderNodeMapRange'); q.inputs[3].default_value=max(.03,rough-.12); q.inputs[4].default_value=min(1,rough+.12); l.new(z.outputs['Fac'],q.inputs[0]); l.new(q.outputs[0],b.inputs['Roughness'])
        if bump:
            z2=n.new('ShaderNodeTexNoise'); z2.inputs['Scale'].default_value=scale*9; z2.inputs['Detail'].default_value=6; l.new(t.outputs['Object'],z2.inputs['Vector'])
            u=n.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.01; l.new(z2.outputs['Fac'],u.inputs['Height']); l.new(u.outputs[0],b.inputs['Normal'])
    return m
def holz(name,a,b_,rough=.4,achse=2):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF']; b.inputs['Roughness'].default_value=rough
    t=n.new('ShaderNodeTexCoord'); p=n.new('ShaderNodeMapping'); s=[14,14,14]; s[achse]=.9; p.inputs['Scale'].default_value=s
    z=n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=2.2; z.inputs['Detail'].default_value=9; z.inputs['Distortion'].default_value=.6
    r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(*a,1); r.color_ramp.elements[1].color=(*b_,1); r.color_ramp.elements[0].position=.33; r.color_ramp.elements[1].position=.68
    l.new(t.outputs['Object'],p.inputs[0]); l.new(p.outputs[0],z.inputs['Vector']); l.new(z.outputs['Fac'],r.inputs[0]); l.new(r.outputs[0],b.inputs['Base Color'])
    return m
def leucht(name,col,s):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(0,0,0,1); b.inputs['Emission Color'].default_value=(*col,1); b.inputs['Emission Strength'].default_value=s; return m
def glas(name,col=(.85,.97,1),alpha=.12,rough=.02):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear()
    o=n.new('ShaderNodeOutputMaterial'); x=n.new('ShaderNodeMixShader'); f=n.new('ShaderNodeFresnel'); f.inputs[0].default_value=1.45; t=n.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value=(*col,1); g=n.new('ShaderNodeBsdfGlossy'); g.inputs[1].default_value=rough
    l.new(f.outputs[0],x.inputs[0]); l.new(t.outputs[0],x.inputs[1]); l.new(g.outputs[0],x.inputs[2]); l.new(x.outputs[0],o.inputs[0]); return m
def kiste(x,y,z,b,t,h,m,bev=.006,rot=(0,0,0)):
    """Mittelpunkt x,y; z = Unterkante"""
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z+h/2),rotation=rot); o=bpy.context.object; o.scale=(b,t,h); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev: d=o.modifiers.new('b','BEVEL'); d.width=min(bev,min(b,t,h)*.45); d.segments=3; [setattr(p,'use_smooth',True) for p in o.data.polygons]
    if bev: w=o.modifiers.new('wn','WEIGHTED_NORMAL')
    o.data.materials.append(m); return o
def zyl(x,y,z,r,h,m,rot=(0,0,0),r2=None,v=48,bev=0):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=v,radius=r,depth=h,location=(x,y,z+h/2),rotation=rot)
    else: bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r,radius2=r2,depth=h,location=(x,y,z+h/2),rotation=rot)
    o=bpy.context.object
    for p in o.data.polygons: p.use_smooth=len(p.vertices)==4
    if bev: d=o.modifiers.new('b','BEVEL'); d.width=bev; d.segments=3; d.limit_method='ANGLE'
    o.data.materials.append(m); return o
def kugel(x,y,z,r,m,sc=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=r,location=(x,y,z)); o=bpy.context.object; o.scale=sc; bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o
def rohr(pts,r,m):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=4; s=c.splines.new('POLY'); s.points.add(len(pts)-1)
    for i,p in enumerate(pts): s.points[i].co=(*p,1)
    o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); c.materials.append(m); return o
def bogen(pts,r,m,n=24):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=5; c.resolution_u=n; s=c.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u=True; s.order_u=4
    for i,p in enumerate(pts): s.points[i].co=(*p,1)
    o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); c.materials.append(m); return o
def flaeche(x,y,z,b,h,col,w,rot=(0,0,0)):
    d=bpy.data.lights.new('l','AREA'); d.shape='RECTANGLE'; d.size=b; d.size_y=h; d.color=col; d.energy=w; o=bpy.data.objects.new('l',d); o.location=(x,y,z); o.rotation_euler=rot; bpy.context.collection.objects.link(o); o.visible_camera=False; return o
def punktl(x,y,z,col,w,r=.05):
    d=bpy.data.lights.new('l','POINT'); d.color=col; d.energy=w; d.shadow_soft_size=r; o=bpy.data.objects.new('l',d); o.location=(x,y,z); o.visible_glossy=False; bpy.context.collection.objects.link(o); return o
def spot(pos,ziel,col,w,winkel=50,r=.05,weich=.5):
    d=bpy.data.lights.new('l','SPOT'); d.color=col; d.energy=w; d.spot_size=math.radians(winkel); d.spot_blend=weich; d.shadow_soft_size=r; o=bpy.data.objects.new('l',d); o.location=pos; o.rotation_euler=(Vector(ziel)-Vector(pos)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o); return o
def kamera(pos,ziel,lens=24):
    d=bpy.data.cameras.new('k'); d.lens=lens; o=bpy.data.objects.new('k',d); o.location=pos; o.rotation_euler=(Vector(ziel)-Vector(pos)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o); bpy.context.scene.camera=o; return o
def bildflaeche(img,x,y,z,b,h,s=1,rot=(math.pi/2,0,0)):
    bpy.ops.mesh.primitive_plane_add(size=1,location=(x,y,z),rotation=rot); o=bpy.context.object; o.scale=(b,h,1)
    m=bpy.data.materials.new('bild'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear()
    t=n.new('ShaderNodeTexImage'); t.image=img; e=n.new('ShaderNodeEmission'); e.inputs[1].default_value=s; q=n.new('ShaderNodeOutputMaterial'); l.new(t.outputs[0],e.inputs[0]); l.new(e.outputs[0],q.inputs[0]); o.data.materials.append(m); return o
def text3(s,x,y,z,gr,m,rot=(math.pi/2,0,0),al='CENTER'):
    c=bpy.data.curves.new('t','FONT'); c.body=s; c.size=gr; c.align_x=al; c.extrude=.001; o=bpy.data.objects.new('t',c); o.location=(x,y,z); o.rotation_euler=rot; bpy.context.collection.objects.link(o); c.materials.append(m); return o
def sockel(x,y,z,b,h,m,rot): return kiste(x,y,z,b,.02,h,m,.004,rot)
def punkte(objs):
    """Bildkoordinaten von Weltpunkten"""
    from bpy_extras.object_utils import world_to_camera_view as w
    bpy.context.view_layer.update(); s=bpy.context.scene
    for k,p in objs.items(): v=w(s,s.camera,Vector(p)); print('PUNKT',k,round(v.x*1920),round((1-v.y)*1080))
def render(p,spp=96,proz=100,exr=False):
    s=bpy.context.scene; s.cycles.samples=spp; s.render.resolution_percentage=proz
    s.render.image_settings.file_format='OPEN_EXR' if exr else 'PNG'
    s.render.filepath=p; bpy.ops.render.render(write_still=True)
def kiste(x,y,z,b,t,h,m,bev=.006,rot=(0,0,0)):
    v=[(sx*b/2,sy*t/2,sz*h/2) for sx in(-1,1) for sy in(-1,1) for sz in(-1,1)]
    f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    me=bpy.data.meshes.new('k'); me.from_pydata(v,[],f); o=bpy.data.objects.new('k',me); bpy.context.collection.objects.link(o); o.location=(x,y,z+h/2); o.rotation_euler=rot
    if bev:
        d=o.modifiers.new('b','BEVEL'); d.width=min(bev,min(b,t,h)*.45); d.segments=3; o.modifiers.new('wn','WEIGHTED_NORMAL')
        for p in me.polygons: p.use_smooth=True
    me.materials.append(m); return o
