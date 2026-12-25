from lib import *
nacht=sys.argv[2]=='nacht'
s=reset(); std(); M=mat
box((0,0,-.12),(6,6,.2),mat('kissen',(.02,.022,.04),.95,sheen=.8,tex='noise',scale=30,col2=(.012,.012,.022),bump=.3),0)
gold=mat('gold',(.85,.58,.24),.2,1); email=mat('email',(.03,.05,.075),.12,coat=1,tex='noise',scale=5,col2=(.09,.075,.07)); email2=mat('email2',(.10,.07,.05),.14,coat=1,tex='noise',scale=6,col2=(.04,.035,.05))
def cat(P,n=10):
    o=[];L=len(P)
    for i in range(L):
        p0,p1,p2,p3=[P[(i+k-1)%L] for k in range(4)]
        for j in range(n):
            t=j/n; o.append(tuple(.5*((2*p1[k])+(-p0[k]+p2[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t*t+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t**3) for k in(0,1)))
    return o
def kontur(P,m,r,z,cyc=True):
    cu=bpy.data.curves.new('k','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=4; sp=cu.splines.new('POLY'); sp.points.add(len(P)-1)
    for q,p in zip(sp.points,P): q.co=(p[0],p[1],z,1)
    sp.use_cyclic_u=cyc; o=bpy.data.objects.new('k',cu); bpy.context.collection.objects.link(o); cu.materials.append(m)
vor=[(.1,.35),(.45,.75),(1.1,1.08),(1.85,1.12),(1.75,.62),(1.3,.18),(.7,-.05),(.12,.02)]
hin=[(.1,.0),(.6,-.05),(1.15,-.05),(1.38,-.45),(1.1,-.98),(.72,-.98),(.35,-.6),(.1,-.3)]
steine={1:(-1.32,.78),2:(-.78,.42),3:(.78,.42),4:(1.32,.78),5:(-.88,-.5),6:(.88,-.5),7:(0,.52),8:(0,-.42)}
farbe={1:('saphir',(.01,.04,.5)),2:('granat',(.16,.002,.008)),3:('smaragd',(.0,.22,.06)),4:('opal_',(.72,.7,.66)),5:('rubin',(.6,.0,.03)),6:('topas',(.75,.33,.02)),7:('amethyst',(.2,.03,.4)),8:('aquamarin',(.15,.5,.6))}
for q in(-1,1):
    for P,m,z in((hin,email2,.03),(vor,email,.07)):
        C=cat([(q*x,y) for x,y in P]); 
        if q<0: C=C[::-1]
        poly(C,m,.05,(0,0,z)); kontur(C,gold,.022,z+.025)
        k=[(q*x*.84+q*.05,y*.84+(.06 if P is vor else -.03)) for x,y in P]; kontur(cat(k),gold,.007,z+.03)
        for t in range(5):
            e=P[2+t%4] if P is vor else P[1+t%5]; f=.92-.03*t; kontur([(q*.1,.15 if P is vor else -.12),(q*e[0]*.5+q*.05*t,e[1]*.5+.03*t),(q*e[0]*f,e[1]*f)],gold,.008,z+.032,False)
    F=[(q*.05,.62),(q*.2,.95),(q*.42,1.2),(q*.7,1.32)]; kontur(F,gold,.014,.1,False); ball((q*.7,1.32,.1),.032,gold)

ball((0,-.1,.1),.16,gold,(.95,3.6,.8)); ball((0,.3,.13),.2,email2,(1,1.1,.7)); ball((0,.56,.12),.15,gold,(1,1,.7))
for i in range(6): torus((0,-.2-i*.075,.1),.135-i*.012,.014,gold,(90,0,0))
def stein(n,x,y):
    g,c=farbe[n]; r=.135 if n not in(7,8) else .1; z=.13 if n not in(7,8) else .23
    m=mat(g,c if not nacht else tuple(.12+.12*v for v in (.6,.75,1)),.03,coat=1)
    o=lathe((x,y,z),[(0,.12),(.55,.12),(1,.0),(.55,-.3),(0,-.4)],m,8,scale=r); 
    for p in o.data.polygons: p.use_smooth=False
    torus((x,y,z-.01),r*1.03,.016,gold)
    for k in range(4): a=R(45+90*k); ball((x+math.cos(a)*r*1.05,y+math.sin(a)*r*1.05,z+.015),.022,gold)
for n,(x,y) in steine.items(): stein(n,x,y)
if nacht: area((-2.5,2.5,3),2,130,(.35,.55,1),(0,0,0)); area((3,-1,2.5),1.5,40,(.3,.45,1),(0,0,0)); area((0,3.5,1.2),2,30,(.5,.7,1),(0,0,0))
else: area((-2,2.5,3),1.6,170,(1,.8,.55),(0,0,0)); area((3,-1.5,2.5),1.6,70,(1,.7,.4),(0,0,0)); area((0,3.5,1.2),2,40,(.7,.8,1),(0,0,0))
cam((0,-.75,5.4),(0,.12,0),50)
P={str(n):[(x,y,.14)] for n,(x,y) in steine.items()}
bpy.context.scene.render.resolution_x=1080;bpy.context.scene.render.resolution_y=810
from bpy_extras.object_utils import world_to_camera_view as w
bpy.context.view_layer.update(); print('STEINE',{k:(round(w(s,s.camera,Vector(v[0])).x*100,1),round(100-w(s,s.camera,Vector(v[0])).y*100,1)) for k,v in P.items()})
render(AUS+'brosche_%s.png'%sys.argv[2],1440,1080,sp=100)
