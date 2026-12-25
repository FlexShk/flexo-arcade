import sys; sys.path.insert(0,__import__("os").path.dirname(__import__("os").path.abspath(__file__))); from nullpunkt_bausteine import *
a=sys.argv[1:]; s=neu(); R=math.radians
beton=mat('beton',(.34,.35,.36),.7,bump=.25,scale=.8,var=.2); schwarz=mat('schwarz',(.012,.013,.015),.35,.6); nuss=holz('nuss',(.06,.032,.018),(.17,.095,.05),.45); wiese=mat('wiese',(.012,.026,.016),.95,bump=1,scale=6,var=.5); fels=mat('fels',(.05,.055,.06),.85,bump=1,scale=2,var=.4); weiss=mat('w',(.7,.7,.7),.5); steg=holz('steg',(.07,.055,.045),(.15,.12,.10),.7,0)
cy=leucht('cy',(.12,.85,1),10)
# Wasser
w=mat('wasser',(.004,.014,.022),.04); n=w.node_tree.nodes; l=w.node_tree.links; t=n.new('ShaderNodeTexCoord'); p=n.new('ShaderNodeMapping'); p.inputs['Scale'].default_value=(.35,1.5,1); z=n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=1.4; z.inputs['Detail'].default_value=5; u=n.new('ShaderNodeBump'); u.inputs['Strength'].default_value=.22; u.inputs['Distance'].default_value=.12
l.new(t.outputs['Object'],p.inputs[0]); l.new(p.outputs[0],z.inputs['Vector']); l.new(z.outputs['Fac'],u.inputs['Height']); l.new(u.outputs[0],n['Principled BSDF'].inputs['Normal']); kiste(0,0,-.02,160,120,.02,w,0)
# Ufer
import mathutils
nx,ny=120,60; v=[];f=[]
for j in range(ny):
    for i in range(nx):
        x=-45+90*i/(nx-1); y=4+40*j/(ny-1); no=mathutils.noise.noise((x*.25,y*.25,0)); h=-.6+min(1.25,(y-4-1.2*mathutils.noise.noise((x*.18,0,3)))*.75)+.25*no+max(0,y-20)*.36*(1+.3*mathutils.noise.noise((x*.08,y*.08,5)))
        if abs(x-1)<9.5 and 6<y<17: h=min(h,.55)
        v.append((x,y,h))
for j in range(ny-1):
    for i in range(nx-1): k=j*nx+i; f.append((k,k+1,k+nx+1,k+nx))
me=bpy.data.meshes.new('u'); me.from_pydata(v,[],f); o=bpy.data.objects.new('u',me); bpy.context.collection.objects.link(o); me.materials.append(wiese); [setattr(q,'use_smooth',True) for q in me.polygons]
for i in range(70):
    x=random.uniform(-26,28); o=kugel(x,4.4+1.2*mathutils.noise.noise((x*.18,0,3))+random.uniform(-.3,.7),random.uniform(-.05,.2),random.uniform(.18,.6),fels,(random.uniform(.8,1.6),1,random.uniform(.5,.8))); o.rotation_euler=(0,0,random.uniform(0,3))
# Haus: Sockel, Erdgeschoss Glas, Obergeschoss Betonriegel
kiste(1,11.5,.4,17,8,.35,beton,.02); kiste(1,12,3.75,17.6,8.4,.3,beton,.02)
g=glas('g',(.6,.8,.88)); kiste(1.4,8.6,.75,14,.03,3,g,0)
for i in range(8): kiste(-5.6+2*i,8.6,.75,.07,.14,3,schwarz,0)
kiste(-6.9,11.6,.75,1.2,7.4,3,beton,.02); kiste(1,15.4,.75,16,.2,3,nuss,0); kiste(1,12,.74,15,7,.02,mat('b',(.08,.08,.085),.3),0)
kiste(-1.5,11.8,4.05,9.5,6.6,2.7,beton,.03); kiste(-1.5,8.47,4.45,7.6,.06,1.9,mat('gl',(.01,.02,.025),.05),0)
for i in range(5): kiste(-5.3+1.9*i,8.43,4.45,.06,.08,1.9,schwarz,0)
kiste(6.8,8.0,4.05,5.6,.02,.9,glas('g3'),0)
# innen Möbel als Silhouetten, einziges Licht: Serverraum rot und Bildschirm cyan
kiste(-1.5,11,.76,3,1,.75,schwarz,.05); kiste(4,11,.76,2.6,1.1,.75,schwarz,.02); kiste(6.5,15.2,.76,1.0,.1,2.2,leucht('ro',(1,.10,.04),7),0); punktl(6.5,14.2,1.9,(1,.12,.05),160,.3); kiste(2.4,15.2,1.9,.5,.05,.35,cy,0); punktl(2.4,14.5,2.0,(.2,.85,1),55,.2)
kiste(1,8.0,.70,15,.03,.025,cy,0)
# Steg mit Ruderboot
for i in range(26): kiste(-9.5,-4.6+.42*i,.32,1.7,.38,.06,steg,.006)
for y in(-4.4,-1,2.4): [zyl(-9.5+q*.8,y,-1,.08,1.65,nuss) for q in(-1,1)]
zyl(-8.75,-4.4,.65,.06,.12,leucht('la',(1,.7,.38),20)); punktl(-8.75,-4.5,.95,(1,.7,.4),26,.08)
me=bpy.data.meshes.new('bo'); v=[];f=[]
for i in range(17):
    q=-1+2*i/16; b=.45*(1-abs(q)**2.6)+.01
    for k in range(9): c=math.pi*k/8; v.append((q*2.5,-b*math.cos(c),.32+.07*q*q-.36*math.sin(c)*(1-.5*abs(q)**3)))
for i in range(16):
    for k in range(8): m=i*9+k; f.append((m,m+1,m+10,m+9))
me.from_pydata(v,[],f); o=bpy.data.objects.new('bo',me); bpy.context.collection.objects.link(o); me.materials.append(holz('bh',(.12,.05,.02),(.3,.15,.07),.3,0)); o.location=(-6.7,-3.1,0); o.rotation_euler=(0,0,R(80)); [setattr(x,'use_smooth',True) for x in me.polygons]
d=o.modifiers.new('s','SOLIDIFY'); d.thickness=.035
# Bäume
nadel=mat('nadel',(.006,.016,.012),.95)
for i in range(75):
    x=random.choice([random.uniform(-38,-12),random.uniform(12,38),random.uniform(-30,30)]); y=random.uniform(19,32) if abs(x)<13 else random.uniform(12,30); h=random.uniform(5,10); z0=.5+max(0,y-20)*.45
    zyl(x,y,z0,.12,h*.4,nuss,v=8)
    for k in range(8): q=k/8; o=zyl(x+random.uniform(-.1,.1),y,z0+h*(.12+q*.82),(1-q)*h*.2+.08,h*.24,nadel,r2=.02,v=11); o.rotation_euler=(random.uniform(-.06,.06),random.uniform(-.06,.06),random.uniform(0,3)); [setattr(pp,'use_smooth',False) for pp in o.data.polygons]
bildflaeche(bpy.data.images.load('/tmp/w/see.png'),0,75,-1+13.6,210,90,1.5)
flaeche(0,-15,22,50,20,(.42,.64,.95),8000,(R(35),0,0)); flaeche(-30,5,16,14,14,(.5,.7,1),1500,(0,R(-60),0))
kamera((-3.5,-15.5,2.1),(-.2,9,3.0),25)
if a[0]!='0': render('/tmp/w/r/titel'+('.exr' if a[0]=='100' else '_t.png'),int(a[1]),int(a[0]),a[0]=='100')
