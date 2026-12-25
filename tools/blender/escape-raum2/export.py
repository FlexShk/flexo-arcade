import sys,os
from PIL import Image,ImageEnhance
Z=sys.argv[1].rstrip('/')+'/'; o='out/'
def jpg(a,b,size=None,q=84,crop=None):
    if not os.path.exists(o+a): print('fehlt',a); return
    i=Image.open(o+a).convert('RGB'); i=i.crop(crop) if crop else i; i=i.resize(size,Image.LANCZOS) if size else i; i.save(Z+b,quality=q,progressive=True); print(b,os.path.getsize(Z+b)//1024,'KB')
jpg('werkstatt.png','werkstatt.jpg'); jpg('dunkel.png','dunkel.jpg'); jpg('werk.png','werk.jpg',(760,760));  jpg('meister.png','meister.jpg')
jpg('f_laden.jpg','foto_laden.jpg',(2000,1500),78); jpg('f_bahnhof.jpg','foto_bahnhof.jpg',(2000,1500),78)
jpg('werkstatt.png','uhrenwand.jpg',(720,554),85,(1050,250,1322,459+0)); jpg('werkstatt.png','tafel.jpg',(500,680),80,(684,364,791,510))
for z in (12,16,18,20,24,30,36,40,44,46,48,54):
    i=Image.open(o+f'rad_{z}.png').convert('RGBA'); a=i.getchannel('A'); r=ImageEnhance.Color(ImageEnhance.Contrast(ImageEnhance.Brightness(i.convert('RGB')).enhance(.82)).enhance(1.25)).enhance(1.2); r.putalpha(a); r.save(Z+f'rad_{z}.png')
for k in range(6): i=Image.open(o+f'fl_{k}.png'); i.save(Z+f'flasche_{k}.png')

i=ImageEnhance.Brightness(Image.open(o+'pruef.png').convert('RGB')).enhance(.55); i.save(Z+'pruef.jpg',quality=82)
