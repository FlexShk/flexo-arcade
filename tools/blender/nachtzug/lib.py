import bpy, math, random, json, sys
from mathutils import Vector
R=math.radians
import os
F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'fonts','')  # Limelight-Regular.ttf aus google/fonts
AUS=os.environ.get('AUS','/tmp/nachtzug/'); os.makedirs(AUS,exist_ok=True)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'
    s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True
    w.node_tree.nodes['Background'].inputs[0].default_value=(.01,.016,.03,1); w.node_tree.nodes['Background'].inputs[1].default_value=.5
    s.cycles.max_bounces=6; s.cycles.sample_clamp_indirect=4; s.cycles.caustics_reflective=False; s.cycles.caustics_refractive=False
    return s
_m={}
def mat(name,col=(.5,.5,.5),rough=.5,metal=0,emit=0,tex=None,scale=6,col2=None,bump=0,coat=0,trans=0,sheen=0,stretch=(1,1,1)):
    if name in _m and _m[name] in list(bpy.data.materials): return _m[name]
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if coat: b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.12
    if trans: b.inputs['Transmission Weight'].default_value=trans
    if sheen: b.inputs['Sheen Weight'].default_value=sheen
    if emit: b.inputs['Emission Color'].default_value=(*col,1); b.inputs['Emission Strength'].default_value=emit
    if tex:
        tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=stretch
        nt.links.new(tc.outputs['Object'],mp.inputs[0])
        if tex=='wood':
            t=nt.nodes.new('ShaderNodeTexWave'); t.inputs['Scale'].default_value=scale; t.inputs['Distortion'].default_value=7; t.inputs['Detail'].default_value=4; t.inputs['Detail Scale'].default_value=1.4; out=t.outputs['Fac']
        elif tex=='check':
            t=nt.nodes.new('ShaderNodeTexChecker'); t.inputs['Scale'].default_value=scale; out=t.outputs['Fac']
        else:
            t=nt.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale; t.inputs['Detail'].default_value=8; out=t.outputs['Fac']
        nt.links.new(mp.outputs[0],t.inputs['Vector'])
        r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(*col,1); r.color_ramp.elements[1].color=(*(col2 or tuple(c*.45 for c in col)),1)
        r.color_ramp.elements[0].position=.25; r.color_ramp.elements[1].position=.8
        nt.links.new(out,r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color'])
        if bump:
            bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.01
            nt.links.new(out,bp.inputs['Height']); nt.links.new(bp.outputs[0],b.inputs['Normal'])
    _m[name]=m; return m
def holdout(name='loch'):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear()
    o=nt.nodes.new('ShaderNodeOutputMaterial'); h=nt.nodes.new('ShaderNodeHoldout'); nt.links.new(h.outputs[0],o.inputs[0]); return m
def fin(o,m,bev=0,smooth=False,seg=3):
    if m: o.data.materials.clear(); o.data.materials.append(m)
    if bev:
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='ANGLE'
    if smooth or bev:
        for p in o.data.polygons: p.use_smooth=True
        if not smooth:
            w=o.modifiers.new('w','WEIGHTED_NORMAL')
    return o
def box(c,s,m,bev=.004,rot=(0,0,0),seg=3):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c,rotation=tuple(R(a) for a in rot)); o=bpy.context.object
    o.scale=s; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); return fin(o,m,bev,seg=seg)
def cyl(c,r,h,m,rot=(0,0,0),bev=0,v=40,r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=c,rotation=tuple(R(a) for a in rot),vertices=v)
    else: bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r2,depth=h,location=c,rotation=tuple(R(a) for a in rot),vertices=v)
    o=bpy.context.object; fin(o,m,bev)
    for p in o.data.polygons: p.use_smooth=len(p.vertices)==4
    return o
def ball(c,r,m,s=(1,1,1),rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=c,segments=32,ring_count=16,rotation=tuple(R(a) for a in rot)); o=bpy.context.object; o.scale=s
    return fin(o,m,0,True)
def torus(c,r,t,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,location=c,rotation=tuple(R(a) for a in rot),major_segments=48,minor_segments=10); return fin(bpy.context.object,m,0,True)
def lathe(c,prof,m,v=40,rot=(0,0,0),scale=1):
    vs=[];fs=[];n=len(prof)
    for i in range(v):
        a=2*math.pi*i/v
        for r,z in prof: vs.append((r*math.cos(a)*scale,r*math.sin(a)*scale,z*scale))
    for i in range(v):
        for j in range(n-1): fs.append((i*n+j,((i+1)%v)*n+j,((i+1)%v)*n+j+1,i*n+j+1))
    me=bpy.data.meshes.new('l'); me.from_pydata(vs,[],fs); o=bpy.data.objects.new('l',me); bpy.context.collection.objects.link(o)
    o.location=c; o.rotation_euler=tuple(R(a) for a in rot); return fin(o,m,0,True)
def poly(pts,m,thick=0,loc=(0,0,0),rot=(0,0,0),bev=0):
    me=bpy.data.meshes.new('p'); me.from_pydata([(x,y,0) for x,y in pts],[],[tuple(range(len(pts)))]); o=bpy.data.objects.new('p',me); bpy.context.collection.objects.link(o)
    o.location=loc; o.rotation_euler=tuple(R(a) for a in rot); o.data.materials.append(m)
    if thick: s=o.modifiers.new('s','SOLIDIFY'); s.thickness=thick; s.offset=0
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=2
    return o
def curtain(x0,x1,y,z0,z1,m,folds=7,depth=.05,pinch=0):
    vs=[];fs=[];N=folds*12;H=14
    for j in range(H+1):
        t=j/H; z=z0+(z1-z0)*t
        for i in range(N+1):
            u=i/N; xx=x0+(x1-x0)*u
            if pinch: k=1-pinch*math.exp(-((t-.42)/.16)**2); xx=x0+(xx-x0)*k
            vs.append((xx,y+depth*math.sin(u*folds*2*math.pi)*(1.1-.35*t),z))
    for j in range(H):
        for i in range(N): a=j*(N+1)+i; fs.append((a,a+1,a+N+2,a+N+1))
    me=bpy.data.meshes.new('c'); me.from_pydata(vs,[],fs); o=bpy.data.objects.new('c',me); bpy.context.collection.objects.link(o)
    return fin(o,m,0,True)
def text(s,c,size,m,rot=(90,0,0),font='Limelight-Regular.ttf',ex=.002,align='CENTER'):
    cu=bpy.data.curves.new('t','FONT'); cu.body=s; cu.size=size; cu.extrude=ex; cu.align_x=align; cu.align_y='CENTER'; cu.font=bpy.data.fonts.load(F+font,check_existing=True)
    o=bpy.data.objects.new('t',cu); bpy.context.collection.objects.link(o); o.location=c; o.rotation_euler=tuple(R(a) for a in rot); cu.materials.append(m); return o
def area(c,size,power,col,target=None,sy=None,rot=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=col; l.size=size
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('a',l); bpy.context.collection.objects.link(o); o.location=c
    if target is not None: o.rotation_euler=(Vector(target)-Vector(c)).to_track_quat('-Z','Y').to_euler()
    if rot: o.rotation_euler=tuple(R(a) for a in rot)
    o.visible_camera=False; return o
def point(c,power,col,r=.04):
    l=bpy.data.lights.new('p','POINT'); l.energy=power; l.color=col; l.shadow_soft_size=r
    o=bpy.data.objects.new('p',l); bpy.context.collection.objects.link(o); o.location=c; return o
def cam(c,t,lens,shift=(0,0),dof=None,f=2.8):
    d=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',d); bpy.context.collection.objects.link(o); o.location=c
    o.rotation_euler=(Vector(t)-Vector(c)).to_track_quat('-Z','Y').to_euler(); d.lens=lens; d.shift_x,d.shift_y=shift; d.clip_start=.01
    if dof: d.dof.use_dof=True; d.dof.focus_distance=dof; d.dof.aperture_fstop=f
    bpy.context.scene.camera=o; return o
def lampe(c,h=.3,on=24,brass=None,shade=None):
    x,y,z=c; b=brass or mat('brass')
    lathe(c,[(0,0),(.075,0),(.075,.012),(.03,.03),(.014,.05),(.012,h*.55),(.02,h*.6),(.008,h*.66),(.008,h)],b)
    s=lathe(c,[(.115,h*.62),(.112,h*.66),(.05,h*1.08),(.048,h*1.08),(.108,h*.655),(.115,h*.62)],shade)
    ball((x,y,z+h*.75),.024,mat('birne',(1,.62,.28),emit=22)); point((x,y,z+h*.62),on,(1,.6,.28),.05)
def render(path,w=1920,h=1080,sp=128,alpha=False):
    s=bpy.context.scene; q=float(sys.argv[1]) if len(sys.argv)>1 else 1
    s.render.resolution_x=int(w*q); s.render.resolution_y=int(h*q); s.cycles.samples=min(sp,64) if q==1 else 36
    s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.02 if q==1 else .06; s.cycles.use_denoising=True; s.cycles.denoiser='OPENIMAGEDENOISE'
    s.render.film_transparent=alpha; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA' if alpha else 'RGB'
    s.render.filepath=path; bpy.ops.render.render(write_still=True)
def proj(pts,path):
    from bpy_extras.object_utils import world_to_camera_view as w
    s=bpy.context.scene; bpy.context.view_layer.update(); s.render.resolution_x=1920; s.render.resolution_y=1080
    out={}
    for k,v in pts.items():
        L=[w(s,s.camera,Vector(p)) for p in v]; out[k]=[[round(a.x*1920),round((1-a.y)*1080)] for a in L]
    json.dump(out,open(path,'w'),indent=1); print(out)
def std():
    """gemeinsame Materialien"""
    _m.clear()
    mat('holz',(.15,.055,.021),.32,tex='noise',scale=22,col2=(.07,.023,.009),coat=.5,stretch=(1,1,.05))
    mat('holz_h',(.3,.125,.045),.3,tex='noise',scale=16,col2=(.12,.045,.017),coat=.6,stretch=(1,1,.08))
    mat('brass',(.78,.53,.22),.22,1); mat('messing_alt',(.5,.34,.15),.38,1)
    mat('samt',(.16,.012,.025),.85,sheen=.7,tex='noise',scale=60,col2=(.08,.006,.013)); mat('samt_blau',(.02,.05,.11),.85,sheen=.6)
    mat('leder',(.13,.045,.02),.42,tex='noise',scale=70,col2=(.06,.02,.01),bump=.25); mat('schwarz',(.012,.012,.014),.3,coat=.4)
    mat('teppich',(.12,.012,.022),.95,tex='noise',scale=120,col2=(.05,.006,.012),bump=.4); mat('decke',(.55,.47,.34),.6)
    mat('papier',(.72,.64,.48),.8,tex='noise',scale=9,col2=(.6,.5,.34)); mat('marmor',(.05,.055,.06),.14,tex='noise',scale=7,col2=(.4,.38,.34),coat=.5)
    mat('leinen',(.6,.58,.55),.9,tex='noise',scale=40,col2=(.5,.48,.45)); mat('schirm',(.9,.42,.13),.7,emit=1.6); mat('chrom',(.7,.72,.75),.12,1)
    mat('glas',(1,1,1),.02,trans=1); mat('cognac',(.55,.16,.02),.05,trans=.8); mat('tinte',(.03,.02,.02),.8)
