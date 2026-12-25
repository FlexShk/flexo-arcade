import sys; from kit import *; from kit import _add
import werkstatt as ws
S=bpy.context.scene
def ortho(w,h,scale,out,spp=70,alpha=False,z=5,exposure=0):
    c=cam((0,0,z),(0,0,0)); c.rotation_euler=(0,0,0); c.data.type='ORTHO'; c.data.ortho_scale=scale; bpy.context.scene.render.film_transparent=alpha
    bpy.context.scene.render.image_settings.color_mode='RGBA' if alpha else 'RGB'; render(out,w,h,spp=spp,exposure=exposure)
def raeder():
    # Masstab: 1 Einheit = 1 Zahn-Modul; alle Raeder im selben Bildmass (60 Module = 512 px)
    for z in (12,16,18,20,24,30,36,40,44,46,48,54):
        reset(); m={0:brass,1:brassd,2:steel}[0 if z>=36 else 1 if z>=22 else 2](); w=z+4
        gear(z,1,2.2,m,spokes=6 if z>40 else 5 if z>24 else 4); cyl((0,0,.4),max(1.8,z*.055),3.6,steel()); 
        light('AREA',(-30,30,40),26000,(1,.86,.66),24,(0,0,0)); light('AREA',(30,-20,30),9000,(.6,.72,1),20,(0,0,0)); light('AREA',(0,0,60),9000,(1,.8,.55),50,(0,0,0)); world((.5,.4,.28),.7)
        ortho(round(w*8),round(w*8),w,f'out/rad_{z}.png',24,True,z=60)
def pruef():
    # 360x420 Entwurfs-px, Ursprung Bildmitte; 1 Einheit = 1 px
    reset(); box((0,0,-14),(360,420,10),mat('platte',(.13,.085,.045),.5,.85,.45,.03),0)
    for x in(-172,172): box((x,0,0),(16,420,26),brass(),3)
    for y in(-202,202): box((0,y,0),(360,16,24),brass(),3)
    for x in(-172,172):
        for y in(-202,202): cyl((x,y,14),6,5,steel()); box((x,y,17),(10,1.4,1),iron(),0)
    for (x,y) in ((-105,95),(25.2,95),(25.2,-31)): cyl((x,y,-7),13,6,brassd()); cyl((x,y,0),4,18,steel())
    light('AREA',(-260,300,330),9e6,(1,.8,.55),180,(0,0,0)); light('AREA',(260,-200,300),2.4e6,(.6,.72,1),160,(0,0,0)); world((.4,.32,.22),.5)
    ortho(1080,1260,420,'out/pruef.png',60,z=600)
def werk():
    reset(); box((0,0,-.4),(12,12,.2),mat('filz',(.015,.06,.04),.95,0,.4,3),0)
    cyl((0,0,0),4.6,.35,brass(),seg=96); ring((0,0,.18),4.35,.09,brassd()); ring((0,0,.18),1.35,.06,steel()); gear(24,.09,.2,steel(),(0,0,.25)); cyl((0,0,.4),.35,.3,brass())
    for k in range(6): a=pi/6+k*pi/3; q=(3.95*math.cos(a),3.95*math.sin(a),.24); cyl(q,.24,.16,steel()); box((q[0],q[1],.325),(.4,.06,.02),iron(),0,(0,0,a*1.7))
    box((0,4.45,.05),(.5,.55,.5),mat('filz',(0,0,0)),0)
    for p,r in(((4.4,-4.3,-.1),.9),((-4.6,4.2,-.1),.6)): gear(int(r*30),.06,.2,[brassd(),steel()][r<.8],p)
    light('AREA',(-6,7,8),1500,(1,.78,.5),3,(0,0,0)); light('AREA',(7,-5,7),420,(.55,.7,1),4,(0,0,0)); world((.4,.32,.22),.5); ortho(1080,1080,10.4,'out/werk.png',70,z=20)
def meister():
    # 360x470 Entwurfs-px
    reset(); W=wood('nuss',(.055,.016,.008),(.17,.055,.024),'y',.3,.016,.4); W2=wood('nuss2',(.08,.03,.012),(.22,.09,.04),'x',.35,.016,.4)
    box((0,0,-20),(360,470,20),W,0)
    for x in(-172,172): box((x,0,-4),(16,470,22),W2,4)
    for y in(-228,228): box((0,y,-4),(360,14,22),W2,4)
    def zb(x,y,r,t):
        cyl((x,y,-9),r*1.1,10,brass(),seg=96); d=disc(r,img(t,.5)); d.location=(x,y,-3.6); ring((x,y,-3),r*1.05,r*.05,brass())
    zb(0,96,118,'d_rom'); zb(-88,-88,68,'d_tag'); zb(88,-88,68,'d_mond')
    box((0,-190,-8),(230,46,10),W2,3); box((0,-190,-2),(216,34,4),mahag('x') if False else W2,2); ball((0,-190,6),7,brass())
    for x in(-150,150):
        for y in(206,-210): cyl((x,y,-6),5,8,brass())
    light('AREA',(-260,330,380),1.15e7,(1,.8,.55),170,(0,0,0)); light('AREA',(280,-240,300),2.4e6,(.55,.68,1),160,(0,0,0)); world((.4,.32,.22),.5)
    ortho(1080,1410,470,'out/meister.png',70,z=600)
def flaschen():
    cols=[(.16,.05,.012),(.03,.10,.05),(.6,.6,.6),(.16,.05,.012),(.03,.05,.12),(.42,.36,.24)]
    for i,c in enumerate(cols):
        reset(); bottle((0,0,0),.30,1.24,c,None,mat('etikett',(.8,.72,.54),.8,0,.2,12))
        light('AREA',(-1.6,-1.6,2.2),70,(1,.16,.08),.8,(0,0,.6)); light('AREA',(1.8,-.8,1.2),35,(1,.35,.2),.7,(0,0,.6)); light('AREA',(0,2,1),40,(1,.1,.05),1,(0,0,.6)); world((.25,.03,.02),.8)
        co=cam((0,-6,.66),(0,0,.66)); co.data.type='ORTHO'; co.data.ortho_scale=1.42; bpy.context.scene.render.film_transparent=True; bpy.context.scene.render.image_settings.color_mode='RGBA'; render(f'out/fl_{i}.png',240,440,spp=40,exposure=.6)
for n in sys.argv[1:]: globals()[n]()
