# Texturen fuer die Szenen (Zifferblaetter, Schilder, Zeitung ...)
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import math, random
F={'lime':'fonts/Limelight-Regular.ttf','jos':'fonts/JosefinSans%5Bwght%5D.ttf','gar':'fonts/EBGaramond%5Bwght%5D.ttf','type':'fonts/SpecialElite-Regular.ttf','hand':'fonts/DancingScript%5Bwght%5D.ttf','frak':'fonts/UnifrakturCook-Bold.ttf','sym':'fonts/NotoSansSymbols%5Bwght%5D.ttf'}
def f(n,s): return ImageFont.truetype(F[n],s)
def paper(w,h,c=(226,210,175),seed=1):
    random.seed(seed); im=Image.new('RGB',(w,h),c)
    n=Image.effect_noise((w//4,h//4),38).resize((w,h),Image.BICUBIC).convert('L')
    dark=Image.new('RGB',(w,h),tuple(int(v*.72) for v in c))
    return Image.composite(im,dark,n.point(lambda v:min(255,int(v*1.0+90))))
def dial(name,style,s=1024):
    bg={'ivory':(236,226,200),'white':(240,238,228),'black':(26,24,24),'brass':(188,150,82)}[style[0]]
    ink=(235,225,195) if style[0]=='black' else (28,22,18)
    im=Image.new('RGB',(s,s),bg); d=ImageDraw.Draw(im); c=s/2
    d.ellipse([s*.02]*2+[s*.98]*2,outline=ink,width=6)
    d.ellipse([s*.07]*2+[s*.93]*2,outline=ink,width=3)
    for i in range(60):
        a=i*math.pi/30; r1=.465*s; r2=(.40 if i%5==0 else .43)*s
        d.line([c+r1*math.sin(a),c-r1*math.cos(a),c+r2*math.sin(a),c-r2*math.cos(a)],fill=ink,width=14 if i%5==0 else 5)
    ro=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']
    for i in range(12):
        t=ro[i] if style[1]=='rom' else str(i or 12)
        if style[1]=='none': break
        ft=f('gar' if style[1]=='rom' else 'jos',int(s*(.105 if style[1]=='rom' else .12)))
        a=i*math.pi/6; r=.325*s
        if style[1]=='rom':
            t2=Image.new('L',(300,200),0); ImageDraw.Draw(t2).text((150,100),t,font=ft,fill=255,anchor='mm',stroke_width=2)
            t2=t2.rotate(-i*30 if 3<i<9 and False else -i*30,expand=True,resample=Image.BICUBIC)
            im.paste(ink,(int(c+r*math.sin(a)-t2.width/2),int(c-r*math.cos(a)-t2.height/2)),t2)
        else: d.text((c+r*math.sin(a),c-r*math.cos(a)),t,font=ft,fill=ink,anchor='mm',stroke_width=3)
    if len(style)>2: d.text((c,c+s*.16),style[2],font=f('hand',int(s*.055)),fill=ink,anchor='mm')
    im.save(f'tex/{name}.png')
if __name__=='__main__':
    dial('d_rom',('ivory','rom','L. Brandauer')); dial('d_ar',('white','ar','Wien')); dial('d_black',('black','ar')); dial('d_bahn',('white','rom')); dial('d_plain',('ivory','none'))
    # Zeitung
    im=paper(900,1200,(215,208,190)); d=ImageDraw.Draw(im)
    d.text((450,90),'Wiener Abendblatt',font=f('frak',98),fill=(15,15,15),anchor='mm')
    d.line([40,160,860,160],fill=(20,20,20),width=5)
    d.text((450,205),'SAMSTAG, 19. DEZEMBER 1931',font=f('gar',56),fill=(10,10,10),anchor='mm',stroke_width=1)
    d.line([40,248,860,248],fill=(20,20,20),width=5)
    d.text((450,330),'Schneefall legt',font=f('gar',84),fill=(10,10,10),anchor='mm',stroke_width=2)
    d.text((450,420),'die Südbahn lahm',font=f('gar',84),fill=(10,10,10),anchor='mm',stroke_width=2)
    for x in (50,325,600):
        for y in range(500,1160,22): d.line([x,y,x+random.randint(200,245),y],fill=(70,66,60),width=7)
    im.save('tex/zeitung.png')
    def sign(n,w,h,txt,ft,sz,bg,ink,b=10):
        im=Image.new('RGB',(w,h),bg); d=ImageDraw.Draw(im); d.rectangle([14,14,w-14,h-14],outline=ink,width=b)
        L=txt.split('\n')
        for i,t in enumerate(L): d.text((w/2,h/2+(i-(len(L)-1)/2)*sz*1.15),t,font=f(ft,sz),fill=ink,anchor='mm',stroke_width=3 if ft=='jos' else 0)
        im.save(f'tex/{n}.png')
    sign('s_bhf',1600,300,'WIEN SÜDBAHNHOF','jos',150,(235,232,220),(20,24,40))
    sign('s_tasche',800,300,'L. BRANDAUER\nUhrmacher','lime',90,(60,40,26),(228,205,150),6)
    sign('s_dunkel',900,260,'DUNKELKAMMER','lime',98,(24,20,20),(214,170,90),8)
    # Bodendielen/Putz kommen prozedural
    im=paper(1100,1500,(222,205,168),3); d=ImageDraw.Draw(im)
    d.text((550,110),'Punzen',font=f('lime',110),fill=(50,30,20),anchor='mm')
    for r in range(4):
        d.line([70,220+r*310,1030,220+r*310],fill=(90,60,40),width=5)
        for k in range(4 if r!=0 else 6): 
            x=170+k*(250 if r else 155); y=360+r*310; d.ellipse([x-50,y-50,x+50,y+50],outline=(60,38,25),width=9)
            d.line([x-60,y+90,x+60,y+90],fill=(90,60,40),width=8)
    im.save('tex/punzentafel.png')
    im=paper(1000,760,(228,214,182),5); d=ImageDraw.Draw(im)
    for px in (40,540):
        for r in range(17): d.line([px,110+r*37,px+420,110+r*37],fill=(120,95,75),width=2)
        random.seed(px)
        for r in range(14):
            x=px+10
            while x<px+390:
                w=random.randint(20,70); d.line([x,136+r*37,x+w,132+r*37+random.randint(-3,3)],fill=(38,34,60),width=5); x+=w+14
    d.rectangle([494,0,506,760],fill=(150,125,95)); im.save('tex/buch.png')
    im=paper(700,1000,(232,222,196),7); d=ImageDraw.Draw(im)
    d.rectangle([0,0,700,190],fill=(110,31,44)); d.text((350,95),'DEZEMBER',font=f('lime',104),fill=(240,226,196),anchor='mm')
    for i in range(31):
        k=i+1; x=70+(k%7)*93; y=290+(k//7)*140; d.text((x,y),str(k),font=f('gar',62),fill=(40,30,26),anchor='mm')
    im.save('tex/kalender.png')

    # Wochentage und Mondphasen des Meisterstuecks
    s=1024; tg=['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag']
    im=Image.new('RGB',(s,s),(236,226,200)); d=ImageDraw.Draw(im)
    for q,w in ((.02,8),(.27,5)): d.ellipse([s*q]*2+[s*(1-q)]*2,outline=(28,22,18),width=w)
    for i,n in enumerate(tg):
        a=math.radians(i*360/7); g=math.radians((i+.5)*360/7); d.line([s/2+.23*s*math.sin(g),s/2-.23*s*math.cos(g),s/2+.48*s*math.sin(g),s/2-.48*s*math.cos(g)],fill=(28,22,18),width=4)
        im2=Image.new('L',(440,160),0); ImageDraw.Draw(im2).text((220,80),n[:2],font=f('gar',118),fill=255,anchor='mm',stroke_width=2); im2=im2.rotate(-i*360/7,expand=True,resample=Image.BICUBIC)
        im.paste((28,22,18),(int(s/2+.36*s*math.sin(a)-im2.width/2),int(s/2-.36*s*math.cos(a)-im2.height/2)),im2)
    im.save('tex/d_tag.png')
    im=Image.new('RGB',(s,s),(16,26,54)); d=ImageDraw.Draw(im); random.seed(2)
    for i in range(160): x,y=random.random()*s,random.random()*s; d.ellipse([x-2,y-2,x+2,y+2],fill=(190,180,140))
    for i in range(8):
        a=math.radians(i*45); x,y=s/2+.345*s*math.sin(a),s/2-.345*s*math.cos(a); r=74
        m=Image.new('L',(4*r,4*r),0); p=i/8; k=math.cos(2*math.pi*p); px=m.load()
        for yy in range(4*r):
            v=(yy-2*r)/(2*r-4)
            if abs(v)>=1: continue
            e=math.sqrt(1-v*v)
            for xx in range(4*r):
                u=(xx-2*r)/(2*r-4)
                if abs(u)<=e and ((u>k*e) if p<.5 else (u<-k*e)): px[xx,yy]=255
        if i==0: m=Image.new('L',(4*r,4*r),0)
        m=m.resize((2*r,2*r),Image.LANCZOS); d.ellipse([x-r-5,y-r-5,x+r+5,y+r+5],fill=(8,12,26),outline=(200,165,90),width=5); im.paste((240,226,180),(int(x-r),int(y-r)),m)
    im.save('tex/d_mond.png')
