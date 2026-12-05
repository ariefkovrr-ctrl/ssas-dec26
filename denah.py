# Regenerasi opsional dengan Python dan Pillow
from PIL import Image,ImageDraw,ImageFont
import random, json, math
random.seed(7)
im=Image.new('RGB',(1600,1680),'#f6e9df');d=ImageDraw.Draw(im)
red='#752536';ink='#432e2a'
def xy(p):return tuple(int(v*4) for v in p)
def poly(p,c,edge='#ad9481'):
 d.polygon(list(map(xy,p)),c,edge,width=4)
def line(p,c,w):
 d.line(list(map(xy,p)),c,width=int(w*4),joint='curve')
def circle(x,y,r,c,e=None):
 d.ellipse(xy((x-r,y-r,x+r,y+r)),c,e,width=3)
def label(x,y,t,size=14,c=ink):
 try:f=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf',size*4)
 except OSError:f=ImageFont.truetype('DejaVuSans-Bold.ttf',size*4)
 d.text(xy((x,y)),t,font=f,fill=c,anchor='mm')
poly([(39,35),(301,10),(394,282),(389,339),(112,394),(7,301)],'#e1dbbd')
for p in [[(192,387),(202,294),(196,255),(175,151),(140,80)],[(68,125),(176,160),(321,170)],[(93,311),(195,263),(368,252)],[(188,373),(363,339)]]:
 line(p,'#c7b29c',20);line(p,'#f4e8da',18)
poly([(45,39),(296,15),(312,72),(44,91)],'#e6cdb9')
poly([(68,40),(244,24),(245,39),(85,52),(85,85),(68,87)],'#be9c8a')
poly([(56,99),(125,111),(108,177),(40,163)],'#cca995')
poly([(13,296),(76,238),(146,303),(85,364)],'#c8a695')
poly([(24,295),(77,248),(133,304),(84,352)],'#f3e2d2')
poly([(197,158),(354,175),(380,244),(187,245)],'#c9ab99')
poly([(224,280),(372,258),(384,329),(232,354)],'#cfb29f')
for r in range(39,9,-4):circle(141,213,r,'#e4cdb9','#8d7567')
for x,y in [(35,118),(31,148),(44,190),(74,208),(45,230),(102,188),(155,101),(181,105),(211,123),(238,105),(275,112),(297,127),(319,142),(271,54),(287,35),(250,63),(132,264),(109,364),(129,375),(224,368),(251,359),(350,340),(381,267)]:
 r=random.randrange(6,12);circle(x+2,y+3,r,'#b9ab89')
 for k in range(18):
  circle(x+random.uniform(-.45,.45)*r,y+random.uniform(-.45,.45)*r,r*.57,random.choice(['#a4a272','#bab887','#c6c392']))
def dash(p):
 for (x,y),(a,b) in zip(p,p[1:]):
  l=math.hypot(a-x,b-y)
  pt=lambda t:(x+(a-x)*t/l,y+(b-y)*t/l)
  for t in range(0,int(l),8):line([pt(t),pt(min(t+5,l))],red,2)
dash([(191,383),(217,362),(217,259),(349,259)])
spots=[]
def box(x,y,w,h,lines,n=None,lib=False):
 spots.append([x,y,w,h])
 for off,c in [(3,'#bba18e'),(0,red if lib else '#fff7ed')]:
  d.rounded_rectangle(xy((x-w/2,y-h/2+off,x+w/2,y+h/2+off)),24,c,'#a58273',3)
 if n:
  dash([(x,259),(x,y+h/2+3)])
  circle(x,y-22,10,red);label(x,y-22,str(n),13,'white')
 for j,t in enumerate(lines.split('|')):
  label(x,y+(11 if n else 0)+16*(j-lines.count('|')/2),t,11 if t=='Rekomendasi' else 14,'white' if lib else ink)
box(221,200,59,74,'Ruang|A',1);box(284,205,59,74,'Ruang|B',2);box(349,210,63,74,'Ruang|Sayap',3)
box(161,337,101,47,'Cinderamata|Art Shop')
box(344,300,68,58,'Kopi|Selasar')
box(265,311,84,70,'Pustaka|Selasar|Rekomendasi',lib=True)
box(153,58,118,40,'Bale Tonggoh');box(82,134,74,48,'Rumah|Bambu')
box(131,213,108,34,'Amphitheater');box(75,295,99,46,'Pendopo|Bale Handap')
poly([(181,378),(201,378),(191,394)],red,red);circle(191,376,11,red);circle(191,376,4,'white')
label(191,405,'Pintu masuk',14,red)
im.save('Denah_SSAS.png')
open('titik.js','w').write('const titik='+json.dumps(spots))
