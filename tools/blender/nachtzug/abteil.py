from lib import *
s=reset(); std(); M=mat
W=1.15; D=1.0; H=2.35
box((0,-.4,-.05),(2.6,3.2,.1),M('teppich'),0)
box((-W-.05,-.4,1.2),(.1,3,2.5),M('holz'),0); box((W+.05,-.4,1.2),(.1,3,2.5),M('holz'),0); box((0,-.4,H+.05),(2.5,3,.1),M('decke'),0)
fw=(-.42,.62,.98,1.88)
def bw(a,b,c,d): box(((a+b)/2,D+.05,(c+d)/2),(b-a,.1,d-c),M('holz_h'),0)
bw(-W,W,0,fw[2]); bw(-W,W,fw[3],H); bw(-W,fw[0],fw[2],fw[3]); bw(fw[1],W,fw[2],fw[3])
c=.1
for(x,z,a,b) in((c,.98,1.08,.04),(c,1.88,1.08,.04),(-.42,1.43,.04,.9),(.62,1.43,.04,.9),(c,1.66,1.04,.018)): box((x,D-.01,z),(a,.05,b),M('brass'),.007)
curtain(-.62,-.3,D-.08,.9,2.0,M('samt'),4,.03,.35); curtain(.82,.5,D-.08,.9,2.0,M('samt'),4,.03,.35); cyl((c,D-.09,2.02),.014,1.55,M('brass'),(0,90,0))
box((0,D-.02,2.2),(2.3,.06,.04),M('brass'),.01)
# Bett links
box((-.78,-.1,.28),(.74,2.0,.5),M('holz'),.02); box((-.76,-.1,.56),(.74,1.95,.16),M('leinen'),.05,seg=5); box((-.75,-.45,.62),(.78,1.25,.09),mat('decke_b',(.05,.07,.13),.9,sheen=.5,tex='noise',scale=30,col2=(.03,.04,.08)),.04,seg=5)
box((-.78,.62,.7),(.6,.36,.16),M('leinen'),.075,rot=(14,0,3),seg=6)
box((-W+.02,-.1,1.05),(.05,2.0,.62),M('samt'),.02); 
for y in(-.7,-.1,.5): box((-W+.05,y,1.05),(.02,.012,.62),M('brass'),0)
# Bettlampe
cyl((-W+.06,.55,1.55),.035,.03,M('brass'),(0,90,0)); lathe((-W+.14,.55,1.48),[(0,0),(.035,.01),(.06,.08),(.065,.15),(.05,.15)],mat('opal',(1,.7,.38),.4,emit=5)); point((-W+.26,.5,1.6),6,(1,.6,.3),.06)
# Tisch am Fenster mit Schreibmaschine
box((.28,.68,.78),(1.0,.56,.035),M('holz_h'),.012); box((.28,.42,.74),(.9,.02,.06),M('holz'),.005)
for x in(-.14,.7): cyl((x,.5,.38),.018,.76,M('brass'))
def maschine(x,y,z,r):
    import mathutils
    old=set(bpy.data.objects); k=mat('lack',(.008,.02,.028),.2,coat=1)
    box((0,0,.03),(.32,.33,.05),k,.018,seg=4); box((0,.07,.085),(.3,.17,.08),k,.025,seg=5)
    for q in(-1,1): box((q*.135,-.05,.065),(.03,.2,.06),k,.012); lathe((q*.075,.05,.128),[(0,0),(.043,0),(.043,.012),(.012,.014),(.012,.018),(0,.018)],k)
    for i in range(28):
        a=R(200+i*5.2); box((.075*math.cos(a),.0+.062*math.sin(a),.115),(.003,.055,.004),M('chrom'),0,rot=(0,0,math.degrees(a)+90))
    cyl((0,.12,.16),.021,.36,M('schwarz'),(0,90,0)); 
    for q in(-1,1): cyl((q*.195,.12,.16),.026,.03,M('schwarz'),(0,90,0),bev=.004)
    box((0,.135,.24),(.21,.002,.2),M('papier'),0,rot=(-14,0,0)); box((0,.105,.185),(.3,.006,.008),M('chrom'),0); box((-.215,.12,.185),(.012,.012,.07),M('chrom'),.003,rot=(0,-30,0))
    for r_ in range(4):
        n=10 if r_<3 else 1
        for i in range(n):
            xx=(i-4.5)*.0265+r_*.006 if r_<3 else 0; yy=-.065-r_*.028; zz=.092-r_*.014
            if r_<3: cyl((xx,yy,zz),.0105,.007,mat('taste',(.02,.02,.02),.25,coat=1),v=20); torus((xx,yy,zz+.003),.0108,.0014,M('chrom')); cyl((xx,yy,zz+.0042),.0085,.001,mat('elf',(.75,.7,.55),.5),v=20)
            else: box((0,yy,zz),(.16,.014,.01),M('schwarz'),.004)
    box((0,-.012,.127),(.12,.003,.014),M('brass'),0)
    mt=mathutils.Matrix.Translation((x,y,z))@mathutils.Matrix.Rotation(R(r),4,'Z')@mathutils.Matrix.Scale(1.18,4); bpy.context.view_layer.update()
    for o in set(bpy.data.objects)-old: o.matrix_world=mt@o.matrix_world
maschine(.2,.66,.798,-8)
# Handschuhe
def handschuh(x,y,z,r):
    import mathutils
    old=set(bpy.data.objects); m=mat('hleder',(.02,.012,.01),.45,tex='noise',scale=90,col2=(.008,.005,.004),bump=.2)
    box((0,0,.008),(.075,.09,.016),m,.008); box((0,-.075,.008),(.07,.08,.018),m,.008)
    for i,l in enumerate((.055,.07,.066,.05)): cyl((-.028+i*.0185,.045+l/2,.009),.0085,l,m,(90,0,(1.5-i)*4)); ball((-.028+i*.0185-(1.5-i)*.0018,.045+l,.009),.0085,m)
    cyl((.05,.0,.009),.0095,.06,m,(90,0,-38)); ball((.069,.024,.009),.0095,m)
    for i in range(3):
        if i==1 and r>0: poly([((.011 if k%2==0 else .005)*math.cos(math.pi*k/5),(.011 if k%2==0 else .005)*math.sin(math.pi*k/5)) for k in range(10)],mat('perl',(.8,.76,.66),.2,coat=1),.004,(.0,-.1+i*.026,.02))
        else: cyl((0,-.1+i*.026,.019),.007,.004,mat('perl'))
    mt=mathutils.Matrix.Translation((x,y,z))@mathutils.Matrix.Rotation(R(r),4,'Z')@mathutils.Matrix.Scale(1.15,4); bpy.context.view_layer.update()
    for o in set(bpy.data.objects)-old: o.matrix_world=mt@o.matrix_world
handschuh(.56,.56,.798,28); handschuh(.67,.62,.8,-22)
lampe((-.1,.84,.797),.32,11,shade=M('schirm'))
# Koffer auf Kofferbock rechts
kl=mat('kleder',(.2,.075,.025),.4,tex='noise',scale=50,col2=(.1,.032,.012),bump=.2)
def koffer(x,y,z,a,b,c_,r=0):
    box((x,y,z),(a,b,c_),kl,.035,(0,0,r),seg=5)
    for q in(-1,1): box((x+q*a*.33,y-b/2-.003,z),(.035,.01,c_*.98),M('leder'),.003)
    box((x,y-b/2-.004,z+c_*.12),(a*.99,.006,.006),M('schwarz'),0); torus((x,y-b/2-.02,z+c_*.36),.05,.01,M('leder'),(20,0,0))
    for q in(-1,1): 
        for r_ in(-1,1): box((x+q*(a/2-.025),y-b/2+.01,z+r_*(c_/2-.025)),(.055,.05,.055),M('brass'),.012)
koffer(.78,.12,.62,.62,.36,.42)
box((.78,-.075,.67),(.2,.02,.05),M('brass'),.008)
for i in range(6): cyl((.703+i*.031,-.088,.67),.02,.022,mat('elf',(.75,.7,.55),.5),(0,90,0)); 
box((.78,.12,.38),(.6,.36,.03),M('holz'),.006)
for x in(.52,1.04):
    for y in(-.02,.26): cyl((x,y,.19),.014,.38,M('holz'))
# Gepaecknetz oben mit Hutschachtel und Spiegel rechts
for y in(.45,.62,.79,.95): cyl((0,y,1.99+.0*y),.009,2.28,M('brass'),(0,90,0)) if y>.9 else None
sp=M('chrom'); box((W-.02,.35,1.5),(.03,.56,.72),M('brass'),.012); box((W-.038,.35,1.5),(.008,.5,.66),mat('spiegel',(.8,.82,.85),.03,1),0)
lathe((.86,.12,.835),[(0,0),(.17,0),(.17,.17),(.18,.17),(.18,.215),(0,.22)],mat('hut',(.09,.1,.14),.6,tex='noise',scale=20,col2=(.05,.055,.08))); torus((.86,.12,1.0),.181,.006,M('brass'))
# Schmuckschatulle auf dem Bett
box((-.62,-.42,.7),(.26,.2,.09),mat('scha',(.05,.006,.012),.35,coat=.8),.012,(0,0,18)); box((-.62,-.42,.707),(.264,.204,.006),M('brass'),0,(0,0,18)); 
# Mantel
o=curtain(-.42,-.2,-0,.0,.01,M('schwarz'),2) ; bpy.data.objects.remove(o)
area((c,2.1,1.9),1.1,34,(.3,.5,1),(-.1,-.6,.4),.9); area((0,-2.4,2.0),1.6,10,(.5,.6,.95),(0,.6,.7),1); point((.2,-.5,2.15),6,(1,.68,.4),.12)
cam((.02,-1.95,1.52),(.04,.7,1.0),23)
P={'fenster':[(-.42,D,1.88),(.62,D,.98)],'maschine':[(-.02,.5,1.14),(.42,.45,.8)],'handschuhe':[(.46,.45,.84),(.78,.75,.8)],'koffer':[(.47,-.07,.83),(1.09,-.07,.41)],'hutschachtel':[(.68,.0,1.06),(1.04,.0,.83)],'schatulle':[(-.8,-.5,.77),(-.45,-.5,.66)],'spiegel':[(W-.04,.63,1.86),(W-.04,.07,1.14)],'bett':[(-1.1,-.2,.8),(-.45,.8,.6)]}
proj(P,AUS+'abteil.json'); render(AUS+'abteil.png',alpha=True)
