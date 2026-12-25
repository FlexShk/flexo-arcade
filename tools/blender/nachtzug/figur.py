# Sitzende Person aus Metabällen, für das Halbdunkel des Salonwagens
from lib import *
import mathutils
def person(x,y,rot,dame=False,s=1.0):
    alt=set(bpy.data.objects)
    stoff=mat('kleid',(.045,.012,.02),.75,sheen=.6) if dame else mat('anzug',(.028,.03,.038),.8,sheen=.4)
    haut=mat('haut',(.52,.3,.2),.5); haar=mat('haar',(.035,.017,.01),.45,coat=.3) if dame else mat('haar_g',(.17,.16,.15),.6)
    def meta(name,teile,m,res=.018):
        mb=bpy.data.metaballs.new(name); mb.resolution=res; mb.render_resolution=res; mb.threshold=.25; o=bpy.data.objects.new(name,mb); bpy.context.collection.objects.link(o)
        for a,b,ra,rb in teile:
            A,B=Vector(a),Vector(b); n=max(2,int((B-A).length/.03))
            for i in range(n+1):
                t=i/n; e=mb.elements.new(); e.co=A.lerp(B,t); e.radius=(ra+(rb-ra)*t)*1.45
        bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
        q=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(q); return fin(q,m,0,True)
    n='D' if dame else 'H'; w=.85 if dame else 1
    # Blick nach -Y, Sitzhöhe .5; Rumpf leicht nach vorne
    meta('rumpf'+n,[((0,.12,.56),(0,.07,.86),.125*w,.13*w),((-.15*w,.06,.95),(.15*w,.06,.95),.062,.062),((0,.06,.9),(0,.05,1.04),.1*w,.05)],stoff)
    for q in(-1,1):
        meta('arm%s%d'%(n,q),[((q*.19*w,.06,.94),(q*.235*w,-.02,.72),.066*w,.055*w),((q*.235*w,-.02,.72),(q*.1,-.26,.75),.05*w,.036*w)],stoff)
        meta('bein%s%d'%(n,q),[((q*.09,.05,.56),(q*.1,-.4,.57),.085*w,.066*w),((q*.1,-.4,.57),(q*.09,-.42,.12),.06*w,.042*w),((q*.09,-.42,.07),(q*.09,-.55,.05),.035,.03)],stoff)
        ball((q*.085,-.29,.755),.036,haut if not dame else mat('hs',(.015,.01,.01),.4),(1,1.4,.7))
    cyl((0,.035,1.06),.045*w,.12,haut)
    k=(0,.0,1.2); ball(k,.092,haut,(.86,1.0,1.18)); ball((0,-.088,1.19),.017,haut,(.8,1.1,1.5)); ball((0,-.05,1.13),.05,haut,(.95,1,.8))
    if dame:
        ball((0,.022,1.225),.105,haar,(.96,1.02,1.08)); ball((0,.12,1.15),.055,haar,(1.3,.8,.9))
        lathe((0,.02,1.275),[(.0,.09),(.07,.08),(.1,.03),(.108,-.02),(.112,-.02),(.1,.05),(0,.1)],mat('hutd',(.02,.012,.02),.6,sheen=.5),rot=(10,0,0)); torus((0,.02,1.268),.106,.01,mat('band',(.25,.02,.04),.5),(10,0,0))
    else:
        ball((0,.03,1.2),.095,haar,(.92,.95,1.05))
        box((0,-.045,.98),(.07,.05,.13),mat('hemd',(.6,.58,.52),.8),.02,rot=(-12,0,0)); box((0,-.075,.965),(.022,.02,.12),mat('kraw',(.12,.01,.02),.5),.006,rot=(-12,0,0))
        lathe((0,.01,1.27),[(.165,-.012),(.16,-.002),(.098,.0),(.092,.085),(.07,.1),(0,.088)],mat('hut_s',(.03,.027,.025),.8,sheen=.5),rot=(8,0,0)); lathe((0,.01,1.27),[(.1,.002),(.0965,.028)],mat('hband',(.01,.01,.01),.4),rot=(8,0,0))
        for q in(-1,1): torus((q*.033,-.093,1.215),.021,.0025,M_('brass'),(90,0,0))
    mt=mathutils.Matrix.Translation((x,y,0))@mathutils.Matrix.Rotation(R(rot),4,'Z')@mathutils.Matrix.Scale(s,4); bpy.context.view_layer.update()
    for o in set(bpy.data.objects)-alt: o.matrix_world=mt@o.matrix_world
def M_(n): return mat(n)
