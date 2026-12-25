# Nahaufnahmen: nah.py <Güte 0..1> maschine|koffer|handschuh|tasche|bar
import sys, os
o=os.path.dirname(os.path.abspath(__file__)); abteil=sys.argv[2] in('maschine','koffer','handschuh')
szene=open(os.path.join(o,'abteil.py' if abteil else 'salon.py')).read().split('\ncam(')[0].replace('person(','0 and person(').replace('if len(sys.argv)>2: 0 and','if 0: 0 and')
exec(szene)
W_=sys.argv[2]
if W_=='maschine': cam((.12,.02,1.32),(.2,.68,.9),40,dof=.78,f=5.6); render(AUS+'n_maschine.png',1440,1080,sp=90)
if W_=='koffer': point((.5,-.7,1.2),7,(1,.75,.5),.15); cam((.74,-1.02,.86),(.78,.0,.66),45); render(AUS+'n_koffer.png',1080,810,sp=90)
if W_=='handschuh': point((.3,.2,1.3),5,(1,.75,.5),.15); cam((.6,.3,1.2),(.6,.53,.8),46); render(AUS+'n_handschuh.png',1080,810,sp=90)
if sys.argv[2]=='tasche': point((-1.3,.1,1.35),7,(1,.75,.5),.15); cam((-1.4,-.35,1.2),(-1.46,.62,.86),45); render(AUS+'n_tasche.png',1440,1080,sp=90,alpha=True)
if sys.argv[2]=='bar': lathe((2.76,.62,1.045),[(0,.064),(.028,.086),(.0375,.112),(0,.112)],mat('cog2',(.6,.2,.02),.05,trans=.7,emit=.12),28); point((2.6,.0,1.5),6,(1,.75,.5),.1); cam((2.5,-.35,1.3),(2.78,.75,1.13),50,dof=.95,f=4); render(AUS+'n_bar.png',1440,1080,sp=90,alpha=True)
