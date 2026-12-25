from lib import *
s=reset(); std(); M=mat
schnee=mat('schnee',(.55,.62,.75),.9,tex='noise',scale=.6,col2=(.4,.48,.62)); stein=mat('stein',(.09,.095,.11),.9,tex='noise',scale=2,col2=(.045,.05,.06),bump=.6); blech=mat('blech',(.012,.02,.045),.3,coat=.6)
fen=mat('fen',(1,.58,.22),.5,emit=7)
# Gelaende
import mathutils
from mathutils import noise
def hang(x0,x1,y0,y1,f,m,n=110):
    vs=[(x0+(x1-x0)*i/n,y0+(y1-y0)*j/n,0) for j in range(n+1) for i in range(n+1)]
    vs=[(x,y,f(x,y)) for x,y,_ in vs]; fs=[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(n) for i in range(n)]
    me=bpy.data.meshes.new('h'); me.from_pydata(vs,[],fs); o=bpy.data.objects.new('h',me); bpy.context.collection.objects.link(o); fin(o,m,0,True)
nz=lambda x,y,s_:noise.fractal(Vector((x*s_,y*s_,1.3)),1,2,5)
tal=lambda x,y:-9+abs(x+4)**1.6*.075+nz(x,y,.09)*1.8
hang(-70,70,-26,30,tal,schnee)
hang(-160,160,30,150,lambda x,y:-9+(y-30)*.36+nz(x,y,.028)*15,mat('berg',(.2,.26,.37),.95,tex='noise',scale=.15,col2=(.1,.13,.2)))
# Viadukt y=0
for i in range(-9,10):
    x=i*5.0; h=9; box((x,0,-4.8),(1.1,2.6,9.0),stein,.05)
    for k in range(12):
        a=math.pi*(k+.5)/12; box((x+2.5+2.2*math.cos(a),0,-1.2+1.75*math.sin(a)-.35),(.62,2.6,.42),stein,.02,rot=(0,90-math.degrees(a)+0,0))
box((0,0,.62),(130,3.0,.7),stein,.03); box((0,-1.45,1.05),(130,.16,.3),stein,.02); box((0,-1.45,1.22),(130,.2,.08),schnee,.03)
# Zug
def wagen(x,L=9.2):
    box((x,0,2.45),(L,1.75,1.75),blech,.12); 
    o=cyl((x,0,3.18),.93,L-.05,blech,(0,90,0)); o.scale=(.5,1,1)
    o=cyl((x,0,3.3),.8,L-.4,schnee,(0,90,0)); o.scale=(.45,1,1)
    n=9
    for i in range(n): box((x-L/2+.75+i*(L-1.5)/(n-1),-.885,2.72),(.56,.02,.62),fen if (i*7+int(x))%5 else mat('fend',(.25,.16,.09),.5,emit=.6),.01)
    for z in(2.2,3.16): box((x,-.885,z),(L-.1,.02,.035),M('brass'),0)
    for q in(-1,1):
        for k in(-.45,.45): cyl((x+q*(L/2-1.5)+k,-.7,1.35),.33,.12,M('schwarz'),(90,0,0))
        area((x+q*L/4,-1.0,2.7),1.8,26,(1,.6,.25),(x+q*L/4,-5,-1),.5)
for i in range(4): wagen(-22+i*9.6)
# Lok rechts
lx=15.6
cyl((lx+1.6,0,2.45),.78,6.2,blech,(0,90,0)); box((lx-2.5,0,2.55),(2.3,1.8,2.2),blech,.1); box((lx+.7,0,1.55),(8.4,1.7,.3),M('schwarz'),.05); cyl((lx+4.0,0,3.4),.24,.9,M('schwarz'),r2=.32); ball((lx+1.6,0,3.2),.36,M('brass')); ball((lx+.2,0,3.15),.32,blech)
for i in range(4): cyl((lx-.6+i*1.25,-.78,1.4),.55,.14,mat('rad',(.22,.02,.02),.5),(90,0,0))
cyl((lx+4.75,0,2.45),.8,.1,M('schwarz'),(0,90,0)); 
for y in(-.5,.5): ball((lx+4.95,y,1.8),.16,mat('licht_',(1,.85,.6),emit=60))
l=bpy.data.lights.new('s','SPOT'); l.energy=9000; l.color=(1,.82,.55); l.spot_size=R(38); l.spot_blend=.8; o=bpy.data.objects.new('s',l); bpy.context.collection.objects.link(o); o.location=(lx+5.1,0,1.9); o.rotation_euler=(R(88),0,R(-90))
# Dampf
random.seed(1); dm=bpy.data.materials.new('dampf'); dm.use_nodes=True; nt=dm.node_tree; nt.nodes.clear(); ou=nt.nodes.new('ShaderNodeOutputMaterial'); v=nt.nodes.new('ShaderNodeVolumePrincipled'); v.inputs['Density'].default_value=.55; v.inputs['Color'].default_value=(.8,.85,.95,1); nt.links.new(v.outputs[0],ou.inputs[1])
tc=nt.nodes.new('ShaderNodeTexCoord'); no=nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=.8; no.inputs['Detail'].default_value=5; mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=.46; mr.inputs[2].default_value=.7; mr.inputs[4].default_value=1.0; nt.links.new(tc.outputs['Object'],no.inputs[0]); nt.links.new(no.outputs[0],mr.inputs[0]); nt.links.new(mr.outputs[0],v.inputs['Density'])
o=ball((lx-5.5,0,5.6),1,dm,(10,1.8,1.7),(0,8,0))
# Tannen
random.seed(7); tn=mat('tanne',(.012,.022,.022),.95)
for i in range(130):
    x=random.uniform(-60,60); y=random.uniform(6,40) if i%4 else random.uniform(-15,-8)
    if y<0 and abs(x+2)<17: continue
    z=tal(x,y) if y<30 else -9+(y-30)*.36+nz(x,y,.028)*15; h=random.uniform(2.6,5)
    for k in range(4): cyl((x,y,z+h*(.25+.2*k)),h*(.24-.05*k),h*.34,tn,r2=.01,v=9); 
    cyl((x,y,z+h*.99),h*.05,h*.16,schnee,r2=.005,v=8)
sun=bpy.data.lights.new('m','SUN'); sun.energy=1.1; sun.color=(.55,.7,1); sun.angle=R(1); o=bpy.data.objects.new('m',sun); bpy.context.collection.objects.link(o); o.rotation_euler=(R(48),R(-28),0)
w=s.world.node_tree.nodes['Background']; w.inputs[0].default_value=(.018,.035,.085,1); w.inputs[1].default_value=1
cam((15.5,-24,1.6),(6.5,2,2.3),29); s.cycles.volume_step_rate=2 if hasattr(s.cycles,'volume_step_rate') else 0
render(AUS+'zug.png',sp=90)
