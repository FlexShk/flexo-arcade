"""Bausteine fuer die vorgerenderten Bilder von Raum 2 (Blender/Cycles, CPU)."""
import bpy, bmesh, math, random, os
from mathutils import Vector, Matrix
T=os.path.join(os.path.dirname(os.path.abspath(__file__)),'tex')
pi=math.pi
M={}
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); M.clear()
def _nt(name):
    m=bpy.data.materials.new(name); m.use_nodes=True
    return m,m.node_tree,m.node_tree.nodes['Principled BSDF']
def mat(name,col,rough=.5,metal=0,noise=0,scale=8,bump=0,emit=0,trans=0,coat=0,spec=.5):
    if name in M: return M[name]
    m,nt,b=_nt(name)
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Transmission Weight'].default_value=trans; b.inputs['Specular IOR Level'].default_value=spec
    if emit: b.inputs['Emission Color'].default_value=(*col,1); b.inputs['Emission Strength'].default_value=emit
    if noise or bump:
        tc=nt.nodes.new('ShaderNodeTexCoord'); n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=6
        nt.links.new(tc.outputs['Object'],n.inputs['Vector'])
        if noise:
            r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.3; r.color_ramp.elements[1].position=.72
            r.color_ramp.elements[0].color=(*[c*(1-noise) for c in col],1); r.color_ramp.elements[1].color=(*[min(1,c*(1+noise*.4)) for c in col],1)
            nt.links.new(n.outputs['Fac'],r.inputs['Fac']); nt.links.new(r.outputs['Color'],b.inputs['Base Color'])
            q=nt.nodes.new('ShaderNodeMapRange'); q.inputs['To Min'].default_value=min(1,rough+.18); q.inputs['To Max'].default_value=max(.03,rough-.1)
            nt.links.new(n.outputs['Fac'],q.inputs['Value']); nt.links.new(q.outputs['Result'],b.inputs['Roughness'])
        if bump:
            bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.02
            nt.links.new(n.outputs['Fac'],bp.inputs['Height']); nt.links.new(bp.outputs['Normal'],b.inputs['Normal'])
    M[name]=m; return m
def wood(name,a,b_,axis='x',rough=.42,scale=1.0,coat=.15):
    if name in M: return M[name]
    m,nt,b=_nt(name); N=nt.nodes; L=nt.links
    tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping')
    st={'x':(1.2,14,14),'y':(14,1.2,14),'z':(14,14,1.2)}[axis]; mp.inputs['Scale'].default_value=[s*scale for s in st]
    oi=N.new('ShaderNodeObjectInfo'); ad=N.new('ShaderNodeVectorMath'); ad.operation='ADD'
    ml=N.new('ShaderNodeMath'); ml.operation='MULTIPLY'; ml.inputs[1].default_value=37
    n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=2.2; n.inputs['Detail'].default_value=9; n.inputs['Distortion'].default_value=1.1
    r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.33; r.color_ramp.elements[1].position=.68
    r.color_ramp.elements[0].color=(*a,1); r.color_ramp.elements[1].color=(*b_,1)
    bp=N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.18; bp.inputs['Distance'].default_value=.01
    L.new(tc.outputs['Object'],ad.inputs[0]); L.new(oi.outputs['Random'],ml.inputs[0]); L.new(ml.outputs[0],ad.inputs[1])
    L.new(ad.outputs[0],mp.inputs['Vector']); L.new(mp.outputs[0],n.inputs['Vector']); L.new(n.outputs['Fac'],r.inputs['Fac']); L.new(r.outputs[0],b.inputs['Base Color'])
    L.new(n.outputs['Fac'],bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
    b.inputs['Roughness'].default_value=rough; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.25
    M[name]=m; return m
def img(name,rough=.7,emit=0):
    if 'i_'+name in M: return M['i_'+name]
    m,nt,b=_nt('i_'+name); t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(f'{T}/{name}.png'); t.extension='EXTEND'
    nt.links.new(t.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=rough
    if emit: nt.links.new(t.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=emit
    M['i_'+name]=m; return m
# Palette
def brass(): return mat('messing',(.72,.46,.16),.24,1,.35,9)
def brassd(): return mat('messing_alt',(.42,.25,.09),.4,1,.5,12)
def steel(): return mat('stahl',(.52,.54,.57),.28,1,.3,14)
def iron(): return mat('eisen',(.05,.05,.055),.5,.9,.3,20)
def oak(ax='x'): return wood('eiche_'+ax,(.10,.045,.018),(.27,.135,.06),ax)
def mahag(ax='z'): return wood('mahagoni_'+ax,(.055,.016,.008),(.17,.055,.024),ax,.3,1,.4)
def glass():
    if 'glas' in M: return M['glas']
    m=mat('glas',(1,1,1),.02,0,trans=1); m.node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value=1.2; return m
def _add(me,name,m):
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o)
    if m: o.data.materials.append(m)
    return o
def box(p,s,m,bev=.006,rot=(0,0,0)):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); 
    for v in bm.verts: v.co=Vector((v.co.x*s[0],v.co.y*s[1],v.co.z*s[2]))
    if bev: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(bev,min(s)*.3),segments=2,affect='EDGES',profile=.6)
    me=bpy.data.meshes.new('box'); bm.to_mesh(me); bm.free(); o=_add(me,'box',m); o.location=p; o.rotation_euler=rot; return o
def lathe(prof,m,p=(0,0,0),rot=(0,0,0),seg=48,scale=1):
    vs=[];fs=[];n=len(prof)
    for i in range(seg):
        a=2*pi*i/seg
        for r,z in prof: vs.append((r*math.cos(a)*scale,r*math.sin(a)*scale,z*scale))
    for i in range(seg):
        for k in range(n-1): j=(i+1)%seg; fs.append((i*n+k,j*n+k,j*n+k+1,i*n+k+1))
    me=bpy.data.meshes.new('lathe'); me.from_pydata(vs,[],fs); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-6)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    for f in me.polygons: f.use_smooth=True
    o=_add(me,'lathe',m); o.location=p; o.rotation_euler=rot; md=o.modifiers.new('e','EDGE_SPLIT'); md.split_angle=.7; return o
def cyl(p,r,h,m,rot=(0,0,0),seg=40,bev=.12):
    b=min(r,h)*bev; return lathe([(0,-h/2),(r-b,-h/2),(r,-h/2+b),(r,h/2-b),(r-b,h/2),(0,h/2)],m,p,rot,seg)
def tube(a,b,r,m,seg=14):
    a,b=Vector(a),Vector(b); d=b-a; o=cyl((a+b)/2,r,d.length,m,(0,0,0),seg,.05); o.rotation_mode='QUATERNION'; o.rotation_quaternion=d.to_track_quat('Z','Y'); return o
def ring(p,R,r,m,rot=(0,0,0)):
    return lathe([(R+r*math.cos(a),r*math.sin(a)) for a in [2*pi*k/12 for k in range(13)]],m,p,rot,64)
def ball(p,r,m,s=(1,1,1),rot=(0,0,0)):
    o=lathe([(r*math.sin(a),-r*math.cos(a)) for a in [pi*k/16 for k in range(17)]],m,p,rot,28); o.scale=s; return o
def wire(pts,r,m,cyc=False):
    c=bpy.data.curves.new('w','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=3; s=c.splines.new('NURBS'); s.points.add(len(pts)-1)
    for q,pp in zip(s.points,pts): q.co=(*pp,1)
    s.use_endpoint_u=not cyc; s.use_cyclic_u=cyc; s.order_u=4 if len(pts)>3 else len(pts); return _add(c,'wire',m)
def gear(z,mod,th,m,p=(0,0,0),rot=(0,0,0),ang=0,spokes=5):
    """Zahnrad, Teilkreisradius = z*mod/2, Achse lokal Z."""
    c=bpy.data.curves.new('gear','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=th/2; c.bevel_depth=min(th*.12,mod*.12); c.bevel_resolution=1
    R=z*mod/2; ro,ri=R+mod*.95,R-mod*1.15; pts=[]
    for i in range(z):
        a=2*pi*i/z+ang; w=2*pi/z
        for da,r in ((-.29,ri),(-.23,R),(-.11,ro),(.11,ro),(.23,R),(.29,ri)): pts.append(((r*math.cos(a+da*w)),(r*math.sin(a+da*w))))
    def sp(P):
        s=c.splines.new('POLY'); s.points.add(len(P)-1); s.use_cyclic_u=True
        for q,(x,y) in zip(s.points,P): q.co=(x,y,0,1)
    sp(pts); hub=max(R*.2,mod*1.6); rim=ri-mod*2.0; sp([(hub*.38*math.cos(t),hub*.38*math.sin(t)) for t in [2*pi*k/20 for k in range(20)]])
    if rim-hub>mod*2:
        for k in range(spokes):
            a0=2*pi*k/spokes+ang; g=mod*.9; P=[]
            for j in range(13):
                t=a0+g/rim*1.1+(2*pi/spokes-2.2*g/rim)*j/12; P.append((rim*math.cos(t),rim*math.sin(t)))
            for j in range(9):
                gg=min(g/hub*1.1,pi/spokes*.8); t=a0+2*pi/spokes-gg-(2*pi/spokes-2*gg)*j/8; P.append((hub*math.cos(t),hub*math.sin(t)))
            sp(P)
    o=_add(c,'gear',m); o.location=p; o.rotation_euler=rot; return o
def plane(p,w,h,m,rot=(0,0,0)):
    me=bpy.data.meshes.new('pl'); me.from_pydata([(-w/2,-h/2,0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0)],[],[(0,1,2,3)])
    uv=me.uv_layers.new(); 
    for l,c in zip(uv.data,((0,0),(1,0),(1,1),(0,1))): l.uv=c
    o=_add(me,'plane',m); o.location=p; o.rotation_euler=rot; return o
def disc(r,m,seg=64):
    me=bpy.data.meshes.new('disc'); P=[(r*math.cos(2*pi*i/seg),r*math.sin(2*pi*i/seg)) for i in range(seg)]
    me.from_pydata([(x,y,0) for x,y in P],[],[tuple(range(seg))]); uv=me.uv_layers.new()
    for l,(x,y) in zip(uv.data,P): l.uv=(.5+x/r/2,.5+y/r/2)
    return _add(me,'disc',m)
def parent(objs,loc=(0,0,0),rot=(0,0,0),scale=1):
    e=bpy.data.objects.new('grp',None); bpy.context.collection.objects.link(e)
    for o in objs:
        if o.parent is None: o.parent=e
    e.location=loc; e.rotation_euler=rot; e.scale=(scale,)*3; return e
def clock(r,tex,h,mi,m_case,loc,rot=(pi/2,0,0),hand=None,depth=.09,gl=True):
    """Wanduhr: Zifferblatt zeigt lokal nach +Z."""
    hand=hand or iron(); O=[]
    O.append(cyl((0,0,-depth/2),r*1.08,depth,m_case,seg=64)); d=disc(r,img(tex,.45)); d.location.z=.004; O.append(d)
    O.append(ring((0,0,.012),r*1.05,r*.07,m_case))
    for ang,l,w,z in ((((h%12)+mi/60)*pi/6,.55,.075,.014),(mi*pi/30,.86,.05,.02)):
        O.append(tube((-math.sin(ang)*r*.14,-math.cos(ang)*r*.14,z),(math.sin(ang)*r*l,math.cos(ang)*r*l,z),r*w*.5,hand,8))
    O.append(cyl((0,0,.02),r*.06,.02,hand))
    return parent(O,loc,rot)
def book(p,s,m,rot=(0,0,0)):
    a=box((0,0,0),s,m,.004); b=box((0.004,0,.0),(s[0]*.98,s[1]*1.01-.006,s[2]*.8),mat('papier',(.75,.66,.48),.8,0,.2,30),.001); return parent([a,b],p,rot)
def bottle(p,r,h,col,m=None,label=None):
    g=m or mat('fl_%s'%str(col),col,.06,0,trans=.75); 
    o=lathe([(0,0),(r*.95,0),(r,h*.03),(r,h*.62),(r*.85,h*.72),(r*.36,h*.8),(r*.34,h*.93),(r*.42,h*.94),(r*.42,h),(0,h)],g,p,seg=36)
    cyl((p[0],p[1],p[2]+h*1.03),r*.3,h*.1,mat('kork',(.35,.2,.1),.8,0,.4,60))
    if label:
        seg=12; w=1.7; vs=[];fs=[]
        for i in range(seg+1):
            a=-pi/2-w/2+w*i/seg
            for z in (h*.15,h*.5): vs.append((r*1.012*math.cos(a),r*1.012*math.sin(a),z))
        for i in range(seg): fs.append((2*i,2*i+2,2*i+3,2*i+1))
        me=bpy.data.meshes.new('lab'); me.from_pydata(vs,[],fs); q=_add(me,'lab',label); q.location=p
    return o
def light(kind,p,e,col=(1,1,1),size=.2,tgt=None,spot=60,blend=.5):
    l=bpy.data.lights.new('l',kind); l.energy=e; l.color=col
    if kind=='AREA': l.size=size
    elif kind!='SUN': l.shadow_soft_size=size
    if kind=='SPOT': l.spot_size=math.radians(spot); l.spot_blend=blend
    o=bpy.data.objects.new('l',l); bpy.context.collection.objects.link(o); o.location=p
    o.visible_camera=False
    if tgt is not None: o.rotation_euler=(Vector(tgt)-Vector(p)).to_track_quat('-Z','Y').to_euler()
    return o
def cam(p,t,lens=28,fstop=0,shift=(0,0)):
    c=bpy.data.cameras.new('c'); c.lens=lens; c.shift_x,c.shift_y=shift; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=p
    o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.camera=o
    if fstop: c.dof.use_dof=True; c.dof.aperture_fstop=fstop; c.dof.focus_distance=(Vector(t)-Vector(p)).length
    return o
def world(col,s):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=(*col,1); b.inputs[1].default_value=s
def project(pts):
    """3D-Punkte -> Pixel (1920x1080), fuer die Klickstellen."""
    from bpy_extras.object_utils import world_to_camera_view as w
    s=bpy.context.scene; bpy.context.view_layer.update(); r=[]
    for p in pts: v=w(s,s.camera,Vector(p)); r.append((round(v.x*1920),round((1-v.y)*1080)))
    return r
def render(out,w=1920,h=1080,spp=160,pct=100,exposure=0,look='AgX - Medium High Contrast'):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=spp; s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.03
    s.cycles.use_denoising=True; s.cycles.denoiser='OPENIMAGEDENOISE'; s.cycles.max_bounces=7; s.cycles.transmission_bounces=6; s.cycles.caustics_reflective=False; s.cycles.caustics_refractive=False; s.cycles.sample_clamp_indirect=4
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=pct
    s.view_settings.view_transform='AgX'; s.view_settings.look=look; s.view_settings.exposure=exposure
    s.render.image_settings.file_format='PNG'; s.render.filepath=os.path.abspath(out); bpy.ops.render.render(write_still=True)
