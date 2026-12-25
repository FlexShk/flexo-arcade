import sys; sys.path.insert(0,__import__("os").path.dirname(__import__("os").path.abspath(__file__))); from nullpunkt_bausteine import *
a=sys.argv[1:]; s=neu(); R=math.radians
beton=mat('beton',(.25,.26,.27),.75,bump=.3,scale=1.6,var=.2); schwarz=mat('schwarz',(.012,.013,.015),.35,.6); stahl=mat('stahl',(.45,.47,.49),.32,1); dst=mat('dst',(.05,.055,.06),.35,.8); weiss=mat('weiss',(.75,.77,.77),.5); platte=mat('platte',(.13,.14,.15),.28,bump=.04,scale=2,var=.2); rot=mat('rot',(.45,.03,.025),.35); gelb=mat('gelb',(.85,.55,.03),.5); band=mat('band',(.85,.88,.86),.6)
cy=leucht('cy',(.12,.85,1),9); LED=[leucht('l%d'%i,c,12) for i,c in enumerate([(.1,.9,1),(.1,1,.35),(.1,.9,1),(1,.35,.05)])]
B=2.5;T=4.6;H=3
for i in range(9):
    for j in range(11): kiste(-2.4+.6*i,-1.5+.6*j,-.04,.594,.594,.04,platte,.003)
kiste(0,1.6,H,5.4,6.6,.1,beton,0); kiste(-B-.1,1.6,0,.2,6.6,H,beton,0); kiste(B+.1,1.6,0,.2,6.6,H,beton,0); kiste(0,T+.1,0,5.4,.2,H,beton,0)
# Racks
def rack(x,y,seite):
    t=.95; kiste(x,y,.02,t,.62,2.15,dst,.01); f=x+seite*(t/2+.004)
    kiste(f,y,.08,.012,.56,2.02,schwarz,.004); z=.12
    while z<1.98:
        hh=random.choice([.045,.09,.09,.13]); kiste(f+seite*.008,y,z,.016,.50,hh-.008,random.choice([dst,schwarz,dst]),.003)
        if random.random()<.85:
            n=random.choice([2,3,8,10])
            for k in range(n): kiste(f+seite*.018,y-.21+.028*k,z+hh/2-.006,.004,.010,.008,random.choice(LED),0)
        if random.random()<.5:
            for k in range(6): kiste(f+seite*.018,y+.02+.034*k,z+.012,.003,.024,hh-.032,stahl if k%5==9 else schwarz,0)
        z+=hh
for i in range(5):
    rack(-1.98,.05+.66*i,1); rack(1.98,.05+.66*i,-1)
for q in(-1,1):
    kiste(q*1.45,1.4,2.2,.02,3.4,.02,cy,0)
    for i in range(7): bogen([(q*1.8,.0+.5*i,2.17),(q*1.8,.0+.5*i,2.4),(q*1.6,.1+.5*i,2.5),(q*1.55,.4+.5*i,2.56)],.016,random.choice([dst,schwarz,rot]))
    kiste(q*1.55,1.6,2.54,.4,6,.02,stahl,.002)
    for w in(-.2,.2): kiste(q*1.55+w,1.6,2.54,.015,6,.07,stahl,.002)
# Düsen
rohr([(0,-2,2.82),(0,4.4,2.82)],.04,rot)
for y in(.6,2.4): zyl(0,y,2.66,.03,.16,stahl); zyl(0,y,2.60,.07,.06,stahl,r2=.03)
# Rückwand: Konsole mit Schirm, Messschrank
kiste(-.35,T-.35,.74,1.5,.6,.04,dst,.008); kiste(-1.02,T-.35,0,.05,.5,.74,schwarz,.006); kiste(.32,T-.35,0,.05,.5,.74,schwarz,.006)
from PIL import Image as PI, ImageDraw
im=PI.new('RGB',(900,480),(2,14,20)); d=ImageDraw.Draw(im); d.rectangle((24,22,300,44),fill=(120,235,245)); d.rectangle((640,22,870,44),fill=(20,70,84))
for i in range(15): d.rectangle((24,76+25*i,110,86+25*i),fill=(30,110,125)); d.rectangle((130,76+25*i,130+random.randint(120,420),86+25*i),fill=(70,170,185) if i!=8 else (235,110,85)); d.rectangle((760,76+25*i,870,86+25*i),fill=(20,70,84))
im.save('schirm.png'); kiste(-.35,T-.12,.98,1.24,.05,.68,schwarz,.01); bildflaeche(bpy.data.images.load('/tmp/w/schirm.png'),-.35,T-.148,1.32,1.18,.62,2.0)
kiste(-.35,T-.45,.785,.44,.15,.02,schwarz,.006); kiste(-.35,T-.2,.78,.06,.05,.22,schwarz,.004); kiste(.05,T-.45,.785,.07,.11,.025,schwarz,.01)
kiste(1.0,T-.16,.85,.86,.32,1.25,mat('ms',(.42,.45,.46),.4,.2),.012); kiste(1.0,T-.325,1.42,.70,.01,.56,schwarz,.004)
im=PI.new('RGB',(700,560),(226,230,220)); d=ImageDraw.Draw(im)
for i in range(29): d.line((i*25,0,i*25,560),fill=(170,205,190) if i%4 else (110,165,150),width=1+(i%4==0))
for i in range(23): d.line((0,i*25,700,i*25),fill=(170,205,190))
y=140; p=[]
for x in range(0,700,3): p.append((x,(140 if x<520 else min(470,140+(x-520)*9))+random.uniform(-3,3)+(60 if x in(180,181,182,297,300) else 0)))
d.line(p,fill=(190,30,30),width=5); im.save('papier.png'); bildflaeche(bpy.data.images.load('/tmp/w/papier.png'),1.0,T-.333,1.70,.64,.50,.75)
kiste(1.0,T-.325,.98,.70,.01,.34,dst,.004); kiste(.86,T-.335,1.08,.3,.01,.15,leucht('wr',(.1,.8,.45),1.2),.002); zyl(1.18,T-.33,1.12,.04,.03,stahl,(R(90),0,0))
# Markierungen am Boden (keine Leiche): Klebeband-Umriss, Beweisnummern, Tablet
K=[(-.82,1.30),(-.80,1.42),(-.70,1.47),(-.59,1.42),(-.55,1.36),(-.44,1.46),(-.36,1.66),(-.20,1.84),(-.10,1.80),(-.20,1.60),(-.22,1.47),(.08,1.45),(.45,1.50),(.82,1.62),(.92,1.56),(.86,1.47),(.50,1.33),(.40,1.27),(.62,1.12),(.88,1.02),(.86,.92),(.74,.92),(.42,1.05),(.16,1.10),(-.12,1.10),(-.02,.90),(.02,.74),(-.08,.72),(-.22,.90),(-.40,1.12),(-.54,1.22),(-.60,1.17),(-.72,1.17)]
um=[]
for i in range(len(K)):
    p0,p1,p2,p3=[K[(i+q)%len(K)] for q in(-1,0,1,2)]
    for q in range(4):
        t=q/4; um.append(tuple(.5*(2*p1[k]+(p2[k]-p0[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t*t+(3*p1[k]-p0[k]-3*p2[k]+p3[k])*t**3) for k in(0,1)))
um.append(um[0])
for (x0,y0),(x1,y1) in zip(um,um[1:]):
    l=math.hypot(x1-x0,y1-y0); kiste((x0+x1)/2,(y0+y1)/2,.001,l+.008,.03,.002,band,0,(0,0,math.atan2(y1-y0,x1-x0)))
def nr(n,x,y):
    kiste(x,y-.03,0,.13,.006,.17,gelb,.002,(R(-18),0,0)); kiste(x,y+.03,0,.13,.006,.17,gelb,.002,(R(18),0,0)); text3(str(n),x,y-.045,.035,.13,schwarz,(R(72),0,0))
nr(1,-.98,1.12); nr(2,1.3,1.72)
kiste(1.0,1.95,.0,.27,.19,.009,schwarz,.004,(0,0,R(22))); kiste(1.0,1.95,.009,.25,.17,.001,leucht('tab',(.15,.75,.9),1.6),0,(0,0,R(22)))
# Türspur rechts vorn? Lüftungsgitter
kiste(0,3.0,.001,.55,.55,.004,schwarz,0)
for i in range(9): kiste(0,2.77+.057*i,.004,.5,.02,.006,stahl,.001)
for q in(-1,1): flaeche(q*1.42,1.4,2.18,.05,3.4,(.3,.88,1),34,(0,R(q*25),0))
flaeche(0,1.6,2.75,.5,3,(.75,.9,1),22); flaeche(-.35,T-.2,1.3,1.1,.6,(.4,.9,1),8,(R(-90),0,0)); flaeche(0,-1.4,2.2,1.4,1,(1,.76,.5),34,(R(65),0,0)); spot((0,.2,2.7),(.2,1.2,0),(.9,.97,1),60,60,.15); spot((1.0,3.0,2.6),(1.0,T,1.4),(.9,.97,1),30,45,.1)
kamera((0,-1.9,1.68),(0,2.4,1.12),18.5)
punkte(dict(sch0=(-.95,T-.15,1.65),sch1=(.25,T-.15,.75),ms0=(.57,T-.32,2.1),ms1=(1.43,T-.32,.85),tab=(1.0,1.95,0),um0=(-.55,1.8,0),um1=(1.0,.9,0),n1=(-.98,1.12,.1),n2=(1.3,1.72,.1),du=(0,.6,2.65),rl0=(-1.5,.0,2.1),rl1=(-1.5,2.9,0),rr0=(1.5,0,2.1),rr1=(1.5,2.9,0),git=(0,3,0)))
if a[0]!='0': render('/tmp/w/r/server'+('.exr' if a[0]=='100' else '_t.png'),int(a[1]),int(a[0]),a[0]=='100')
