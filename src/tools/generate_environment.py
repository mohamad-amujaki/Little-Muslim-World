"""Original LMW village, deterministic Blender source and two vertex-coloured GLBs."""
import bpy, math, json, sys, random, bmesh
from pathlib import Path
from mathutils import Vector
from math import sin, cos, pi
root=Path.cwd(); layout=json.loads((root/'src/village-layout.json').read_text())
out=root; render='--render' in sys.argv
P={'grass':'#8dbb88','edge':'#76a779','earth':'#b58e6a','soil':'#d4b190','path':'#f5dfad','tile':'#e7c28e','cream':'#fff0cf','ivory':'#fffae9','gold':'#deb25a','teal':'#4d938b','deep':'#366a68','mint':'#b9d8ab','pink':'#d98b80','red':'#a75e59','purple':'#9a91c8','blue':'#a5c9dc','wood':'#996b4c','leaf':'#6eae78','leaf2':'#b2cf7a','leaf3':'#92bf93','water':'#78c9df','dark':'#6c777c','sand':'#dfc39b','white':'#fffef6','orange':'#efb66a','flower':'#f1c1cf'}
def linear(v):return v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4
def color(k):
 h=P.get(k,k).lstrip('#');return tuple(linear(int(h[i:i+2],16)/255) for i in (0,2,4))+(1,)
class Batch:
 def __init__(self,name):self.name=name;self.v=[];self.f=[];self.c=[]
 def add(self,vs,fs,col):
  n=len(self.v);self.v.extend((x,-z,y) for x,y,z in vs);self.f.extend(tuple(n+i for i in f) for f in fs);self.c.extend([color(col)]*len(vs))
 def box(self,x,y,z,sx,sy,sz,col):
  self.add([(x+dx*sx/2,y+dy*sy/2,z+dz*sz/2) for dx,dy,dz in [(-1,-1,-1),(1,-1,-1),(1,-1,1),(-1,-1,1),(-1,1,-1),(1,1,-1),(1,1,1),(-1,1,1)]],[(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],col)
 def lathe(self,x,z,rings,col,n=None,rx=1,rz=1):
  n=n or seg;vs=[(x+r*rx*cos(i*2*pi/n),y,z+r*rz*sin(i*2*pi/n)) for y,r in rings for i in range(n)]
  fs=[tuple(range(n-1,-1,-1)),tuple((len(rings)-1)*n+i for i in range(n))]
  fs +=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(rings)-1) for i in range(n)]
  self.add(vs,fs,col)
 def ball(self,x,y,z,sx,sy,sz,col):
  n=seg; rows=max(5,seg//2); rings=[(y+sy*cos(pi*(rows-i)/rows),max(.0002,sin(pi*(rows-i)/rows))) for i in range(rows+1)]
  self.lathe(x,z,rings,col,n,sx,sz)
 def tube(self,a,b,r,col,n=8):
  va=Vector(a);vb=Vector(b);d=(vb-va).normalized();h=d.cross(Vector((0,1,0)))
  if h.length<.01:h=d.cross(Vector((1,0,0)))
  h.normalize();q=d.cross(h);vs=[tuple(p+r*(cos(i*2*pi/n)*h+sin(i*2*pi/n)*q)) for p in (va,vb) for i in range(n)]
  self.add(vs,[tuple(range(n)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],col)
 def roof(self,x,y,z,w,d,h,col):
  self.add([(x+dx*w/2,y+dy*h,z+dz*d/2) for dz in (-1,1) for dx,dy in [(-1,0),(1,0),(0,1)]],[(0,1,2),(3,5,4),(0,3,4,1),(0,2,5,3),(1,4,5,2)],col)
 def arch(self,x,y,z,w,h,d,col):
  # flat-sided arch face, centered x, base y; front faces +Z
  r=w/2; spring=h-r;pts=[(-r,0),(r,0),(r,spring)]+[(r*cos(pi*i/(seg//2)),spring+r*sin(pi*i/(seg//2))) for i in range(1,seg//2+1)]
  n=len(pts);self.add([(x+px,y+py,z+dz*d/2) for dz in (-1,1) for px,py in pts],[tuple(range(n)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],col)
 def build(self,material):
  mesh=bpy.data.meshes.new(self.name);mesh.from_pydata(self.v,[],self.f);mesh.update()
  bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(mesh);bm.free()
  attr=mesh.color_attributes.new(name='Palette',type='FLOAT_COLOR',domain='POINT')
  for i,c in enumerate(self.c):attr.data[i].color=c
  mesh.materials.append(material);o=bpy.data.objects.new(self.name,mesh);bpy.context.collection.objects.link(o);return o
def rounded(b,x,y,z,wx,wz,height,col):
 # bevelled octagon, slight sloped skirt
 pts=[(-wx+.37,-wz),(wx-.37,-wz),(wx,-wz+.37),(wx,wz-.37),(wx-.37,wz),(-wx+.37,wz),(-wx,wz-.37),(-wx,-wz+.37)]
 rings=[(y-height, .94),(y-height+.15,.985),(y-.12,1),(y, .983)]
 b.add([(x+px*k,yy,z+pz*k) for yy,k in rings for px,pz in pts],[tuple(range(8)),tuple(24+i for i in range(8))]+[(j*8+i,j*8+(i+1)%8,(j+1)*8+(i+1)%8,(j+1)*8+i) for j in range(3) for i in range(8)],col)
def tree(b,x,z,h=.95):
 b.lathe(x,z,[(0,.10),(.65*h,.065),(.8*h,.045)],'wood',8)
 for dx,dy,dz,s,c in [(0,.91,0,.47,'leaf'),(-.25,.74,.04,.3,'leaf2'),(.23,.79,-.03,.32,'leaf3')]:
  b.ball(x+dx*h,dy*h,z+dz*h,s*h,s*h*1.14,s*h,c)
def light(b,x,z):
 b.lathe(x,z,[(0,.15),(.08,.15),(.12,.08),(.92,.05)],'wood',8)
 b.box(x,1.05,z,.23,.26,.23,'gold');b.box(x,1.05,z+.12,.14,.19,.025,'cream');b.roof(x,1.19,z,.33,.33,.15,'teal')
def house(b,x,z,wall,roof,sign,detail):
 b.box(x,.08,z,2.9,.16,2.28,'sand');b.box(x,.91,z,2.72,1.64,2.02,wall);b.roof(x,1.72,z,3.02,2.32,.82,roof)
 b.box(x,1.69,z,2.99,.12,2.31,'cream');b.arch(x,.13,z+1.04,.68,1.12,.065,'wood');b.arch(x,.18,z+1.086,.50,.99,.06,'deep')
 for dx in (-.91,.91):
  b.arch(x+dx,.84,z+1.05,.52,.65,.05,'cream');b.arch(x+dx,.90,z+1.085,.37,.50,.045,'blue')
  b.box(x+dx,1.1,z+1.12,.032,.41,.03,'cream');b.box(x+dx,.83,z+1.13,.57,.075,.11,'gold')
 b.box(x,1.49,z+1.10,.67,.22,.10,'wood');b.box(x,1.49,z+1.17,.42,.10,.03,sign)
 if detail:
  for dz in (-.66,.67):b.box(x+1.37,.95,z+dz,.035,.54,.44,'cream');b.box(x+1.40,.95,z+dz,.035,.42,.32,'blue')
def make(detail):
 global seg
 seg=20 if detail else 10
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 mat=bpy.data.materials.new('LMW clay palette');mat.use_nodes=True;nodes=mat.node_tree.nodes;v=nodes.new('ShaderNodeVertexColor');v.layer_name='Palette';bs=nodes.get('Principled BSDF');mat.node_tree.links.new(v.outputs['Color'],bs.inputs['Base Color']);bs.inputs['Roughness'].default_value=.88
 terrain=Batch('Island and sandstone paths')
 rounded(terrain,0,-.24,0,8.12,6.42,.95,'earth');rounded(terrain,0,-.08,0,8.13,6.43,.32,'soil');rounded(terrain,0,.015,0,8.12,6.42,.22,'grass')
 # broad safe paths, circular courtyard and walkable grass
 terrain.box(0,.035,0,1.96,.04,11.8,'path');terrain.box(0,.036,-1.75,12.4,.04,1.3,'path');terrain.box(0,.037,1.65,12.4,.04,1.3,'path')
 terrain.lathe(0,0,[(.033,2.22),(.058,2.22)],'path',40 if detail else 20)
 for x in (-5,5):terrain.box(x,.033,0,1.12,.04,7.55,'path')
 if detail:
  for gx in range(-11,12):
   for z in (-1.75,1.65):
    terrain.box(gx*.53,.059,z,.015,.009,1.24,'tile')
  for z in [-5.6+i*.55 for i in range(21)]:terrain.box(0,.059,z,1.87,.009,.015,'tile')
 terrain.build(mat)
 for obj in layout['obstacles']:
  id=obj['id'];x=obj['x'];z=obj['z'];b=Batch(id.title())
  if id in ('kitchen','dash','cottage'):
   colors={'kitchen':('cream','pink','orange'),'dash':('ivory','purple','gold'),'cottage':('mint','teal','cream')}[id];house(b,x,z,*colors,detail)
   if id=='kitchen':
    # narrow awning fits collider and simple produce counter
    for i in range(6):b.box(x-.75+i*.3,1.45,z+1.10,.29,.09,.21,'pink' if i%2==0 else 'cream')
   if id=='dash':b.box(x,1.55,z+1.15,.26,.26,.06,'gold')
  elif id=='mosque':
   b.box(x,.095,z,4.08,.19,2.63,'sand');b.box(x,.92,z,2.77,1.65,2.20,'ivory')
   b.box(x,1.75,z,2.92,.17,2.32,'teal');b.lathe(x,z,[(1.83,.80),(2.02,.88)]+[(2.02+.88*sin(i*pi/2/8),.88*cos(i*pi/2/8)+.001) for i in range(1,9)],'teal')
   b.lathe(x,z,[(2.9,.04),(3.15,.034)],'gold',8);b.ball(x,3.17,z,.115,.115,.115,'gold')
   b.arch(x,.15,z+1.12,1.02,1.32,.105,'gold');b.arch(x,.19,z+1.18,.78,1.16,.05,'deep')
   for dx in (-.92,.92):b.arch(x+dx,.84,z+1.12,.40,.68,.07,'teal');b.arch(x+dx,.9,z+1.17,.26,.52,.04,'blue')
   for dx in (-1.76,1.76):
    b.lathe(x+dx,z,[(.14,.30),(.36,.28),(.47,.22),(2.37,.22),(2.46,.31),(2.57,.31),(2.66,.21),(2.92,.21),(3.18,.02)],'ivory')
    b.lathe(x+dx,z,[(2.92,.25),(3.02,.24),(3.28,.001)],'teal');b.ball(x+dx,3.33,z,.075,.075,.075,'gold')
  elif id=='garden':
   b.box(x,.10,z,2.82,.20,2.38,'sand');b.box(x,.23,z,2.62,.12,2.15,'earth')
   for dx in (-1.4,1.4):
    for dz in (-1.15,0,1.15):b.box(x+dx,.32,z+dz,.12,.64,.12,'wood')
    for y in (.26,.47):b.box(x+dx,y,z,.075,.07,2.31,'wood')
   for dz in (-1.15,1.15):
    for dx in (-.70,0,.7):b.box(x+dx,.32,z+dz,.12,.64,.12,'wood')
    for y in (.26,.47):b.box(x,y,z+dz,2.81,.07,.075,'wood')
   for i in range(4 if detail else 3):
    for j in range(3):
     xx=x-1+i*(.66 if detail else 1);zz=z-.73+j*.73
     b.lathe(xx,zz,[(.27,.055),(.52,.03)],'deep',6);b.ball(xx,.43,zz,.22,.17,.18,'leaf')
     b.ball(xx,.59,zz,.10,.095,.10,['orange','flower','ivory'][(i+j)%3])
  else:
   b.lathe(x,z,[(.04,1.07),(.12,1.07),(.28,.98),(.38,.98),(.38,.84),(.23,.84)],'sand',32 if detail else 16)
   b.lathe(x,z,[(.235,.84),(.25,.84)],'water',32 if detail else 16);b.lathe(x,z,[(.22,.24),(.33,.28),(.46,.13),(.85,.10),(.93,.30),(.99,.31),(1.03,.20)],'cream')
   b.ball(x,1.09,z,.09,.16,.09,'water')
  b.build(mat)
 deco=Batch('Edge greenery and welcoming lanterns')
 # decorative greenery outside movement limit or flush, non-blocking
 for x in (-7.89,7.89):
  for z in (-4.9,-.1,4.85):tree(deco,x,z,.83 if detail else .65)
 for x in (-6.8,-3.2,3.2,6.8):tree(deco,x,-6.19,.86)
 for x in (-7.86,7.86):
  for z in (-2.1,2.15):light(deco,x,z)
 for x in (-2.8,2.8):light(deco,x,-6.12)
 random.seed(28)
 for _ in range(32 if detail else 10):
  x=random.choice([-1,1])*random.uniform(7.63,7.98);z=random.uniform(-5.8,5.8);deco.ball(x,.11,z,.13,.14,.14,random.choice(['leaf2','flower','orange']))
 deco.build(mat)
 # save uncluttered source model and export before adding preview-only stage
 bpy.ops.object.select_all(action='SELECT')
 bpy.ops.export_scene.gltf(filepath=str(out/'public/models'/('village-detail.glb' if detail else 'village-eco.glb')),export_format='GLB',export_yup=True,export_animations=False,export_texcoords=False,export_normals=True,export_vertex_color='MATERIAL')
 if detail:bpy.ops.wm.save_as_mainfile(filepath=str(out/'models/village.blend'))
 if detail and render:
  scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=64;scene.cycles.use_denoising=False
  scene.world.color=(.35,.35,.35);scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
  bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-1.34));plane=bpy.context.object;m=bpy.data.materials.new('Backdrop');m.diffuse_color=(.58,.71,.68,1);plane.data.materials.append(m)
  def aim(o,target):o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
  bpy.ops.object.camera_add(location=(10,-17,18));cam=bpy.context.object;aim(cam,(0,0,.1));cam.data.type='ORTHO';cam.data.ortho_scale=23;scene.camera=cam
  for loc,power,size in [((-7,-9,15),2800,9),((8,7,10),2000,8),((0,3,18),1500,12)]:
   bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;aim(o,(0,0,0))
  scene.render.resolution_x=1152;scene.render.resolution_y=864;scene.render.resolution_percentage=100;scene.render.filepath=str(out.parent.parent/'Little-Muslim-World-v0.4-Village-Preview.png');bpy.ops.render.render(write_still=True)
make(False);make(True)
