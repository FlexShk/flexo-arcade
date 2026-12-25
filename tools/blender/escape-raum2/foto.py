import sys; from kit import *
def meta(name,els,m):
    mb=bpy.data.metaballs.new(name); mb.resolution=.004; mb.render_resolution=.0022; mb.threshold=.3
    o=bpy.data.objects.new(name,mb); bpy.context.collection.objects.link(o); mb.materials.append(m)
    for (x,y,z),r in els: e=mb.elements.new(); e.co=(x,y,z); e.radius=r
    return o
def seg(a,b,r0,r1,n=7): return [(tuple(a[i]+(b[i]-a[i])*k/n for i in range(3)),r0+(r1-r0)*k/n) for k in range(n+1)]
def hand(name,m,side=1):
    """Hand flach, Finger nach -Y, Handruecken +Z; side=1: Daumen bei +X"""
    E=[]
    for i,(x,l) in enumerate(((.030,.066),(.010,.074),(-.011,.070),(-.031,.054))):
        x*=side; k=(x*1.15,-.045,.012); mi=(x*1.3,-.045-l*.52,.022); ti=(x*1.36,-.045-l,.006)
        E+=seg(k,mi,.0165,.0145,5)+seg(mi,ti,.0145,.0115,5)
        E+=seg((x*.7,.03,.012),k,.022,.018,5)
    E+=seg((.026*side,.02,.006),(.055*side,-.012,.006),.02,.016,4)+seg((.055*side,-.012,.006),(.062*side,-.052,.004),.016,.012,4)
    E+=seg((0,.03,.012),(0,.12,.022),.036,.032,7)
    return meta(name,E,m)
def star(p,r,m,rot=(0,0,0)):
    c=bpy.data.curves.new('st','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=.0012; c.bevel_depth=.0006; s=c.splines.new('POLY'); s.points.add(9); s.use_cyclic_u=True
    for i,q in enumerate(s.points): a=pi/2+i*pi/5; k=r if i%2==0 else r*.45; q.co=(k*math.cos(a),k*math.sin(a),0,1)
    o=_add(c,'star',m); o.location=p; o.rotation_euler=rot; return o
from kit import _add
def mensch(p,rot,coat,frau=False,arme=True):
    O=[]; sk=mat('haut',(.62,.5,.42),.55)
    O.append(ball((0,-.01,1.58),.105,sk,(.86,1,1.18))); O.append(ball((0,-.115,1.565),.02,sk,(.8,1.1,1.3)))
    return O
def koerper(name,m,arme):
    E=seg((0,.0,.3),(0,.0,.95),.30,.25,8)+seg((0,0,.95),(0,.0,1.22),.25,.22,5)+seg((-.09,0,1.05),(-.11,0,1.27),.2,.15,4)+seg((.09,0,1.05),(.11,0,1.27),.2,.15,4)
    E+=seg((-.16,0,1.29),(.16,0,1.29),.115,.115,6)+seg((0,0,1.3),(0,-.01,1.42),.12,.09,3)
    for s,e,h in arme: E+=seg((s*.175,0,1.29),e,.115,.09,8)+seg(e,h,.09,.07,8)
    o=meta(name,E,m); o.data.resolution=.03; o.data.render_resolution=.011; o.scale=(1,.8,1); return o
def haare(p,R,rr,n,l,m,flach=1):
    vs=[];fs=[]
    for i in range(n):
        a,t=random.random()*2*pi,random.random()*2*pi; N=Vector((math.cos(t)*math.cos(a),math.cos(t)*math.sin(a),math.sin(t))); P=Vector((R*math.cos(a),R*math.sin(a),0))+N*rr; P.z*=flach
        d=(N+Vector([random.uniform(-.7,.7) for _ in range(3)])+Vector((0,0,-.35))).normalized(); q=d.cross(Vector((.3,.5,.8))).normalized()*.0012; b=len(vs); vs+=[tuple(P+q),tuple(P-q),tuple(P+d*l*random.uniform(.6,1.2))]; fs.append((b,b+1,b+2))
    me=bpy.data.meshes.new('h'); me.from_pydata(vs,[],fs); o=_add(me,'h',m); o.location=p; return o
def bahnhof():
    reset(); random.seed(3)
    sn=mat('schnee',(.75,.78,.82),.8,0,.12,3,.5); pu=mat('fassade',(.42,.38,.33),.9,0,.3,2.5,.3); ir=iron()
    box((0,2,-.05),(16,12,.1),sn,0)
    box((0,3.1,3),(14,.3,6.5),pu,0)
    for x in(-5.1,-2.2,.7,3.6):
        box((x+.05,2.92,1.55),(1.7,.1,2.7),mat('tuerdkl',(.05,.035,.03),.4),.01); box((x+.05,2.88,2.3),(1.4,.06,.9),mat('fenster_l',(1,.75,.42),.95,emit=1.6,spec=0),0)
        for k in range(4): box((x-.6+k*.43,2.86,1.6),(.045,.05,2.6),oak('z'))
        box((x+.05,2.86,1.8),(1.6,.05,.05),oak('x')); 
        for s in(-.98,1.08): box((x+s,2.85,2),(.26,.2,4),pu,.03)
    box((0,2.8,4.05),(14,.4,.25),pu,.04)
    plane((-1.2,2.6,3.52),3.6,.62,img('s_bhf',.5,.25),(pi/2,0,0)); box((-1.2,2.66,3.52),(3.7,.08,.72),ir,.01)
    # Uhr am Ausleger
    cx,cy,cz=1.25,1.15,2.75; clock(.44,'d_bahn',9,22,ir,(cx,cy,cz),depth=.2); bpy.data.materials['i_d_bahn'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.55
    nt=bpy.data.materials['i_d_bahn'].node_tree; nt.links.new([n for n in nt.nodes if n.type=='TEX_IMAGE'][0].outputs[0],nt.nodes['Principled BSDF'].inputs['Emission Color'])
    tube((cx,cy+.1,cz+.5),(cx,cy+.1,cz+.9),.03,ir); tube((cx,cy+.1,cz+.88),(cx,2.95,cz+.88),.035,ir); box((cx,cy+.05,cz+.52),(.5,.25,.05),sn,.02)
    wire([(cx,1.3,cz+.85),(cx,1.9,cz+.45),(cx,2.5,cz+.65),(cx,2.95,cz+.1)],.02,ir)
    # Leiter
    for s in(-.2,.2): tube((cx+.62+s,.55,0),(cx+.42+s*.8,1.5,3.0),.028,oak('z'))
    for i in range(9): f=(i+.7)/9.6; tube((cx+.62-.2*(f)-.2,.55+.95*f,3*f),(cx+.62-.2*f+.2,.55+.95*f,3*f),.016,oak('x'))
    # Laternen
    for x in(-2.9,3.4):
        tube((x,1.6,0),(x,1.6,2.7),.04,ir); lathe([(.09,0),(.15,.3),(.17,.31),(.05,.45),(0,.5)],ir,(x,1.6,2.98)); lathe([(.07,0),(.13,.28)],mat('lat',(1,.78,.45),emit=14),(x,1.6,2.7)); light('POINT',(x,1.4,2.75),120,(1,.75,.45),.15)
    # Brandauer mit Zeitung und Tasche
    co=mat('mantel',(.05,.045,.05),.85,0,.3,30,.3); O=mensch(0,0,co); O.append(koerper('koerperB',co,[(-1,(-.29,-.03,1.05),(-.10,-.30,1.10)),(1,(.30,-.02,1.05),(.33,-.06,.80))])); wh=mat('bart',(.8,.78,.74),.9,0,.2,60,.6)
    O+=[ball((0,-.05,1.505),.078,wh,(1.0,.8,1.0)),haare((0,-.05,1.50),.045,.045,5000,.022,wh),ball((-.022,-.118,1.545),.024,wh,(1.5,.6,.6),(0,.35,0)),ball((.022,-.118,1.545),.024,wh,(1.5,.6,.6),(0,-.35,0)),ball((-.034,-.093,1.602),.009,ir),ball((.034,-.093,1.602),.009,ir),lathe([(0,.15),(.075,.145),(.088,.11),(.095,.02),(.165,.0),(.168,-.008),(.09,-.012)],mat('hut',(.03,.028,.03),.8),(0,-.005,1.645),(.06,0,0)),
        ring((-.035,-.1,1.6),.021,.0025,brass(),(pi/2,0,0)),ring((.035,-.1,1.6),.021,.0025,brass(),(pi/2,0,0)),ring((0,-.01,1.40),.095,.03,mat('schal',(.5,.48,.45),.95,0,.3,40,.6)),
        ball((-.08,-.29,1.12),.045,mat('haut',(.6,.5,.4))),ball((.33,-.05,.75),.045,mat('haut',(.6,.5,.4))),
        box((.08,-.30,1.16),(.40,.012,.52),ir,.002,(-.12,0,.05)),plane((.08,-.308,1.16),.40,.53,img('zeitung'),(pi/2-.12,0,.05)),
        box((.40,-.05,.52),(.46,.16,.30),mat('tasche',(.10,.05,.025),.4,coat=.3),.03),plane((.40,-.133,.52),.36,.135,img('s_tasche',.5),(pi/2,0,0)),ring((.40,-.05,.69),.06,.01,mat('tasche',(0,0,0)),(pi/2,0,0))]
    for s in(-.1,.1): O.append(box((s,-.06,.07),(.11,.3,.14),ir,.03))
    parent(O,(-.05,-.05,0),(0,0,.0))
    # Schneeflocken
    vs=[];fs=[]
    for i in range(1500):
        x,y,z=random.uniform(-4,4),random.uniform(-2.2,2.6),random.uniform(0,5); r=random.uniform(.003,.0065); b=len(vs)
        vs+=[(x+r,y,z),(x-r,y,z),(x,y,z+r),(x,y,z-r),(x,y-r,z),(x,y+r,z)]; fs+=[(b,b+2,b+4),(b+1,b+4,b+2),(b,b+4,b+3),(b+1,b+3,b+4)]
    me=bpy.data.meshes.new('fl'); me.from_pydata(vs,[],fs); _add(me,'fl',mat('flocke',(.9,.93,1),emit=.5))
    light('AREA',(-2.6,-4.2,3),170,(1,.85,.65),.7,(0,0,1.2)); light('AREA',(2.5,-3,5),60,(.6,.7,1),2.5,(0,1,1)); world((.05,.07,.12),.4)
    cam((.35,-4.6,1.75),(.42,0,1.95),36)
def laden():
    reset(); random.seed(5)
    put=mat('putz',(.30,.27,.22),.9,0,.25,3,.25); box((0,2.0,1.4),(5,.1,3),put,0)
    for i in range(14): box((-2+i*.3,1.94,.55),(.285,.05,1.1),mahag('z'),.008)
    box((0,1.92,1.12),(5,.08,.05),mahag('x'),.01)
    for x,z,r,t,h,m,c in((-1.13,1.98,.19,'d_ar',4,50,brass()),(-.62,2.06,.17,'d_rom',3,35,mahag('x')),(.60,2.05,.18,'d_ar',4,10,steel()),(1.12,1.92,.20,'d_rom',5,25,brass())): clock(r,t,h,m,c,(x,1.93,z))
    # Fenster? nein: Regal mit Uhren rechts
    box((0,0,.94),(3.2,.78,.05),mahag('x'),.012); box((0,.1,.45),(3.1,.5,.9),mahag('z'),.01)
    # Adventkranz
    kx,ky,kz=-.44,-.02,.995; vs=[];fs=[]
    for i in range(5200):
        a=random.random()*2*pi; t=random.random()*2*pi; R=.125+.03*math.cos(t); P=Vector((R*math.cos(a),R*math.sin(a),.03*math.sin(t)+.012)); N=Vector((math.cos(t)*math.cos(a),math.cos(t)*math.sin(a),math.sin(t)))
        T_=Vector((-math.sin(a),math.cos(a),0)); d=(N*.7+T_*random.uniform(.3,1.2)+Vector([random.uniform(-.5,.5) for _ in range(3)])).normalized(); l=random.uniform(.014,.026); s=d.cross(N if abs(d.dot(N))<.9 else T_).normalized()*.0011
        b=len(vs); vs+=[tuple(P+s),tuple(P-s),tuple(P+d*l)]; fs.append((b,b+1,b+2))
    me=bpy.data.meshes.new('kr'); me.from_pydata(vs,[],fs); o=_add(me,'kr',mat('tanne',(.05,.13,.05),.6)); o.location=(kx,ky,kz)
    ring((kx,ky,kz+.01),.125,.024,mat('kern',(.03,.05,.02),.9)); wx=mat('wachs',(.72,.12,.10),.35,trans=0)
    for i,(h,an) in enumerate(((.062,1),(.128,0),(.128,0),(.088,1))):
        a=pi/4+i*pi/2-.35; q=(kx+.125*math.cos(a),ky+.125*math.sin(a)); cyl((q[0],q[1],kz+.03+h/2),.017,h,wx); tube((q[0],q[1],kz+.03+h),(q[0],q[1],kz+.042+h),.0014,iron())
        if an: ball((q[0],q[1],kz+.062+h),.0075,mat('fl',(1,.75,.35),emit=60),(1,1,2.3)); light('POINT',(q[0],q[1],kz+.07+h),1.6,(1,.7,.35),.008)
    # Kundin
    co=mat('mantel',(.028,.026,.032),.8,0,.3,30,.3); fur=mat('pelz',(.11,.09,.08),1,0,.6,55,1); hut=mat('hut',(.03,.02,.028),.6,0,.2,40,.2)
    O=mensch(0,0,co,True); O+=[ring((0,-.015,1.405),.125,.032,fur,(.22,0,0)),haare((0,-.015,1.41),.125,.034,18000,.028,fur),lathe([(.0,.06),(.09,.04),(.115,-.02),(.112,-.08),(.08,-.1)],mat('haar',(.05,.025,.015),.35),(0,.02,1.60)),ball((0,-.107,1.522),.016,mat('lippen',(.25,.03,.04),.3),(1.25,.5,.5)),
        lathe([(0,.125),(.03,.124),(.06,.118),(.082,.106),(.1,.088),(.113,.06),(.12,.03),(.123,.0),(.126,-.022),(.133,-.04),(.144,-.056),(.152,-.066),(.150,-.068),(.12,-.03)],hut,(0,-.035,1.61),(.20,0,.10)),ring((0,-.046,1.592),.124,.008,mat('band',(.4,.38,.36),.35),(.20,0,.10))]
    sl=mat('schleier',(.02,.016,.02),.8); sl.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.72
    O.append(lathe([(.128,.0),(.126,-.04),(.120,-.08),(.108,-.125),(.09,-.16)],sl,(0,-.035,1.585),(.10,0,.0)))
    # Mantelkante: Pelzstreifen und Knoepfe vorn
    for k in range(9): O.append(haare((.0,-.19-.012*k+.0011*k*k,1.35-.042*k),.012,.022,1500,.024,fur))
    O.append(koerper('koerperK',co,[(-1,(-.27,-.12,1.04),(-.19,-.42,1.0)),(1,(.27,-.12,1.04),(.23,-.44,1.0))]))
    parent(O,(.12,.55,.0),(0,0,.0),1.0)
    gl=mat('leder',(.022,.018,.018),.36,0,.2,50,.12,coat=.25)
    for s,p,r in((1,(-.06,.02,.985),(0,0,-.28)),(-1,(.36,.0,.985),(0,0,.30))):
        # Kundin schaut zur Kamera (-Y): ihre linke Hand liegt im Bild rechts, Daumen innen
        h=hand('hand'+('R' if s>0 else 'L'),gl,1 if s>0 else -1); h.location=p; h.rotation_euler=r
        Rm=Matrix.Rotation(r[2],3,'Z'); W=Vector(p)+Rm@Vector((0,.13,.022));  cu=Rm@Vector((0,.118,.02)); c=ring(Vector(p)+cu,.034,.011,fur,(pi/2,0,r[2]))
        for k,yy in enumerate((.042,.066,.090)):
            q=Vector(p)+Rm@Vector((0,yy,.054+.05*(yy-.042)));
            if s<0 and k==1: star(q+Vector((0,0,.001)),.0135,mat('stern',(.95,.92,.85),.2,.0,emit=.12),(.0,0,.1))
            else: cyl(q,.0068,.005,mat('perl',(.85,.82,.75),.2,coat=1))
    # Zusatzwerk in Papier dazwischen
    import werkstatt as ws
    plane((.15,-.12,.9665),.34,.24,mat('packpapier',(.36,.25,.14),.85,0,.3,20,.4),(0,0,.15)); ws.zusatzwerk((.15,-.12,.975),(0,0,.15),.85)
    light('AREA',(-1.2,-1.3,2.2),36,(1,.82,.6),.35,(0,.2,1)); light('AREA',(1.6,-.6,2.6),16,(1,.8,.6),.5,(0,1.9,1.8)); world((.05,.05,.05),.25)
    cam((.02,-1.12,1.62),(.02,.6,1.31),27)
def post(src,dst,seed):
    from PIL import Image,ImageFilter,ImageChops,ImageOps,ImageDraw
    im=Image.open(src).convert('L'); im=ImageOps.autocontrast(im,cutoff=.4); w,h=im.size
    gl=im.resize((w//8,h//8)).filter(ImageFilter.GaussianBlur(6)).resize((w,h)); im=ImageChops.screen(im,gl.point(lambda v:int(v*.22)))
    im=ImageChops.overlay(im,Image.effect_noise((w,h),15)); 
    v=Image.radial_gradient('L').resize((w,h)).point(lambda x:255-int(max(0,x-105)*.95)); im=ImageChops.multiply(im,v)
    im=ImageOps.colorize(im,(18,14,12),(246,236,214),mid=(132,120,104)); im.save(dst,quality=88); print(dst)
if __name__=='__main__':
    w=sys.argv[1]; t=len(sys.argv)>2; {'bahnhof':bahnhof,'laden':laden}[w]()
    p=f'out/f_{w}{"_t" if t else ""}'; render(p+'.png',2200,1650,pct=36 if t else 100,spp=32 if t else 90); post(p+'.png',p+'.jpg',1)
