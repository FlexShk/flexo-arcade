from lib import *
s=reset(); std(); M=lambda n:mat(n)
Y=1.0 # Fensterwand
X0,X1=-3.35,3.9; H=2.55
loch=holdout()
# Boden, Teppich
box((0,-.6,-.05),(9,4,.1),M('holz'),0); box((.1,-.55,.006),(7.2,2.1,.016),M('teppich'),.004)
for y in(-1.5,.4): box((.1,y,.016),(7.0,.025,.004),mat('gold_t',(.42,.28,.1),.9),0)
for i in range(18): box((-3.3+i*.4,-.55,.0155),(.16,.16,.004),mat('gold_t'),0,rot=(0,0,45))
# Wand mit Oeffnungen: Fenster W=(cx,breite), Spiegel
wins=[(-1.45,1.35),(.75,1.35)]; z0,z1=.98,1.98; mir=(2.75,1.25,1.22,1.98)
cuts=[(c-w/2,c+w/2,z0,z1) for c,w in wins]+[(mir[0]-mir[1]/2,mir[0]+mir[1]/2,mir[2],mir[3])]
def wall(x0,x1,a,b): box(((x0+x1)/2,Y+.05,(a+b)/2),(x1-x0,.1,b-a),M('holz'),0)
wall(X0,X1,0,z0); wall(X0,X1,z1,H)
xs=[X0]+[v for c in cuts for v in c[:2]]+[X1]
for i in range(0,len(xs),2): wall(xs[i],xs[i+1],z0,z1)
wall(cuts[2][0],cuts[2][1],z0,mir[2])
for i,(a,b,c,d) in enumerate(cuts):
    fr=M('brass'); t=.035
    for (cx,cz,w,h) in((( a+b)/2,c,b-a+t,t),((a+b)/2,d,b-a+t,t),(a,(c+d)/2,t,d-c),(b,(c+d)/2,t,d-c)): box((cx,Y-.01,cz),(w,.05,h),fr,.008)
    if i<2:
        box(((a+b)/2,Y+.02,1.72),(b-a,.03,.02),fr,.005); box(((a+b)/2,Y+.02,1.85),(.02,.03,.25),fr,.005)
        box(((a+b)/2,Y-.06,c-.04),(b-a+.18,.16,.035),M('holz_h'),.01)
    if i==2: box(((a+b)/2,Y+.03,(c+d)/2),(b-a,.004,d-c),loch,0)
# Paneele + Intarsien
def panel(x,w,z,h):
    box((x,Y-.012,z),(w,.025,h),M('holz_h'),.012)
    for k in(0,.03):
        ww,hh=w-.08-k*2,h-.08-k*2
        for q in((x,z-hh/2,ww,.006),(x,z+hh/2,ww,.006),(x-ww/2,z,.006,hh),(x+ww/2,z,.006,hh)): box((q[0],Y-.027,q[1]),(q[2],.006,q[3]),M('brass'),0)
for x,w in((-2.52,.58),(-1.78,.58),(-1.12,.58),(-.35,.62),(.42,.58),(1.08,.58),(1.75,.5)): panel(x,w,.5,.62)
panel(-.35,.62,1.5,.95)  # Mittelpfeiler: Kalender
panel(-2.52,.6,1.5,.95)  # Fahrplan
def faecher(x,z,r):
    for a in range(-60,61,20):
        b=R(a); box((x+math.sin(b)*r*.55,Y-.03,z+math.cos(b)*r*.55),(.012,.008,r*.75),M('brass'),0,rot=(0,a,0))
for x in(-1.45,.75): faecher(x,2.06,.2)
box((0,Y-.03,2.32),(X1-X0,.08,.05),M('brass'),.012); box((0,Y-.05,2.40),(X1-X0,.14,.1),M('holz'),.03); box((0,Y-.02,.09),(X1-X0,.05,.18),M('schwarz'),.01)
# Vorhaenge
for c,w in wins:
    curtain(c-w/2-.13,c-w/2+.2,Y-.09,.95,2.14,M('samt'),4,.032,.35); curtain(c+w/2+.13,c+w/2-.2,Y-.09,.95,2.14,M('samt'),4,.032,.35)
    cyl((c,Y-.1,2.16),.016,w+.42,M('brass'),(0,90,0))
    for q in(-1,1):
        ball((c+q*(w/2+.22),Y-.1,2.16),.032,M('brass')); torus((c+q*(w/2+.05),Y-.09,1.45),.075,.011,M('brass'),(8,0,0))
# Decke gewoelbt
vs=[];fs=[]
for i in range(25):
    a=math.pi*i/24; yy=-.75+1.95*math.cos(a); zz=2.42+.5*math.sin(a)
    vs+=[(X0,yy,zz),(X1,yy,zz)]
for i in range(24): fs.append((2*i,2*i+1,2*i+3,2*i+2))
me=bpy.data.meshes.new('d'); me.from_pydata(vs,[],fs); o=bpy.data.objects.new('d',me); bpy.context.collection.objects.link(o); fin(o,M('decke'),0,True)
for x in(-2.6,-.35,1.9,3.6):
    vs=[];fs=[]
    for i in range(49):
        a=math.pi*i/48; yy=-.75+1.93*math.cos(a); zz=2.42+.485*math.sin(a); vs+=[(x-.03,yy,zz),(x+.03,yy,zz)]
    for i in range(48): fs.append((2*i,2*i+1,2*i+3,2*i+2))
    me=bpy.data.meshes.new('r'); me.from_pydata(vs,[],fs); o=bpy.data.objects.new('r',me); bpy.context.collection.objects.link(o); fin(o,M('brass'),0,True); q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.02
for x in(-1.45,.75,2.9):
    cyl((x,-.1,2.72),.02,.25,M('brass')); lathe((x,-.1,2.42),[(0,0),(.09,.012),(.17,.06),(.2,.13),(.18,.17),(.0,.19)],mat('opal',(1,.72,.42),.4,emit=2.4)); torus((x,-.1,2.55),.2,.014,M('brass'))
    point((x,-.1,2.32),13,(1,.66,.36),.12)
# linke Stirnwand mit Tuer zum Schlafwagen
box((X0-.03,-.6,1.4),(.06,3.4,2.9),M('holz'),0)
box((X0+.02,.1,1.03),(.05,.86,2.06),M('holz_h'),.015); box((X0+.045,.1,1.45),(.02,.56,.8),mat('milch',(.5,.62,.72),.4,emit=.35),.004)
for q in((.1,1.86,.62,.03),(.1,1.04,.62,.03),(-.19,1.45,.03,.85),(.39,1.45,.03,.85)): box((X0+.055,q[0],q[1]),(.03,q[2],q[3]),M('brass'),.005)
text('SCHLAFWAGEN',(X0+.06,.1,2.2),.105,M('brass'),(90,0,90)); ball((X0+.1,-.25,1.0),.035,M('brass')); 
# rechte Wand
box((X1+.03,-.6,1.4),(.06,3.4,2.9),M('holz'),0)
# Bar
box((2.85,.62,.5),(1.75,.5,1.0),M('holz'),.03); box((2.85,.59,1.02),(1.85,.62,.05),M('marmor'),.018)
for i in range(6):
    box((2.12+i*.29,.365,.5),(.24,.02,.72),M('holz_h'),.012)
    for z in(.2,.5,.8): box((2.12+i*.29,.352,z),(.2,.008,.007),M('brass'),0)
cyl((2.85,.27,.17),.018,1.7,M('brass'),(0,90,0))
random.seed(4)
fl=[(.05,.02,.01),(.02,.07,.03),(.25,.09,.02),(.3,.02,.03),(.03,.05,.1)]
for i,x in enumerate((2.2,2.33,2.45,3.12,3.26,3.4,3.53)):
    h=random.uniform(.24,.33); g=mat('fl%d'%(i%5),fl[i%5],.06,coat=1)
    lathe((x,.8,1.045),[(0,0),(.04,0),(.042,h*.6),(.014,h*.75),(.013,h),(0,h)],g,24); box((x,.757,1.045+h*.3),(.05,.004,h*.26),M('papier'),0); cyl((x,.8,1.045+h),.016,.03,M('brass'))
for x in(2.62,2.76,2.9):
    lathe((x,.62,1.045),[(0,0),(.035,0),(.034,.005),(.005,.012),(.005,.06),(.03,.085),(.042,.12),(.032,.16),(.03,.16),(.04,.12),(.0,.066)],M('glas'),28)
lampe((3.62,.62,1.045),.36,9,shade=M('schirm'))
# Tische + Lampen
def tisch(x):
    box((x,.66,.73),(.62,.58,.035),M('holz_h'),.014); box((x,.66,.752),(.5,.46,.006),M('leinen'),0); lathe((x,.6,0),[(0,0),(.17,0),(.17,.02),(.04,.05),(.03,.7),(.09,.72)],M('brass'))
    lampe((x,.84,.755),.3,8,shade=M('schirm'))
tisch(-1.45); tisch(.75)
def sessel(x,y,rot,m):
    import mathutils
    b=len(bpy.data.objects); old=set(bpy.data.objects)
    box((0,0,.32),(.62,.6,.2),m,.06,seg=5); box((0,-.02,.45),(.46,.5,.13),m,.055,seg=5); box((0,.29,.66),(.66,.17,.72),m,.08,rot=(-9,0,0),seg=6)
    for q in(-1,1): box((q*.31,-.03,.47),(.14,.58,.36),m,.065,seg=5)
    for qx in(-.25,.25):
        for qy in(-.24,.24): cyl((qx,qy,.11),.03,.22,M('brass'),r2=.022)
    mt=mathutils.Matrix.Translation((x,y,0))@mathutils.Matrix.Rotation(R(rot),4,'Z')
    bpy.context.view_layer.update()
    for o in set(bpy.data.objects)-old: o.matrix_world=mt@o.matrix_world
sessel(-2.1,.35,115,M('samt_blau')); sessel(-.72,.35,-115,M('samt_blau')); sessel(.08,.3,110,M('samt_blau')); sessel(1.42,.3,-112,M('samt_blau'))
# Tisch 1: Sandors Arzttasche, Hut, Kaffee; Tisch 2: Telegrammblock, Signalbuch
def tasche(x,y,z):
    m=M('schwarz'); o=box((x,y,z+.1),(.34,.18,.2),mat('tleder',(.09,.04,.02),.38,tex='noise',scale=60,col2=(.012,.008,.006),bump=.3),.05,seg=5); box((x,y,z+.205),(.3,.035,.022),M('brass'),.006); torus((x,y,z+.23),.06,.01,mat('tleder'),(90,0,0)); box((x,y-.02,z+.21),(.05,.03,.035),M('brass'),.006)
tasche(-1.62,.55,.757)
lathe((-1.2,.52,.757),[(0,0),(.075,0),(.08,.008),(.03,.012),(0,.012)],mat('porz',(.75,.72,.66),.2,coat=1)); lathe((-1.2,.52,.765),[(.02,0),(.03,.004),(.042,.05),(.039,.05),(0,.035)],mat('porz')); 
box((.62,.56,.765),(.2,.27,.014),mat('buch',(.13,.02,.03),.5),.004,rot=(0,0,12)); box((.9,.54,.759),(.17,.22,.006),M('papier'),0,rot=(0,0,-9)); cyl((.9,.52,.768),.006,.15,M('schwarz'),(90,0,60))
# Fahrplan, Kalender
box((-2.52,Y-.045,1.5),(.46,.03,.68),M('brass'),.01); box((-2.52,Y-.062,1.5),(.41,.008,.63),M('papier'),0)
text('FAHRPLAN',(-2.52,Y-.068,1.76),.062,M('tinte'),ex=0)
random.seed(2)
for i in range(15):
    z=1.69-i*.032; box((-2.52,Y-.067,z),(.36,.001,.0022),M('tinte'),0)
    for k in range(5): box((-2.66+k*.072,Y-.067,z+.013),(random.uniform(.03,.05),.001,.008),M('tinte'),0)
box((-.35,Y-.045,1.47),(.3,.03,.44),M('schwarz'),.01); box((-.35,Y-.063,1.42),(.25,.01,.31),M('papier'),0)
text('Dezember 1931',(-.35,Y-.062,1.625),.036,M('brass'),ex=0.001); text('20',(-.35,Y-.07,1.44),.2,mat('rot',(.35,.01,.015),.7),ex=0); text('SONNTAG',(-.35,Y-.07,1.31),.042,mat('rot'),ex=0)
# Personen
from figur import person
person(-2.02,.33,112,False)
if sys.argv[-1]=='salon_gast': person(1.36,.29,-110,True,.97)
# Licht
for c,w in wins: area((c,2.2,1.9),1.3,26,(.3,.5,1),(c,-.8,.3),1.0)
area((0,-3.4,2.3),4,42,(.45,.55,.9),(0,.8,.8),1.2)
cam((.12,-3.05,1.5),(.06,1.0,1.33),18.5)
P={'tuer':[(X0+.05,.55,2.1),(X0+.05,-.35,0)],'fahrplan':[(-2.76,.93,1.86),(-2.28,.93,1.15)],'kalender':[(-.51,.93,1.7),(-.19,.93,1.24)],
 'fenster1':[(-2.125,Y,1.98),(-.775,Y,.98)],'fenster2':[(.075,Y,1.98),(1.425,Y,.98)],'spiegel':[(2.125,Y,1.98),(3.375,Y,1.22)],'tasche':[(-1.82,.55,1.02),(-1.42,.45,.75)],
 'buch':[(.48,.45,.85),(.76,.6,.74)],'telegramm':[(.8,.45,.8),(1.02,.6,.74)],'bar':[(1.97,.3,1.05),(3.75,.3,0)],'glaeser':[(2.55,.6,1.22),(2.98,.6,1.03)]}
proj(P,AUS+'salon.json'); render(AUS+'%s.png'%(sys.argv[2] if len(sys.argv)>2 else 'salon'),alpha=True,sp=110)
