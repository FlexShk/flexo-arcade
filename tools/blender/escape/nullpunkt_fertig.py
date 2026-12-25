# EXR -> AgX-JPG; Lichtebenen als halbdurchsichtige WebP
import sys; sys.path.insert(0,__import__("os").path.dirname(__import__("os").path.abspath(__file__))); from nullpunkt_bausteine import *; from PIL import Image
Z='/home/user/flexo-arcade/public/games/escape/faelle/nullpunkt/'; s=neu(); s.render.image_settings.file_format='PNG'; s.render.image_settings.color_depth='16'
def lade(n):
    i=bpy.data.images.load(f'/tmp/w/r/{n}.exr'); a=np.empty(1920*1080*4,np.float32); i.pixels.foreach_get(a); return a.reshape(1080,1920,4)[...,:3]
def agx(a,bel=0):
    s.view_settings.exposure=bel; i=bpy.data.images.new('t',1920,1080,float_buffer=True); q=np.ones((1080,1920,4),np.float32); q[...,:3]=np.maximum(a,0); i.pixels.foreach_set(q.ravel()); i.update(); i.save_render('/tmp/w/t.png',scene=s); bpy.data.images.remove(i)
    j=bpy.data.images.load('/tmp/w/t.png',check_existing=False); j.colorspace_settings.name='Non-Color'; o=np.empty(1920*1080*4,np.float32); j.pixels.foreach_get(o); bpy.data.images.remove(j); return o.reshape(1080,1920,4)[::-1,:,:3].copy()
def jpg(a,p,q=84): Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(Z+p,quality=q,optimize=True,progressive=True)
for w in sys.argv[1:]:
    if w=='wohnen':
        B=.9; g=lade('wohnen_grund'); G=agx(g,B); jpg(G,'raum1/wohnen.jpg')
        for k in('decke','steh','kamin','pendel','regal'):
            d=np.maximum(lade('wohnen_'+k)-g,0)
            for f,n in((1,''),(.38,'_halb')):
                T=np.maximum(agx(g+d*f,B),G); a=np.max((T-G)/(1.001-G),axis=2); a=np.clip(a*1.04+.004,0,1)
                a[a<.02]=0; c=np.where(a[...,None]>0,(T-(1-a[...,None])*G)/np.maximum(a[...,None],1e-3),1); x=np.dstack([np.clip(c,0,1),a]); Image.fromarray((x*255+.5).astype(np.uint8),'RGBA').save(Z+f'raum1/licht_{k}{n}.webp',quality=80,alpha_quality=85,method=4)
    else: jpg(agx(lade(w),{'gang':.35,'server':.3,'titel':.6}[w]),{'titel':'titel.jpg'}.get(w,f'raum1/{w}.jpg'))
