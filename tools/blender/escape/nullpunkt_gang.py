import sys; sys.path.insert(0,__import__("os").path.dirname(__import__("os").path.abspath(__file__))); from nullpunkt_bausteine import *
a=sys.argv[1:]; s=neu(); R=math.radians
beton=mat('beton',(.27,.28,.29),.75,bump=.3,scale=1.6,var=.22); boden=mat('boden',(.06,.065,.07),.16,bump=.05,scale=1,var=.3); schwarz=mat('schwarz',(.012,.013,.015),.35,.6); stahl=mat('stahl',(.45,.47,.49),.32,1,bump=.05,scale=6); dst=mat('dst',(.09,.10,.11),.35,.9); weiss=mat('weiss',(.7,.72,.72),.5); rot=mat('rot',(.45,.03,.025),.35,coat=.5); grau=mat('grau',(.22,.25,.27),.4,.3); gelb=mat('gelb',(.8,.5,.03),.5); messing=mat('messing',(.7,.5,.25),.28,1)
cy=leucht('cy',(.12,.85,1),14); co=leucht('co',(1,.13,.05),9); gr=leucht('gr',(.1,1,.4),4)
W=1.75;T=6.2;H=2.9
kiste(0,T/2-1,-.1,2*W+.4,T+2,.1,boden,0); kiste(0,T/2-1,H,2*W+.4,T+2,.1,beton,0); kiste(-W-.1,T/2-1,0,.2,T+2,H,beton,0); kiste(W+.1,T/2-1,0,.2,T+2,H,beton,0)
# Endwand mit Tür
for x in(-1.25,1.25): kiste(x,T+.1,0,1.02,.2,H,beton,0)
kiste(0,T+.1,2.35,1.5,.2,H-2.35,beton,0)
for x in(-.74,.74): kiste(x,T-.02,0,.08,.14,2.36,schwarz,.006)
kiste(0,T-.02,2.3,1.56,.14,.08,schwarz,.006)
kiste(0,T+.06,.02,1.4,.07,2.28,dst,.008); kiste(0,T+.0,1.05,.62,.09,.86,schwarz,.02); kiste(0,T-.05,1.08,.56,.012,.80,leucht('fen',(.9,.16,.07),1.6),0); kiste(0,T-.06,1.08,.56,.004,.80,glas('g'),0)
for q in(1.28,1.5,1.72): kiste(0,T-.058,q,.56,.004,.012,schwarz,0)
kiste(.50,T-.05,.75,.035,.05,.95,stahl,.012); kiste(0,T-.03,.12,1.3,.02,.24,stahl,.003)
kiste(0,T-.09,2.41,.9,.06,.2,schwarz,.008); kiste(0,T-.125,2.43,.84,.01,.16,co,0)
# Bodenstreifen
for i in range(8): kiste(-.63+.18*i,T-.45,.0,.09,.12,.002,gelb if i%2==0 else schwarz,0)
# Deckenlinie, Rohre, Lüftungskanal
kiste(-.95,T/2-1,H-.02,.035,T+2,.02,cy,0)
for x,r in((1.50,.055),(1.36,.04),(1.26,.028)):
    rohr([(x,-2,H-.16),(x,T+.1,H-.16)],r,rot if r==.055 else stahl)
    for y in(0,1.6,3.2,4.8): kiste(x,y,H-.23,r*2.4,.04,.24,dst,.004)
kiste(.55,T/2-1,H-.42,.62,T+2,.34,mat('kanal',(.42,.44,.45),.38,.9,bump=.06,scale=4),.01)
for y in(-.4,.9,2.2,3.5,4.8): kiste(.55,y,H-.44,.66,.05,.38,stahl,.004)
for y in(1.5,4.1):
    kiste(.55,y,H-.435,.42,.5,.02,schwarz,.004)
    for i in range(7): kiste(.55,y-.21+.07*i,H-.45,.38,.012,.03,stahl,0,(R(35),0,0))
# Flaschen rechts
kiste(W-.03,2.75,.12,.05,2.1,1.9,dst,.006); FY=[2.0,2.5,3.0,3.5]
for i,y in enumerate(FY):
    x=W-.28; zyl(x,y,.03,.165,1.42,grau,bev=.02); kugel(x,y,1.45,.163,grau,(1,1,.75)); zyl(x,y,1.05,.168,.16,gr if 0 else mat('ring%d'%i,(.05,.45,.5),.4)); zyl(x,y,1.55,.035,.12,messing); kiste(x,y,1.63,.09,.09,.08,messing,.01)
    zyl(x-.09,y,1.63,.058,.03,stahl,(0,R(90),0)); zyl(x-.107,y,1.63,.050,.006,leucht('ma%d'%i,(.75,.9,.95),.8),(0,R(90),0)); o=kiste(x-.113,y,1.645,.003,.006,.045,schwarz,0,(R([70,62,-30,66][i]),0,0))
    bogen([(x,y,1.7),(x,y,1.85),(x+.05,y,2.0),(x+.08,y,2.12)],.014,stahl); kiste(x-.17,y,.55,.02,.2,.14,weiss,.002)
rohr([(W-.2,1.85,2.12),(W-.2,3.75,2.12)],.032,rot); rohr([(W-.2,3.6,2.12),(W-.2,3.6,H-.16)],.032,rot); kiste(W-.12,2.75,1.2,.05,2.05,.05,stahl,.004); kiste(W-.3,2.75,0,.42,2.1,.03,schwarz,.004)
kiste(W-.3,2.75,2.24,.04,1.9,.03,leucht('wb',(.75,.92,1),6),0); 
# Brandmeldezentrale links
kiste(-W+.06,2.3,1.05,.12,.62,.82,mat('bmz',(.5,.52,.53),.4),.012); kiste(-W+.125,2.3,1.52,.01,.46,.22,leucht('sc',(.55,.12,.05),1.1),.002)
for i in range(6): kiste(-W+.125,2.10+.08*i,1.40,.012,.03,.03,co if i==1 else (gr if i<3 else schwarz),.003)
for i in range(3):
    for j in range(4): kiste(-W+.125,2.12+.06*j,1.15+.07*i,.014,.042,.045,dst,.004)
zyl(-W+.135,2.50,1.2,.045,.03,rot,(0,R(90),0))
# Lüftungssteuerung links hinten + Betriebsanweisung
kiste(-W+.05,3.75,1.1,.10,.5,.66,dst,.012); kiste(-W+.105,3.75,1.46,.01,.36,.2,leucht('s2',(.05,.5,.6),1.6),.002); zyl(-W+.12,3.75,1.18,.07,.04,stahl,(0,R(90),0))
kiste(-W+.012,4.65,1.05,.012,.62,.86,weiss,.003); kiste(-W+.02,4.65,1.78,.006,.62,.13,mat('bl',(.02,.2,.4),.5),.0)
for i in range(9): kiste(-W+.02,4.65-.04*(i%3),1.13+.065*i,.004,.5-.08*(i%3),.016,schwarz,0)
# Schild rechts neben der Tür
kiste(1.2,T-.01,1.2,.5,.02,.42,weiss,.003); kiste(1.2,T-.025,1.52,.5,.006,.10,mat('bl2',(.02,.2,.4),.5),0)
for i in range(4): kiste(1.2-.03*(i%2),T-.025,1.26+.06*i,.40-.06*(i%2),.004,.016,schwarz,0)
# Feuerlöscher, Kiste
zyl(-W+.16,1.15,.35,.08,.42,rot,bev=.02); zyl(-W+.16,1.15,.77,.02,.08,schwarz); kiste(-W+.16,5.5,0,.3,.42,.34,dst,.01)
flaeche(-.95,2,H-.05,.06,7,(.35,.9,1),46); flaeche(0,T-.2,1.5,.6,.9,(1,.16,.07),16,(R(-90),0,0)); flaeche(0,-1.2,2.3,1.6,1,(1,.78,.55),20,(R(60),0,0)); flaeche(W-.32,2.75,2.22,.05,1.9,(.75,.92,1),16); spot((-.9,2.3,2.7),(-W+.1,2.3,1.4),(.8,.93,1),45,60,.1); spot((-.8,4.2,2.75),(-W,4.2,1.4),(.8,.93,1),50,70,.1); spot((.9,5,2.4),(1.2,T,1.4),(.8,.93,1),22,50,.1)
kamera((.0,-1.55,1.55),(-.0,3,1.42),18.5)
punkte(dict(bmz0=(-W+.13,1.99,1.87),bmz1=(-W+.13,2.61,1.05),luef0=(-W+.1,3.5,1.76),luef1=(-W+.1,4.0,1.1),anw0=(-W,4.34,1.91),anw1=(-W,4.96,1.05),fl0=(W-.4,1.8,2.1),fl1=(W-.4,3.7,0),sch0=(.95,T,1.62),sch1=(1.45,T,1.2),tu0=(-.72,T,2.3),tu1=(.72,T,0),disp=(0,T-.1,2.5),lk=(.55,1.5,H-.4)))
if a[0]!='0': render('/tmp/w/r/gang'+('.exr' if a[0]=='100' else '_t.png'),int(a[1]),int(a[0]),a[0]=='100')
