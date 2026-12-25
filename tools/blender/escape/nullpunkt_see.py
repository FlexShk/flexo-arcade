# Blick auf den See in der blauen Stunde
import numpy as np
from PIL import Image, ImageFilter
rng=np.random.default_rng(7); W,H=2800,1200; hz=int(H*.56)
def rau(n,okt,seed):
    r=np.random.default_rng(seed); y=np.zeros(n); x=np.linspace(0,1,n)
    for o in range(okt):
        k=3*2**o; y+=np.interp(x,np.linspace(0,1,k+2),r.uniform(-1,1,k+2))/1.75**o
    return y
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); u=xx/W
t=np.clip(yy/hz,0,1)
def L(a,b,k): return np.array(a)*(1-k[...,None])+np.array(b)*k[...,None]
sky=L([10,24,46],[52,98,128],t**1.7); glut=np.exp(-((u-.70)/.24)**2)*t**3.2; sky=sky+glut[...,None]*np.array([170,92,38])
w=np.zeros((H//8,W//8),np.float32)
for o,a in ((3,1),(6,.6),(12,.35),(24,.2)):
    g=np.random.default_rng(o).uniform(0,1,(o,o*2)).astype(np.float32); w+=a*np.array(Image.fromarray((g*255).astype(np.uint8)).resize((W//8,H//8),3),np.float32)/255
w=(w-w.min())/np.ptp(w); w=np.array(Image.fromarray((w*255).astype(np.uint8)).resize((W,H),3),np.float32)/255
sky=sky*(1-.4*np.clip((w-.45)*2.4,0,1)[...,None])
img=sky
for k,(h,am,c,sd) in enumerate([(250,95,(30,60,82),1),(170,80,(19,42,59),5),(80,46,(9,23,33),9)]):
    kam=hz-(h+am*rau(W,9,sd)*.9+30*np.sin(np.linspace(0,5,W)+sd)); m=np.clip((yy-kam[None,:])/1.6,0,1)*(yy<hz); nebel=np.clip((yy-hz+120)/120,0,1)*.22
    f=np.array(c)[None,None]*(1-nebel[...,None])+np.array([58,92,112])*nebel[...,None]; img=img*(1-m[...,None])+f*m[...,None]
im=np.clip(img,0,255).astype(np.uint8)
li=np.zeros((H,W,3),np.float32)
for _ in range(150):
    x=int(np.clip(rng.choice([.16,.45,.52,.83])*W+rng.normal(0,130),4,W-5)); y=hz-3-int(abs(rng.normal(0,9))); s=rng.uniform(.4,1); li[y:y+2,x:x+3]=np.array([255,205,135])*s
sp=im[hz-1::-1][:H-hz].astype(np.float32)[: ,:]; pad=H-hz-sp.shape[0]
if pad>0: sp=np.concatenate([sp,np.repeat(sp[-1:],pad,0)])
ls=np.array(Image.fromarray(np.clip(li[hz-1:hz-61:-1]*1.0,0,255).astype(np.uint8)).resize((W,H-hz),2),np.float32)*7
ls=np.array(Image.fromarray(np.clip(ls,0,255).astype(np.uint8)).filter(ImageFilter.BoxBlur(3)),np.float32)
d=np.linspace(0,1,H-hz)[:,None]; wel=np.sin(d*900**.9+rng.uniform(0,6,(1,W)).cumsum(1)*.05)*.0
rows=np.arange(H-hz); vs=(np.sin(rows*.9)*2+rng.normal(0,1,H-hz)*(2+rows*.03)).astype(int)
sp=np.stack([np.roll(sp[i],vs[i],0) for i in rows]); ls=np.stack([np.roll(ls[i],vs[i],0) for i in rows])
rip=rng.normal(0,1,((H-hz)//2+1,W//24+1)); rip=np.array(Image.fromarray(np.clip(rip*30+128,0,255).astype(np.uint8)).resize((W,H-hz),3),np.float32)/128
wa=sp*(.78-.42*d[...,None])*rip[...,None]*.95+ls*.55*np.exp(-d*3.2)[...,None]+np.array([4,10,16])
out=np.concatenate([im[:hz].astype(np.float32)+li[:hz],wa]); Image.fromarray(np.clip(out,0,255).astype(np.uint8)).save('see.png')
