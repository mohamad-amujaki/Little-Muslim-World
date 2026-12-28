"""V0.9.7 original batched cozy diorama. Blender world coordinates convert (x,y,z) to (x,-z,y).
All building geometry is constrained to canonical V0.4 footprints; walkable ground <= .06."""
import bpy,math,json,random,struct
from pathlib import Path
from mathutils import Vector
from math import sin,cos,pi,sqrt
root=Path.cwd();lod_detail=True;layout=json.loads((root/'src/village-layout.json').read_text())
def lin(v):return v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4
def rgb(h):return tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
def mix(a,b,t):return tuple(x+(y-x)*t for x,y in zip(rgb(a) if isinstance(a,str) else a,rgb(b) if isinstance(b,str) else b))
def color(c):return (*(lin(v) for v in (rgb(c) if isinstance(c,str) else c)),1)
class Mesh:
 def __init__(self,name):self.name=name;self.v=[];self.f=[];self.c=[];self.s=[]
 def add(self,vs,fs,c,smooth=False):
  n=len(self.v);self.v.extend((x,-z,y) for x,y,z in vs);self.f.extend(tuple(n+i for i in f) for f in fs)
  self.c.extend([color(c(v,i) if callable(c) else c) for i,v in enumerate(vs)]);self.s.extend([smooth]*len(fs))
 def box(self,x,y,z,w,h,d,c,b=.028,rot=0):
  r=min(b,w*.23,h*.28,d*.23);u=w/2;v=d/2
  def pts(a,b,k):
   return [(-a+k,-b),(a-k,-b),(a,-b+k),(a,b-k),(a-k,b),(-a+k,b),(-a,b-k),(-a,-b+k)]
  rows=[(-h/2,u-r,v-r),(-h/2+r,u,v),(h/2-r,u,v),(h/2,u-r,v-r)] if lod_detail and h>.035 else [(-h/2,u,v),(h/2,u-r*.55,v-r*.55)]
  vs=[(x+xx*cos(rot)-yy*sin(rot),y+xx*sin(rot)+yy*cos(rot),z+zz) for yy,a,bb in rows for xx,zz in pts(a,bb,min(r,a*.4,bb*.4))]
  fs=[tuple(reversed(range(8))),tuple(range((len(rows)-1)*8,len(rows)*8))]+[(j*8+i,j*8+(i+1)%8,(j+1)*8+(i+1)%8,(j+1)*8+i) for j in range(len(rows)-1) for i in range(8)]
  # Ring order in XZ, rising Y, outward faces need reversed winding.
  self.add(vs,[tuple(reversed(f)) for f in fs],c,False)
 def flatbox(self,x,y,z,w,h,d,c):
  vs=[(x+a*w/2,y+b*h/2,z+q*d/2) for a,b,q in [(-1,-1,-1),(1,-1,-1),(1,-1,1),(-1,-1,1),(-1,1,-1),(1,1,-1),(1,1,1),(-1,1,1)]]
  self.add(vs,[(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],c)
 def lathe(self,x,z,rings,c,n=16,rx=1,rz=1,rib=0,smooth=True):
  vs=[(x+r*rx*cos(i*2*pi/n)*(1+rib*cos(12*i*2*pi/n)),y,z+r*rz*sin(i*2*pi/n)*(1+rib*cos(12*i*2*pi/n))) for y,r in rings for i in range(n)]
  fs=[tuple(range(n)),tuple(reversed(range((len(rings)-1)*n,len(rings)*n)))]+[(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n) for j in range(len(rings)-1) for i in range(n)]
  self.add(vs,fs,c,smooth)
 def ell(self,x,y,z,rx,ry,rz,c,n=10,m=6,rough=0):
  vs=[];fs=[]
  for j in range(1,m):
   t=-pi/2+pi*j/m
   for i in range(n):
    a=2*pi*i/n;f=1+rough*sin(3*a+2*t)*cos(5*t)
    vs.append((x+rx*cos(t)*cos(a)*f,y+ry*sin(t),z+rz*cos(t)*sin(a)*f))
  for j in range(m-2):
   for i in range(n):fs.append((j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n))
  p=len(vs);vs.extend([(x,y-ry,z),(x,y+ry,z)])
  for i in range(n):fs.extend([(p,i,(i+1)%n),(p+1,(m-2)*n+(i+1)%n,(m-2)*n+i)])
  self.add(vs,fs,c,True)
 def tube(self,a,b,r,c,n=7,r2=None):
  va=Vector(a);vb=Vector(b);d=(vb-va).normalized();h=d.cross(Vector((0,1,0)))
  if h.length<.001:h=d.cross(Vector((1,0,0)))
  h.normalize();q=d.cross(h);vs=[tuple(p+rr*(cos(i*2*pi/n)*h+sin(i*2*pi/n)*q)) for p,rr in [(va,r),(vb,r if r2==None else r2)] for i in range(n)]
  fs=[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
  self.add(vs,fs,c,True)
 def arch(self,x,y,z,w,h,d,c,pointed=False,n=10):
  r=w/2;spring=h-(r*(1.35 if pointed else 1));pts=[(-r,0),(r,0),(r,spring)]+[(r*cos(pi*i/n),spring+(h-spring)*sin(pi*i/n)**(.76 if pointed else 1)) for i in range(1,n+1)]
  self.extrude(x,y,z,pts,d,c)
 def extrude(self,x,y,z,pts,d,c):
  n=len(pts);vs=[(x+xx,y+yy,z+zz*d/2) for zz in (-1,1) for xx,yy in pts]
  self.add(vs,[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],c)
 def roof(self,x,y,z,w,d,h,c):
  self.add([(x+dx*w/2,y+dy*h,z+dz*d/2) for dz in (-1,1) for dx,dy in [(-1,0),(1,0),(0,1)]],[(0,2,1),(3,4,5),(0,1,4,3),(0,3,5,2),(1,2,5,4)],c)
 def build(self,mat):
  m=bpy.data.meshes.new(self.name);m.from_pydata(self.v,[],self.f);m.update()
  # Keep the authored face winding. Recalculate consistently for connected shells.
  import bmesh
  bm=bmesh.new();bm.from_mesh(m);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(m);bm.free()
  vc=m.color_attributes.new(name='Palette',type='BYTE_COLOR',domain='POINT')
  for i,c in enumerate(self.c):vc.data[i].color=c
  for i,p in enumerate(m.polygons):p.use_smooth=self.s[i]
  m.materials.append(mat);o=bpy.data.objects.new(self.name,m);bpy.context.collection.objects.link(o);return o
def material(name,rough=.76,emission=False):
 m=bpy.data.materials.new(name);m.use_nodes=True;bs=m.node_tree.nodes.get('Principled BSDF');n=m.node_tree.nodes.new('ShaderNodeVertexColor');n.layer_name='Palette';m.node_tree.links.new(n.outputs['Color'],bs.inputs['Base Color']);bs.inputs['Roughness'].default_value=rough
 if emission:bs.inputs['Emission Color'].default_value=(1,.48,.10,1);bs.inputs['Emission Strength'].default_value=.10
 return m
stone='E5C6A0';cream='F6E2BC';wood='A06B43';darkwood='744B32';gold='D69E45';teal='247A70';grass='86B36D'
def island(b,detail):
 n=64 if detail else 32
 # Superellipse: generous rounded corners while keeping the route rectangle covered.
 outline=[]
 for i in range(n):
  a=i*2*pi/n;cs=cos(a);sn=sin(a);outline.append((8.24*math.copysign(abs(cs)**.24,cs),6.55*math.copysign(abs(sn)**.24,sn)))
 rings=[(-1.26,.91),(-1.07,.965),(-.67,1.015),(-.32,1.01),(-.16,1.006),(-.02,1),(.016,.99)]
 vs=[(x*f,y+(.038*sin(i*1.8+j) if j<5 else 0),z*f) for j,(y,f) in enumerate(rings) for i,(x,z) in enumerate(outline)]
 def strata(p,i):
  j=i//n
  return mix(['996D4D','A47B57','BB935F','D0A36B','83A359','76A658','89BC72'][j],['B88D65','BD9268','CEAA78','DEBB8D','94B668','9EC77F','A3C984'][j],.5+.38*sin(i*1.8))
 fs=[tuple(range(n)),tuple(reversed(range((len(rings)-1)*n,len(rings)*n)))]+[(j*n+i,(j+1)*n+i,(j+1)*n+(i+1)%n,j*n+(i+1)%n) for j in range(len(rings)-1) for i in range(n)]
 b.add(vs,fs,strata,True)
 b.flatbox(0,.024,0,2.13,.022,12.0,'DDBB8A')
 for z in (-1.75,1.65):b.flatbox(0,.0255,z,12.65,.022,1.56,'DDBB8A')
 b.lathe(0,0,[(.025,2.30),(.038,2.30)],'DDBB8A',36 if detail else 18)
 for x in (-5,5):b.flatbox(x,.0278,0,1.20,.022,7.7,'DDBB8A')
 # Offset individual stone pavers never higher than the character foot plane.
 if detail:
  for iz in range(-12,13):
   z=iz*.47
   for ix in range(-13,14):
    x=ix*.47+(.235 if iz%2 else 0)
    road=(abs(x)<.94 and abs(z)<5.95) or (abs(x)<6.1 and (abs(z+1.75)<.63 or abs(z-1.65)<.63)) or (x*x+z*z<2.08**2) or (abs(abs(x)-5)<.47 and abs(z)<3.6)
    if road:b.box(x,.0415,z,.445,.024,.439,mix('D8AF7A','F6DEB1',.15+random.random()*.85),.045)
def window(b,g,x,y,z,w,h,pointed=False):
 b.arch(x,y,z,w,h,.062,'B2875B',pointed);b.arch(x,y+.042,z+.042,w-.07,h-.095,.043,cream,pointed)
 g.arch(x,y+.075,z+.073,w-.14,h-.17,.023,'FFCD74',pointed)
 b.flatbox(x,y+h*.44,z+.092,.027,h*.64,.028,darkwood);b.flatbox(x,y+h*.45,z+.094,w-.13,.027,.027,wood)
 b.box(x,y-.014,z+.06,w+.10,.07,.16,'C79B67',.02)
def pot(b,x,z,y=.10,h=.29,c='C48B52'):
 b.lathe(x,z,[(y,.10*h/.29),(y+.045,.13*h/.29),(y+h*.82,.17*h/.29),(y+h,.16*h/.29)],c,10)
 b.lathe(x,z,[(y+h-.024,.17*h/.29),(y+h+.014,.17*h/.29)],'D5A063',10)
def plant(b,x,z,y=.30,s=.20,c='83AF55'):
 b.ell(x,y+.11*s/.20,z,s*.85,s*.65,s*.78,c,7,4,.04)
 for i in range(3):
  a=i*2*pi/3;b.ell(x+cos(a)*s*.43,y+s*.57,z+sin(a)*s*.43,s*.48,s*.40,s*.48,mix(c,'C3D87E',.35),6,3)
def flower(b,x,z,y=.25,r=.073,c='F19AA7',detail=True):
 # A clustered stylized flower with a readable golden centre.
 for i in range(5):
  a=i*2*pi/5;b.ell(x+r*.53*cos(a),y,z+r*.53*sin(a),r*.52,r*.31,r*.52,c,6,3)
 b.ell(x,y+.026,z,r*.32,r*.24,r*.32,'F5CC63',6,3)
def flowerpot(b,x,z,y=.07,detail=True,c='F6B1BF'):
 pot(b,x,z,y,.27);plant(b,x,z,y+.24,.19)
 for i in range(3 if detail else 1):
  a=i*2*pi/3;flower(b,x+.10*cos(a),z+.10*sin(a),y+.42,.066,c,detail)
def lantern(b,g,x,y,z,scale=1):
 s=scale;b.lathe(x,z,[(y-.16*s,.10*s),(y-.12*s,.14*s)],darkwood,8)
 g.box(x,y,z,.20*s,.26*s,.20*s,'FFCA65',.025*s)
 for dx in (-.105,.105):
  for dz in (-.105,.105):b.flatbox(x+dx*s,y,z+dz*s,.025*s,.29*s,.025*s,darkwood)
 b.lathe(x,z,[(y+.13*s,.158*s),(y+.19*s,.145*s),(y+.24*s,.05*s),(y+.28*s,.035*s)],darkwood,8)
def crescent(b,x,y,z,r=.21):
 pts=[]
 for i in range(23):
  a=pi*.26+pi*1.48*i/22;pts.append((r*cos(a),r*sin(a)))
 for i in range(22,-1,-1):
  u=i/22;a=pi*.26+pi*1.48*u;rr=r-.095*sin(pi*u)**.6;pts.append((rr*cos(a),rr*sin(a)))
 b.extrude(x,y,z,pts,.055,'F4C76A')
def dome(b,x,z,base,r,h,detail):
 n=48 if detail else 24;rows=14 if detail else 7
 b.lathe(x,z,[(base-.055,r*1.02),(base+.035,r*1.02)],gold,n)
 # Onion dome with sculpted shallow ribs and rounded finial.
 rings=[(base+h*j/rows,r*(sin(pi*(.22+.78*j/rows))**.78)*1.22+.001) for j in range(rows+1)]
 b.lathe(x,z,rings,lambda p,i:mix('155D58','3D9B88',.35+.25*cos(i*2*pi/n*12)+.18*(p[1]-base)/h),n,rib=.032)
 b.lathe(x,z,[(base+h-.03,.060),(base+h+.05,.078),(base+h+.14,.028)],gold,12)
 b.ell(x,base+h+.16,z,.07,.07,.07,'E5B653',10,5)
def mosque(b,g,x,z,detail):
 b.box(x,.10,z,4.08,.20,2.55,'CDA879',.053)
 b.box(x,.92,z,2.74,1.54,2.13,cream,.075)
 b.box(x,1.65,z,2.92,.16,2.25,'D6B07C',.035)
 b.box(x,1.78,z,2.92,.10,2.25,teal,.028)
 # Main entrance: recessed wooden panel and engraved arch layers.
 b.box(x,.96,z+1.09,1.28,1.58,.185,'E3C49B',.035)
 b.arch(x,.20,z+1.205,1.03,1.35,.07,'AD8051',True)
 b.arch(x,.25,z+1.248,.84,1.20,.043,'785338',True)
 b.arch(x,.29,z+1.272,.70,1.07,.025,'AC7548',True)
 b.flatbox(x,.76,z+1.29,.018,.88,.019,'68452F')
 for dx in (-.14,.14):b.ell(x+dx,.70,z+1.29,.029,.031,.019,'E4B75A',8,4)
 b.box(x,.09,z+1.19,1.13,.10,.23,stone,.02)
 for dx in (-.87,.87):
  window(b,g,x+dx,.78,z+1.065,.42,.68,True);flowerpot(b,x+dx,z+1.12,.16,detail,'FFF0BE')
 dome(b,x,z,1.91,.94,1.10,detail);crescent(b,x,3.30,z,.18)
 for dx in (-1.74,1.74):
  a=x+dx;b.lathe(a,z,[(.20,.32),(.34,.32),(.45,.25),(2.18,.25),(2.27,.33),(2.40,.33),(2.47,.24),(2.83,.24)],cream,20 if detail else 10)
  b.lathe(a,z,[(2.22,.335),(2.29,.335)],'D4A874',16)
  b.arch(a,1.57,z+.243,.22,.39,.030,'B88D60',True,8);g.arch(a,1.61,z+.266,.145,.30,.012,'FFD47C',True,8)
  dome(b,a,z,2.84,.245,.43,detail)
  b.lathe(a,z,[(.36,.27),(.43,.27)],'C9A575',12)
def cottage(b,g,x,z,detail,kind):
 wall,roofcol,edge={'kitchen':('FFE0B3','C86B4D','A34E3B'),'dash':('EFDBB8','9E79B4','76558A'),'cottage':('F1E0B7','699D82','447565')}[kind]
 # Body set back so porch and market produce remain in collision footprint.
 zc=z-.23;w=2.66;d=1.82
 b.box(x,.115,z,2.95,.23,2.39,'C8A77B',.045)
 b.box(x,.84,zc,w,1.34,d,wall,.06)
 b.roof(x,1.48,zc,2.98,2.02,.78,edge)
 # Raised roof tiles individually formed with chamfered edges.
 if detail:
  for side in (-1,1):
   for i in range(5):
    xx=side*(.15+i*.29);yy=2.29-abs(xx)*.51
    for j in range(5):
     zz=zc-.82+j*.41;col=mix(roofcol,edge,.12+.3*random.random())
     b.box(x+xx,yy,zz,.36,.12,.41,col,.040,rot=-side*.47)
 else:
  for side in (-1,1):
   b.box(x+side*.74,1.94,zc,1.69,.13,2.04,roofcol,.045,rot=-side*.47)
 b.tube((x,2.30,zc-1.04),(x,2.30,zc+1.04),.087,roofcol,10)
 for side in (-1,1):
  b.tube((x,2.30,zc+1.035),(x+side*1.47,1.55,zc+1.035),.061,wood,8)
 front=zc+.91
 b.box(x,1.48,front+.015,2.75,.10,.10,wood,.016)
 for dx in (-1.25,1.25):b.box(x+dx,.85,front+.02,.085,1.25,.095,wood,.016)
 if detail:
  for i in range(6):
   b.box(x-1.1+i*.44,.27,front+.017,.40,.24,.08,mix('AD9271','DFC6A0',random.random()),.026)
 b.arch(x,.25,front+.064,.69,1.12,.06,'CAA272')
 b.arch(x,.29,front+.102,.54,1.02,.045,'966B42')
 for dx in (-.14,0,.14):b.flatbox(x+dx,.75,front+.132,.012,.81,.014,'805735')
 b.ell(x+.15,.76,front+.15,.034,.035,.027,gold,8,4)
 for dx in (-.88,.88):window(b,g,x+dx,.79,front+.035,.49,.65)
 # Gable window and wooden shutters
 window(b,g,x,1.65,zc+1.03,.44,.47)
 if kind=='kitchen':
  # Striped awning, narrow market counter with baskets of dates/fruit and pottery.
  for i in range(9):b.box(x-1.16+i*.29,1.55,front+.24,.285,.075,.48,'F0D3A2' if i%2 else 'C66E4F',.024)
  for i in range(9):b.box(x-1.16+i*.29,1.46,front+.45,.285,.145,.060,'F0D3A2' if i%2 else 'C66E4F',.019)
  b.box(x,.52,front+.27,2.30,.10,.41,wood,.025)
  for dx in (-.93,.93):b.box(x+dx,.33,front+.27,.08,.36,.09,darkwood,.012)
  for j,dx in enumerate((-.75,0,.75)):
   b.lathe(x+dx,front+.24,[(.57,.14),(.63,.21),(.69,.22)],'B7884D',12,rz=.65)
   for i in range(5 if detail else 3):
    b.ell(x+dx+(i%3-1)*.105,.72+.03*(i//3),front+.24+(i//3-.3)*.11,.065,.066,.06,['C35B45','885435','F0C351'][j],8,4)
  b.box(x-1.02,2.0,zc-.60,.34,.60,.33,'C1A17F',.04)
  b.box(x-1.02,2.30,zc-.60,.43,.12,.42,'E0C9AA',.035)
 elif kind=='dash':
  for dx in (-.96,.95):
   b.box(x+dx,.36,front+.34,.46,.30,.40,'B9864B',.04)
   b.box(x+dx,.53,front+.34,.48,.13,.42,'D4A65A',.04)
   b.box(x+dx,.45,front+.55,.075,.16,.025,'E7BF69',.012)
  lantern(b,g,x,1.42,front+.13,.65)
 else:
  for dx in (-.93,.94):flowerpot(b,x+dx,front+.28,.23,detail,'F7DB93')
  lantern(b,g,x+.39,1.33,front+.15,.62)
def garden(b,x,z,detail):
 b.box(x,.075,z,2.90,.15,2.42,'C6A877',.045);b.box(x,.17,z,2.74,.095,2.28,'94AF68',.035)
 # Low fence and shaded pergola, with an actual bench.
 for dx in (-1.39,1.39):
  for dz in (-1.13,0,1.13):b.box(x+dx,.32,z+dz,.11,.58,.11,wood,.018)
  for y in (.26,.43):b.box(x+dx,y,z,.07,.075,2.23,'B98856',.012)
 for dz in (-1.13,1.13):
  for dx in (-.72,0,.72):b.box(x+dx,.32,z+dz,.11,.58,.11,wood,.018)
  for y in (.26,.43):b.box(x,y,z+dz,2.76,.075,.07,'B98856',.012)
 for dx in (-.91,.91):
  for dz in (-.64,.42):b.box(x+dx,.99,z+dz,.12,1.67,.12,wood,.02)
 for dz in (-.79,.54):b.box(x,1.82,z+dz,2.06,.12,.12,'C49764',.02)
 for i in range(6 if detail else 4):
  xx=x-.94+1.88*i/(5 if detail else 3);b.box(xx,1.90,z-.12,.11,.10,1.62,'B28755',.018)
  for j in range(2):
   b.ell(xx,1.98,z-.48+j*.83,.30,.18,.29,'78A653',8,4)
   if detail:flower(b,xx,z-.34+j*.70,2.13,.082,'C4A0DA')
 b.box(x,.45,z-.35,1.58,.10,.45,'C18B50',.025)
 b.box(x,.74,z-.55,1.58,.46,.10,'BD8C56',.026)
 for dx in (-.65,.65):b.box(x+dx,.30,z-.35,.12,.37,.40,wood,.018)
 for i in range(6 if detail else 3):
  xx=x-1.10+i*(2.2/(5 if detail else 2))
  plant(b,xx,z+.81,.19,.22,'709F53');flower(b,xx,z+.81,.39,.073,['F09AAB','FCE8A7','ECD9F2'][i%3])
def fountain(b,x,z,detail):
 n=40 if detail else 20
 b.lathe(x,z,[(.035,1.08),(.105,1.09),(.16,1.04),(.35,1.04),(.42,1.10),(.49,1.10),(.50,.90),(.39,.89),(.21,.89)],'E5C79F',n)
 b.lathe(x,z,[(.245,.88),(.262,.88)],'4EABB1',n)
 b.lathe(x,z,[(.26,.31),(.37,.32),(.48,.19),(.61,.14),(.78,.15),(.88,.29),(.95,.42),(1.01,.42),(1.015,.33)],'D9B88D',n)
 b.lathe(x,z,[(.99,.31),(1.020,.31)],'56B9BE',n)
 b.lathe(x,z,[(1.0,.085),(1.12,.075),(1.20,.046)],cream,12)
 # Inlaid alternating teal panels and gold rivets on the basin.
 for i in range(12 if detail else 8):
  a=i*2*pi/(12 if detail else 8);b.ell(x+1.035*cos(a),.27,z+1.035*sin(a),.071,.105,.071,'448E83',8,4)
def tree(trunk,fol,x,z,h,detail,seed):
 trunk.lathe(x,z,[(0,.14),(.16,.16),(.68*h,.086),(1.03*h,.06)],'956D47',9)
 for i in range(3):
  a=i*2*pi/3+seed;trunk.tube((x,.78*h,z),(x+.38*cos(a),1.25*h,z+.36*sin(a)),.057,'A47950',7,.035)
 for i,(dx,yy,dz,s) in enumerate([(0,1.65,0,.52),(-.35,1.43,.02,.39),(.36,1.48,.03,.40),(.03,1.44,-.34,.38),(.05,1.48,.35,.37),(-.29,1.80,.07,.32),(.27,1.82,-.11,.32)]):
  if not detail and i>3:continue
  shade=['528E54','74A45A','8CB864','78A766'][i%4]
  fol.ell(x+dx*h,yy*h,z+dz*h,s*h,s*h*.84,s*h,lambda p,k:mix(shade,'B0CE7D',.30+.27*sin(k*2.2)+.22*(p[1]-yy*h)/max(.1,s*h)),10 if detail else 7,5 if detail else 4,.08)
def compact_colors(file):
 data=file.read_bytes();jlen=struct.unpack_from('<I',data,12)[0];doc=json.loads(data[20:20+jlen]);blob=data[28+jlen:];packed=bytearray();views={}
 for mesh in doc['meshes']:
  for prim in mesh['primitives']:
   a=doc['accessors'][prim['attributes']['COLOR_0']]
   if a['componentType']!=5126:continue
   assert a['type'] in ('VEC3','VEC4') and not a.get('byteOffset',0)
   # Use VEC4 because byte vertex attributes need 4-byte alignment.
   views[a['bufferView']]=int(a['type'][-1]);a.update(componentType=5121,normalized=True,type='VEC4')
 for i,v in enumerate(doc['bufferViews']):
  offset=v.get('byteOffset',0);buf=blob[offset:offset+v['byteLength']]
  if i in views:
   assert not v.get('byteStride');n=views[i];q=bytearray()
   for vec in struct.iter_unpack('<'+str(n)+'f',buf):q.extend(round(max(0,min(1,x))*255) for x in vec);q.extend([255] if n==3 else [])
   buf=q
  v.update(byteOffset=len(packed),byteLength=len(buf));packed.extend(buf);packed.extend(bytes(-len(packed)%4))
 doc['buffers'][0]['byteLength']=len(packed);js=json.dumps(doc,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
 file.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(js)+len(packed),len(js),b'JSON')+js+struct.pack('<II',len(packed),0x004E4942)+packed)
def main(detail):
 global lod_detail
 lod_detail=detail;random.seed(97);bpy.ops.wm.read_factory_settings(use_empty=True)
 mat=material('Warm clay and stone');leafmat=material('Canopy clay',.87);glowmat=material('Amber glazing',.38,True)
 g=Mesh('Glow');fol=Mesh('Canopies')
 b=Mesh('Island');island(b,detail);b.build(mat)
 for o in layout['obstacles']:
  name=o['id'];x,z=o['x'],o['z'];b=Mesh(name.title())
  if name=='mosque':mosque(b,g,x,z,detail)
  elif name=='garden':garden(b,x,z,detail)
  elif name=='fountain':fountain(b,x,z,detail)
  else:cottage(b,g,x,z,detail,name)
  b.build(mat)
 e=Mesh('Landscape')
 for x,z,h in [(-7.90,-4.9,1.16),(-7.91,-.05,1.08),(-7.89,4.85,1.16),(7.90,-4.7,1.14),(7.92,.05,1.10),(7.90,4.8,1.16),(-6.8,-6.23,.94),(-3.34,-6.23,1.07),(3.34,-6.23,1.07),(6.8,-6.23,.94),(-7.04,6.25,.84),(7.04,6.25,.84)]:
  tree(e,fol,x,z,h,detail,x+z)
 for x,z in [(-7.84,-2.15),(-7.84,2.14),(7.84,-2.15),(7.84,2.14),(-2.65,-6.15),(2.65,-6.15),(-2.25,6.16),(2.25,6.16)]:
  e.lathe(x,z,[(0,.12),(.08,.12),(.14,.065),(.90,.046)],darkwood,8);lantern(e,g,x,1.02,z,.90)
 for i in range(38 if detail else 18):
  side=-1 if i%2==0 else 1
  x=side*(7.77+random.random()*.20);z=random.uniform(-5.85,5.85)
  plant(e,x,z,.01,.16,'87AA57')
  if detail:flower(e,x,z,.18,.066,['FFB3C3','F5D56C','F6E7B7'][i%3])
 for i in range(12 if detail else 6):
  x=-6.45+i*(12.9/(11 if detail else 5));z=6.20
  plant(e,x,z,.01,.17,'7CA356')
  if detail:flower(e,x,z,.19,.06,['F6DA9A','F8ABB8'][i%2])
 e.build(mat);fol.build(leafmat);g.build(glowmat)
 bpy.ops.object.select_all(action='SELECT')
 bpy.context.preferences.filepaths.save_version=0
 if detail:bpy.ops.wm.save_as_mainfile(filepath=str(root/'models/village.blend'))
 path=root/'public/models'/('village-detail.glb' if detail else 'village-eco.glb')
 bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_yup=True,export_animations=False,export_texcoords=False,export_normals=True,export_vertex_color='MATERIAL')
 compact_colors(path)
 print('VILLAGE',path,path.stat().st_size,sum(len(p.vertices)-2 for m in bpy.data.meshes for p in m.polygons),flush=True)
if __name__=='__main__':
 main(False);main(True)
