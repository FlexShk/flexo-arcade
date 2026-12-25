import sys; sys.path.insert(0,__import__("os").path.dirname(__import__("os").path.abspath(__file__))); from nullpunkt_bausteine import *
args=sys.argv[1:]; s=neu(); R=math.radians
beton=mat('beton',(.30,.31,.32),.72,bump=.25,scale=1.3,var=.22); boden=mat('boden',(.075,.08,.085),.2,bump=.05,scale=.9,var=.25)
schwarz=mat('schwarz',(.012,.013,.015),.35,.6); stoff=mat('stoff',(.10,.125,.14),.95,bump=.6,scale=30); stoff2=mat('stoff2',(.045,.06,.07),.95,bump=.6,scale=30); teppich=mat('teppich',(.16,.17,.175),1,bump=.9,scale=26,var=.15)
nuss=holz('nuss',(.05,.026,.014),(.15,.082,.045),.42); nussx=holz('nussx',(.05,.026,.014),(.16,.09,.05),.35,0); messing=mat('messing',(.75,.52,.27),.25,1); weiss=mat('weiss',(.72,.74,.74),.5); stein=mat('stein',(.02,.022,.025),.18,var=.4,scale=3,coat=.4)
cyan=leucht('cyan',(.12,.85,1),5); dcyan=leucht('dcyan',(.10,.7,.85),1.3); warmglas=leucht('wg',(1,.72,.42),3)
buch=[mat('b%d'%i,c,.7) for i,c in enumerate([(.35,.33,.3),(.05,.12,.15),(.3,.1,.07),(.02,.03,.04),(.5,.48,.43),(.12,.2,.22)])]
# Hülle: x -5..5, y -4.6..5, z 0..3.2
kiste(0,.2,-.1,10.4,9.8,.1,boden,0); kiste(0,.2,3.2,10.4,9.8,.2,beton,0)
kiste(-5.1,.2,0,.2,9.8,3.2,beton,0); kiste(5.15,.2,0,.2,9.8,3.2,beton,0)
for i in range(4):
    kiste(-4.998,-3+2.4*i,0,.006,.012,3.2,schwarz,0)
    for z in(.5,2.6):
        for d in(.35,2.05): zyl(-4.995,-3+2.4*i+d,z-.01,.022,.02,schwarz,(0,R(90),0))
for i in range(5): kiste(0,-3.4+2*i,3.196,10,.01,.008,schwarz,0)
# Glasfront
g=glas('g'); kiste(0,5,0,10,.02,3.2,g,0)
for x in(-5,-2.5,0,2.5,5): kiste(x,5,0,.055,.12,3.2,schwarz,.004)
kiste(0,5,0,10,.12,.05,schwarz,.004); kiste(0,5,3.14,10,.12,.06,schwarz,.004)
# Terrasse
deck=holz('deck',(.07,.055,.045),(.16,.13,.11),.6,0)
for i in range(14): kiste(0,5.2+.16*i,-.08,12,.15,.04,deck,.004)
kiste(0,7.45,0,12,.02,.95,glas('g2'),0); kiste(0,7.45,.95,12,.05,.03,schwarz,.004)
kiste(3.1,6.5,.0,.7,.75,.38,stoff2,.05); kiste(3.1,6.86,.36,.7,.12,.5,stoff2,.04)
zyl(2.2,6.4,-.02,.09,.24,schwarz); zyl(2.2,6.4,.04,.07,.13,warmglas)
see=bpy.data.images.load('/tmp/w/see.png'); bildflaeche(see,0,40,1.2,84,36,1.15)
# Holzwand rechts mit Lamellen, Tür zum Technikgang bei y 1.1..2.2
y=-3.6
while y<4.8:
    if not(2.82<y<4.04) : kiste(4.99,y,0,.09,.045,3.2,nuss,.003)
    y+=.085
kiste(5.04,3.43,0,.04,1.2,3.2,schwarz,0); kiste(4.98,3.43,2.32,.1,1.24,.88,nuss,.003); kiste(4.99,3.43,.01,.05,1.08,2.28,mat('tuer',(.05,.06,.068),.3,.7),.004)
kiste(4.955,3.43,2.325,.02,1.14,.018,leucht('tcy',(.12,.85,1),4),0); kiste(4.95,3.0,1.0,.03,.03,.28,schwarz,.004)
# Schaltpanel
kiste(4.93,2.1,1.2,.03,.62,.44,schwarz,.01); pn=np.zeros((220,310,4),np.float32); pn[...]=(.004,.02,.028,1)
def ri(y0,y1,x0,x1,c): pn[y0:y1,x0:x1,:3]=c
ri(185,192,20,120,(.35,.8,.85)); ri(185,192,240,290,(.12,.3,.34))
for i in range(5): ri(60,160,20+56*i,64+56*i,(.01,.07,.09)); ri(60,64,20+56*i,64+56*i,(.1,.7,.8))
ri(20,40,20,290,(.012,.09,.11)); from PIL import Image as PI; PI.fromarray((np.clip(pn[::-1,:,:3],0,1)**.4545*255).astype(np.uint8)).save('/tmp/w/pn.png'); im=bpy.data.images.load('/tmp/w/pn.png')
bildflaeche(im,4.912,2.1,1.42,.58,.40,2.2,(R(90),0,R(-90)))
# Kaminblock links
kiste(-4.55,1.6,0,.9,3.6,3.2,stein,.01); kiste(-4.15,1.6,.42,.12,2.5,.62,schwarz,0); kiste(-4.3,1.6,.40,.75,2.5,.03,schwarz,.003)
# Sideboard mit Licht vor der Glasfront
SX,SY=-3.05,4.45
for z in(.08,.52,.98): kiste(SX,SY,z,2.5,.4,.035,nussx,.003)
for xx in(-1.235,-.41,.41,1.235): kiste(SX+xx,SY,.08,.03,.4,.92,nuss,.003)
kiste(SX,SY+.19,.08,2.5,.02,.92,nuss,0)
for z in(.115,.555):
    for x0 in(-1.2,-.37,.45):
        x=SX+x0+random.uniform(0,.08)
        while x<SX+x0+random.uniform(.35,.7):
            b=random.uniform(.02,.05); hh=random.uniform(.22,.33); kiste(x,SY-.02,z,b,random.uniform(.18,.24),hh,random.choice(buch),.003); x+=b+.002
zyl(SX-.9,SY,1.015,.07,.26,weiss,r2=.035); kugel(SX+.15,SY,1.10,.085,messing); zyl(SX+.4,SY,1.015,.06,.16,stoff2)
# Teppich, Sofa, Tisch
kiste(-1.7,1.5,0,4.0,3.2,.025,teppich,.01)
def sofa(cx,cy,b,t,rot):
    e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e); L=[]
    L+= [kiste(0,0,.10,b,t,.2,stoff,.04),kiste(0,t/2-.12,.28,b,.24,.46,stoff,.07)]
    n=int(b/.85); 
    for i in range(n): L+=[kiste(-b/2+.18+(b-.36)/n*(i+.5),-.1,.29,(b-.36)/n-.01,t-.26,.17,stoff,.06),kiste(-b/2+.18+(b-.36)/n*(i+.5),t/2-.30,.44,(b-.36)/n-.03,.17,.40,stoff,.075,(R(-10),0,0))]
    for q in(-1,1): L.append(kiste(q*(b/2-.09),0,.1,.18,t,.52,stoff,.06))
    for q in(-1,1):
        for w in(-1,1): L.append(zyl(q*(b/2-.15),w*(t/2-.12),0,.015,.1,schwarz))
    for o in L: o.parent=e
    e.location=(cx,cy,0); e.rotation_euler=(0,0,rot)
sofa(-1.55,-.35,2.9,1.0,R(180)); sofa(.55,1.75,1.05,1.0,R(-100))
o=kiste(-2.55,-.42,.52,.46,.16,.42,mat('kis',(.32,.16,.08),.95,bump=.5,scale=30),.07,(R(14),0,R(8)))
kiste(-1.6,1.5,.30,1.5,.85,.05,nussx,.01); kiste(-1.6,1.5,0,1.1,.5,.30,schwarz,.01)
o=kiste(-1.9,1.45,.35,.31,.23,.02,buch[4],.003,(0,0,R(14))); kiste(-1.88,1.44,.37,.27,.2,.025,buch[1],.003,(0,0,R(-6)))
zyl(-1.2,1.62,.35,.038,.09,glas('g3')); zyl(-1.2,1.62,.36,.034,.035,mat('whisky',(.4,.16,.03),.1)); zyl(-1.35,1.3,.35,.11,.05,weiss,r2=.15)
# Stehlampe (Bogen)
bogen([(-3.35,-.25,.05),(-3.4,-.25,1.5),(-3.2,.0,2.5),(-2.4,.6,2.62),(-1.95,.95,2.25)],.014,messing); zyl(-3.35,-.25,0,.2,.05,schwarz,bev=.01); zyl(-1.95,.95,2.02,.24,.2,schwarz,r2=.1); lampe_st=kugel(-1.95,.95,2.05,.07,leucht('st',(1,.72,.42),0))
# Esstisch rechts vorn, Pendel
kiste(2.45,-.35,.72,1.15,2.5,.045,nussx,.01); 
for yy in(-1.2,.5): kiste(2.45,yy,0,.9,.06,.72,schwarz,.01)
def stuhl(x,y,rot):
    e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e); L=[kiste(0,0,.44,.46,.46,.05,stoff2,.02),kiste(0,.22,.55,.44,.035,.34,stoff2,.015,(R(-8),0,0))]
    for a in(-1,1):
        for b in(-1,1): L.append(zyl(a*.19,b*.19,0,.011,.45,schwarz))
        L.append(zyl(a*.19,.215,.44,.011,.4,schwarz))
    for o in L:o.parent=e
    e.location=(x,y,0); e.rotation_euler=(0,0,rot)
stuhl(1.55,-.95,R(98)); stuhl(1.6,.25,R(84)); stuhl(3.4,-.9,R(-95)); stuhl(3.45,.3,R(-70))
rohr([(2.45,-.35,3.2),(2.45,-.35,1.85)],.004,schwarz); pend=kiste(2.45,-.35,1.80,.07,1.9,.06,schwarz,.008); pl=kiste(2.45,-.35,1.795,.045,1.84,.008,leucht('pe',(1,.80,.55),0),0)
# auf dem Tisch: Akte, Tablet, Glas, Papiere
akte=mat('akte',(.62,.50,.32),.8); kiste(2.35,-.75,.765,.33,.44,.018,akte,.003,(0,0,R(12))); kiste(2.36,-.74,.783,.21,.297,.002,weiss,0,(0,0,R(4)))
kiste(2.62,-.05,.765,.26,.19,.009,schwarz,.004,(0,0,R(-15))); kiste(2.62,-.05,.7745,.24,.17,.0005,dcyan,0,(0,0,R(-15)))
zyl(2.05,.35,.765,.04,.1,weiss,bev=.004); 
for i in range(3): kiste(2.75+.05*i,.55-.1*i,.765+.0015*i,.21,.297,.001,weiss,0,(0,0,R(-20+22*i)))
# Fernrohr am Fenster
rohr([(3.75,4.2,0),(3.55,4.0,1.25)],.014,messing); rohr([(3.3,4.2,0),(3.55,4.0,1.25)],.014,messing); rohr([(3.55,3.5,0),(3.55,4.0,1.25)],.014,messing); rohr([(3.65,3.55,1.22),(3.42,4.45,1.45)],.05,schwarz); rohr([(3.665,3.48,1.2),(3.65,3.55,1.22)],.03,messing)
# Pflanze
zyl(-4.55,3.75,0,.22,.42,beton,r2=.27); gr=mat('gr',(.03,.075,.04),.5)
for i in range(26):
    a=random.uniform(0,6.28); q=random.uniform(.25,.75); hh=random.uniform(.9,1.75); o=kugel(-4.55+math.cos(a)*q,3.75+math.sin(a)*q*.5,hh,.17,gr,(1,.55,.05)); o.rotation_euler=(random.uniform(-.9,.9),random.uniform(-.9,.9),a); bogen([(-4.55,3.75,.4),(-4.55+math.cos(a)*q*.3,3.75+math.sin(a)*q*.2,hh*.8),(-4.55+math.cos(a)*q*.7,3.75+math.sin(a)*q*.4,hh*1.03),(-4.55+math.cos(a)*q,3.75+math.sin(a)*q*.5,hh)],.006,gr,8)
# Saugroboter
zyl(.55,-.55,.012,.17,.075,schwarz,bev=.012); zyl(.55,-.55,.088,.05,.012,dcyan)
# Deckenlinien
dl=[kiste(x,.2,3.185,.045,8.6,.012,leucht('de%d'%i,(1,.93,.84),0),0) for i,x in enumerate((-2.2,2.45-.9))]
# Grundlicht: Dämmerung von außen
flaeche(0,4.7,1.7,9,2.8,(.42,.66,.9),150,(R(-90),0,0)); flaeche(0,-4.2,2.4,8,1.2,(.30,.45,.6),42,(R(70),0,0))
punktl(4.5,2.1,1.42,(.2,.85,1),3.5,.15); punktl(4.5,3.43,2.2,(.2,.85,1),3,.2)
kamera((.25,-4.45,1.66),(.05,2,1.12),16.5)
punkte(dict(panel=(4.9,2.1,1.42),tuer0=(4.95,2.85,0),tuer1=(4.95,4.0,2.3),akte=(2.35,-.75,.78),tablet=(2.62,-.05,.78),kamin0=(-4.05,.35,.42),kamin1=(-4.05,2.85,1.04),regal0=(-4.3,4.25,.08),regal1=(-1.8,4.25,1.0),robo=(.55,-.55,.05),fern=(3.55,4.0,1.3),terr=(3.1,6.5,.5),couch=(-1.6,1.5,.35),glas0=(-2.5,5,3.1),glas1=(0,5,0),glas2=(2.5,5,0),pendel0=(2.45,-1.3,1.8),pendel1=(2.45,.6,1.8),steh=(-1.95,.95,2.1),glas3=(-5,5,3.1)))
def em(o,k): 
    for m in o.data.materials: m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=k
def an(was):
    if was=='decke':
        for o in dl: em(o,16)
        for x in(-2.2,1.55): flaeche(x,.2,3.17,.08,8.4,(1,.92,.82),75)
    if was=='steh': em(lampe_st,40); spot((-1.95,.95,2.02),(-1.95,.95,0),(1,.70,.40),170,115,.08,.6); punktl(-1.95,.95,2.3,(1,.70,.40),5,.1)
    if was=='pendel': em(pl,22); flaeche(2.45,-.35,1.785,.05,1.8,(1,.80,.55),55)
    if was=='regal':
        [flaeche(SX,SY-.1,z,2.3,.12,(1,.76,.48),8) for z in(.505,.965)]
    if was=='kamin':
        fl=leucht('fl',(1,.33,.06),16); fl2=leucht('fl2',(1,.55,.16),26)
        for i in range(46):
            y0=.5+2.2*i/45; hh=random.uniform(.1,.3); o=zyl(-4.0+random.uniform(-.04,.04),y0,.43,.035,hh,random.choice([fl,fl2,fl]),r2=.002,v=10); o.scale=(.5,1,1)
        flaeche(-3.93,1.6,.62,2.3,.45,(1,.42,.12),95,(0,R(-90),R(0))); 
if __name__=='__main__':
    was=args[0]; proz=int(args[1]); spp=int(args[2])
    if was!='grund':
        for w_ in was.split('+'): an(w_)
    render('/tmp/w/r/wohnen_'+was+('_t.png' if proz<100 else '.exr'),spp,proz,proz==100)
