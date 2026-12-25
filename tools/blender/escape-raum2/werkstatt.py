import sys; from kit import *
import json
def zusatzwerk(p,rot=(0,0,0),s=1):
    B=brass(); O=[box((0,0,0),(.2,.14,.006),B,.002),box((0,0,.05),(.2,.14,.005),B,.002)]
    for x in(-.09,.09):
        for y in(-.06,.06): O.append(cyl((x,y,.025),.006,.056,steel()))
    O.append(gear(46,.0021,.004,brassd(),(-.03,.01,.03))); O.append(gear(16,.0021,.006,steel(),(.035,.01,.03)))
    O.append(gear(30,.0021,.004,brass(),(.04,-.02,.06))); O.append(cyl((-.04,-.01,.062),.028,.014,brassd())); O.append(ring((-.04,-.01,.07),.024,.002,steel()))
    return parent(O,p,rot,s)
def werkbanklampe(p,h=.62,dirx=-1,power=38):
    B=brassd(); x,y,z=p
    cyl((x,y,z+.012),.1,.024,B); wire([(x,y,z+.02),(x,y,z+h*.6),(x+.0*dirx,y,z+h),(x+.12*dirx,y-.02,z+h+.08),(x+.26*dirx,y-.04,z+h+.02)],.009,B)
    q=(x+.27*dirx,y-.04,z+h-.03)
    gr=mat('schirm',(.02,.13,.07),.18,0,coat=.6)
    lathe([(.025,.07),(.05,.06),(.13,-.02),(.135,-.03),(.128,-.028),(.045,.052),(.02,.06)],gr,q)
    ball((q[0],q[1],q[2]+.0),.03,mat('birne',(1,.62,.28),emit=60))
    light('POINT',(q[0],q[1],q[2]-.035),power,(1,.6,.28),.035)
def build():
    reset(); random.seed(4)
    # Raumhuelle
    for i in range(34): box((-3.4+i*.2,-1.2,-.02),(.196,7,.04),wood('diele',(.05,.024,.012),(.15,.075,.035),'y',.5),.004)
    put=mat('putz',(.13,.15,.13),.9,0,.35,3,.35); taf=mahag('z')
    box((0,2.1,1.6),(7,.1,3.3),put,0); box((-3.4,-1,1.6),(.1,7,3.3),put,0) if False else None
    # linke Wand mit Fenster
    box((-3.3,-2.35,1.6),(.1,4.1,3.3),put,0); box((-3.3,1.8,1.6),(.1,.7,3.3),put,0); box((-3.3,.55,.45),(.1,1.9,.9),put,0); box((-3.3,.55,2.85),(.1,1.9,.7),put,0)
    box((3.3,-1,1.6),(.1,7,3.3),put,0); box((0,-1,3.2),(7,7,.1),mat('decke',(.09,.075,.06),.9),0)
    for y in(-1.8,-.3,1.2): box((0,y,3.08),(7,.18,.2),oak('x'),.01)
    # Vertaefelung hinten
    for i in range(22): box((-3.2+i*.3,2.03,.5),(.285,.05,1.0),taf,.008)
    box((0,2.0,1.03),(6.6,.09,.06),mahag('x'),.012); box((0,2.0,.07),(6.6,.09,.14),mahag('x'),.012)
    # Fensterkreuz, Nacht
    F=oak('y')
    for z in(.93,1.7,2.47): box((-3.27,.55,z),(.08,1.8,.05),F)
    for y in(-.33,.25,.85,1.42): box((-3.27,y,1.7),(.08,.05,1.6),F)
    plane((-3.9,.8,1.7),6,4,mat('nacht',(.05,.09,.19),emit=.42),(pi/2,0,pi/2)); box((-3.22,.55,.9),(.2,1.9,.05),oak('y')); box((-3.31,.55,.95),(.1,1.8,.07),mat('schnee',(.8,.86,1),.7),.02)
    light('AREA',(-3.55,.5,2.0),190,(.42,.6,1),1.7,(0,-.6,.3))
    # Auftragsschrank
    sx,sw=-2.25,1.5; box((sx,1.78,1.15),(sw,.42,2.3),mahag('z'),.01); box((sx,1.75,2.34),(sw+.12,.5,.08),mahag('x'),.02); box((sx,1.75,.05),(sw+.08,.48,.1),mahag('x'),.01)
    for r in range(9):
        for c in range(6):
            x=sx-sw/2+.14+c*.244; z=.26+r*.228
            box((x,1.555,z),(.228,.03,.21),oak('x'),.008); box((x,1.537,z+.045),(.09,.006,.045),brassd(),.002); plane((x,1.5325,z+.045),.074,.032,mat('schild',(.75,.68,.5),.8),(pi/2,0,0)); ball((x,1.525,z-.04),.014,brass())
    # Zahlenschloss am Schrank
    box((sx,1.53,1.30),(.40,.05,.16),brassd(),.01)
    for k in(-1,0,1): cyl((sx+k*.095,1.5,1.30),.05,.07,brass(),(0,pi/2,0)); 
    for i in range(5): book((sx-.5+i*.07,1.75,2.52),(.05,.22,.27+.02*(i%3)),mat('einb%d'%(i%3),[(.2,.03,.04),(.03,.08,.07),(.16,.1,.04)][i%3],.6))
    bell=[(.0,.32),(.05,.31),(.1,.26),(.12,.18),(.12,0),(.116,0),(.116,.18),(.095,.255),(.048,.305),(0,.315)]
    lathe(bell,glass(),(sx+.35,1.72,2.39)); cyl((sx+.35,1.72,2.385),.14,.025,mahag('x')); zusatzwerk((sx+.35,1.72,2.47),(pi/2,0,0),.8)
    # Punzentafel
    box((-1.02,2.0,1.82),(.50,.03,.68),mahag('z'),.01); plane((-1.02,1.982,1.82),.45,.62,img('punzentafel'),(pi/2,0,0))
    # Meisterstueck
    mx=-.05; W=mahag('z')
    box((mx,1.74,.45),(.86,.46,.9),W,.012); box((mx,1.74,.93),(.94,.52,.07),mahag('x'),.02); box((mx,1.505,.45),(.6,.02,.62),oak('z'),.01)
    box((mx,1.78,1.65),(.74,.36,1.4),W,.012); box((mx,1.75,2.38),(.9,.48,.09),mahag('x'),.02)
    lathe([(0,.42),(.05,.36),(.12,.3),(.3,.16),(.4,.03),(.4,0),(0,0)],W,(mx,1.78,2.42),seg=8); ball((mx,1.78,2.87),.04,brass())
    for x in(-.39,.39): lathe([(.05,0),(.05,.05),(.03,.08),(.036,.6),(.03,1.2),(.05,1.24),(.05,1.32),(0,1.32)],brass(),(mx+x,1.6,.98))
    clock(.30,'d_rom',7,52,brass(),(mx,1.58,1.92)); 
    for x,tx in((-.19,'d_plain'),(.19,'d_plain')): clock(.115,tx,3,0,brass(),(mx+x,1.585,1.42),depth=.03)
    box((mx,1.5,1.10),(.5,.03,.13),oak('x'),.01); ball((mx,1.475,1.10),.018,brass()); 
    # Uhrenwand
    for x,z,r,t,h,m_,c in((.68,2.3,.17,'d_ar',9,12,brass()),(1.10,2.42,.13,'d_black',2,40,steel()),(1.42,2.12,.16,'d_rom',11,25,mahag('x')),(.98,1.93,.12,'d_rom',5,5,brass()),(.66,1.72,.11,'d_black',8,20,steel()),(1.30,1.70,.13,'d_ar',1,50,brass()),(1.75,2.5,.12,'d_rom',4,33,brassd())):
        clock(r,t,h,m_,c,(x,1.98,z))
    # Kalender
    plane((1.74,1.985,1.72),.3,.43,img('kalender'),(pi/2,0,0)); box((1.74,1.99,1.95),(.32,.02,.03),iron())
    # Dunkelkammertuer
    dx=2.55; box((dx,2.0,1.08),(1.06,.12,2.2),mahag('z'),.01); box((dx,1.94,1.05),(.88,.05,2.06),oak('z'),.01)
    for z in(.55,1.5): box((dx,1.915,z),(.62,.02,.72),oak('z'),.02)
    box((dx-.36,1.9,1.05),(.07,.02,.24),brassd()); ball((dx-.36,1.86,1.08),.032,brass())
    plane((dx,1.93,2.33),.72,.21,img('s_dunkel',.4),(pi/2,0,0)); cyl((dx,1.9,2.62),.05,.09,iron()); ball((dx,1.88,2.545),.06,mat('rotlicht',(1,.03,.015),emit=22)); light('POINT',(dx,1.78,2.5),16,(1,.05,.02),.06)
    # Werkbank rechts vorn
    bx,by,bz=1.45,-.35,.88
    box((bx,by,bz-.035),(2.3,.95,.07),oak('x'),.012); box((bx,by+.45,bz+.05),(2.3,.04,.12),oak('x'),.008)
    for x in(-1.05,1.05):
        for y in(-.38,.38): box((bx+x,by+y,.42),(.09,.09,.82),oak('z'))
    for i in range(3): box((bx+.55,by-.47,.72-i*.17),(.75,.03,.155),oak('x'),.01); ball((bx+.55,by-.5,.72-i*.17),.017,brass())
    box((bx+.55,by,.55),(.8,.88,.55),mahag('x'),.01)
    # Pruefstand auf der Bank
    px=bx+.42; box((px,by+.15,bz+.02),(.62,.3,.04),mahag('x'),.01)
    for x in(-.28,.28): box((px+x,by+.15,bz+.27),(.025,.05,.5),brass(),.005)
    box((px,by+.15,bz+.52),(.6,.05,.025),brass(),.005); box((px,by+.17,bz+.27),(.55,.01,.46),mat('platte',(.24,.16,.075),.5,.85,.4,16),.002); light('AREA',(px-.1,by-.25,bz+.75),3.2,(1,.68,.36),.2,(px,by+.15,bz+.25))
    R=(pi/2,0,0); md=.0072
    gear(46,md,.012,brass(),(px-.09,by+.12,bz+.27),R); gear(16,md,.016,steel(),(px-.09-31*md*.0-.0,by+.1,bz+.27),R); gear(24,md,.012,brassd(),(px+.16,by+.12,bz+.30),R,.06)
    cyl((px+.24,by+.1,bz+.13),.035,.17,glass()); 
    # Zusatzwerk + Waage + Kleinkram
    zusatzwerk((bx-.42,by-.12,bz+.012),(0,0,.35),1.15); plane((bx-.42,by-.12,bz+.003),.42,.32,mat('filz',(.02,.09,.06),.95),(0,0,.2))
    wx,wy=bx-.88,by+.22; box((wx,wy,bz+.02),(.34,.16,.04),mahag('x'),.01); lathe([(.02,0),(.012,.05),(.01,.36),(.018,.38),(0,.4)],brass(),(wx,wy,bz+.04)); tube((wx-.17,wy,bz+.40),(wx+.17,wy,bz+.40),.006,brass())
    for s in(-1,1):
        q=(wx+s*.17,wy); lathe([(0,-.012),(.05,-.004),(.065,.008),(.062,.009),(.048,-.001),(0,-.008)],brass(),(q[0],q[1],bz+.13))
        for a in(0,2.09,4.19): tube((q[0],q[1],bz+.4),(q[0]+.06*math.cos(a),q[1]+.06*math.sin(a),bz+.137),.0015,brassd())
    for i in range(13):
        z=random.choice([14,18,22,28,34]); gear(z,.0034,.005,random.choice([brass(),steel(),brassd()]),(bx-.15+random.random()*.6,by-.4+random.random()*.18,bz+.006+.006*(i%3)),(0,0,random.random()),random.random())
    for i in range(6): cyl((bx-.7+i*.035,by-.33+.01*(i%2),bz+.007),.006,.16,[steel(),oak('y')][i%2],(pi/2,0,.2+.1*(i%3)))
    lathe(bell,glass(),(bx+.95,by+.15,bz+.01),scale=.8); cyl((bx+.95,by+.15,bz+.008),.12,.016,mahag('x')); clock(.06,'d_rom',10,10,brass(),(bx+.95,by+.13,bz+.13),depth=.04)
    werkbanklampe((bx+.03,by+.33,bz),.6,-1,34)
    # Hocker
    cyl((.95,-1.25,.6),.18,.04,mahag('x')); 
    for a in(0,1.57,3.14,4.71): tube((.95+.1*math.cos(a),-1.25+.1*math.sin(a),.58),(.95+.19*math.cos(a),-1.25+.19*math.sin(a),0),.016,oak('z'))
    # Stehpult mit Kundenbuch links vorn
    qx,qy=-1.75,-.35; box((qx,qy,.52),(.78,.5,1.0),mahag('z'),.012); pr=(.22,0,.0); box((qx,qy-.02,1.06),(.9,.62,.05),mahag('x'),.012,pr)
    box((qx,qy-.03,1.10),(.68,.46,.035),mat('einband',(.12,.02,.025),.6),.006,pr); plane((qx,qy-.035,1.122),.64,.43,img('buch'),pr)
    cyl((qx+.36,qy+.16,1.15),.03,.06,mat('tinte',(.01,.02,.05),.1,coat=1)); tube((qx+.36,qy+.16,1.17),(qx+.44,qy+.2,1.38),.004,mat('feder',(.8,.78,.7),.8))
    # Petroleumlampe am Pult
    lx,ly,lz=qx-.36,qy+.17,1.12; lathe([(.06,0),(.065,.02),(.03,.04),(.06,.08),(.06,.12),(.02,.14)],brass(),(lx,ly,lz)); lathe([(.028,.14),(.045,.2),(.028,.27),(.024,.36)],glass(),(lx,ly,lz)); ball((lx,ly,lz+.2),.014,mat('flamme',(1,.55,.16),emit=120),(1,1,2)); light('POINT',(lx,ly,lz+.22),13,(1,.56,.22),.03)
    # Kuckucksuhr links vom Schrank weggelassen; Teppich
    box((-.2,-.4,.012),(2.1,2.6,.02),mat('teppich',(.13,.018,.03),.97,0,.5,14,.5),.004)
    # Haengelampe schwach fuer Hintergrund
    light('AREA',(-.2,.3,2.95),26,(1,.66,.36),.6,(-.1,1.9,1.6)); light('AREA',(0,-3.8,2.6),9,(.55,.65,1),2.5,(0,1,1))
    world((.02,.03,.06),.35)
    cam((-.05,-4.15,1.62),(0.0,1.2,1.38),24.8)
    b=lambda x0,y0,z0,x1,y1,z1:[(x0,y0,z0),(x1,y1,z1)]
    H={'schrank':b(-3,1.55,2.35,-1.5,1.55,.1),'punzen':b(-1.27,1.98,2.16,-.77,1.98,1.48),'meister':b(-.52,1.5,2.85,.42,1.5,.05),'uhrenwand':b(.45,1.95,2.6,1.6,1.95,1.55),'kalender':b(1.59,1.98,1.97,1.89,1.98,1.5),'tuer':b(2.02,1.9,2.75,3.08,1.9,0),'pruef':b(px-.32,by+.1,bz+.56,px+.32,by+.1,bz-.0),'werk':b(bx-.62,by-.12,bz+.1,bx-.24,by-.25,bz),'waage':b(wx-.24,wy,bz+.45,wx+.24,wy,bz),'buch':b(qx-.36,qy,1.3,qx+.4,qy-.3,1.0),'fenster':b(-3.27,.15,2.5,-3.27,1.42,.9),'lade':b(bx+.17,by-.48,.8,bx+.93,by-.48,.28)}
    print('HOT',json.dumps({k:project(v) for k,v in H.items()}))
if __name__=="__main__": build()
if __name__=='__main__':
    t=len(sys.argv)>1
    render('out/werkstatt_t.png' if t else 'out/werkstatt.png',pct=50 if t else 100,spp=40 if t else 110,exposure=.35)
