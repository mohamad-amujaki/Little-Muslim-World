"""Original Little Muslim World collectible, handcrafted geometry (no external textures)."""
import bpy, math, os
from mathutils import Vector
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
def material(name,color,metal=0,rough=.45,emission=0):
 m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
 bs=m.node_tree.nodes.get('Principled BSDF'); bs.inputs['Base Color'].default_value=(*color,1)
 bs.inputs['Metallic'].default_value=metal; bs.inputs['Roughness'].default_value=rough
 if emission:
  bs.inputs['Emission Color'].default_value=(*color,1); bs.inputs['Emission Strength'].default_value=emission
 return m
brass=material('Honey brushed brass',(.68,.36,.09),.55,.34)
trim=material('Warm ivory inlay',(.95,.73,.32),.25,.39)
teal=material('Deep turquoise enamel',(.065,.38,.31),.17,.35)
glow=material('Amber luminous panels',(1,.61,.15),.03,.48,.65)
dark=material('Bronze edge',(.31,.16,.06),.35,.46)
def finish(name,mat,bevel=.012):
 o=bpy.context.object; o.name=name; o.data.materials.append(mat)
 if bevel:
  mod=o.modifiers.new('Soft hand-finished edge','BEVEL'); mod.width=bevel; mod.segments=2
  mod=o.modifiers.new('Weighted corner normals','WEIGHTED_NORMAL')
 return o
def cone(name,z,r1,r2,depth,mat,vertices=8):
 bpy.ops.mesh.primitive_cone_add(vertices=vertices,radius1=r1,radius2=r2,depth=depth,location=(0,0,z))
 return finish(name,mat)
def cube(name,x,y,z,sx,sy,sz,mat,angle=0):
 bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z),rotation=(0,0,angle))
 o=bpy.context.object; o.dimensions=(sx,sy,sz);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 return finish(name,mat,.008)
cone('Foot',-.48,.34,.34,.09,dark)
cone('Flared plinth',-.405,.34,.39,.065,brass)
cone('Turquoise base band',-.34,.365,.365,.075,teal)
cone('Gold bottom rim',-.285,.39,.39,.04,trim)
cone('Glowing octagonal body',-.015,.295,.295,.50,glow)
cone('Upper rim',.255,.39,.39,.05,trim)
cone('Enamel shoulder',.31,.37,.29,.065,teal)
cone('Crowned roof',.38,.32,.13,.11,brass)
cone('Finial base',.45,.14,.095,.035,trim)
for i in range(8):
 a=math.tau*i/8
 cube('Tapered corner frame',.312*math.cos(a),.312*math.sin(a),-.015,.045,.052,.53,brass,a)
 # Openwork diamond-shaped enamel panel, offset from each flat facet.
 b=a+math.pi/8
 for z in [-.155,.145]:
  o=cube('Facet jewel',.282*math.cos(b),.282*math.sin(b),z,.063,.035,.063,teal,b)
  # tilt in the facet's plane for a small diamond
  o.rotation_euler.rotate_axis('X',math.pi/4)
bpy.ops.mesh.primitive_torus_add(major_segments=24,minor_segments=8,location=(0,0,.55),major_radius=.085,minor_radius=.023,rotation=(math.pi/2,0,0))
finish('Carry loop',brass,0)
# Join objects per material to keep mesh draw calls bounded (no individual prop requests).
# Applying modifiers before export preserves the bevels and angular form.
for o in list(bpy.context.scene.objects):
 if o.type=='MESH':
  bpy.context.view_layer.objects.active=o
  for m in list(o.modifiers):
   bpy.ops.object.modifier_apply(modifier=m.name)
bpy.ops.object.select_all(action='DESELECT')
for mat in (brass,trim,teal,glow,dark):
 osel=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.data.materials and o.data.materials[0]==mat]
 if osel:
  for o in osel:o.select_set(True)
  bpy.context.view_layer.objects.active=osel[0];bpy.ops.object.join();bpy.context.object.name='Lantern '+mat.name;bpy.context.object.select_set(False)
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out=os.path.join(root,'public','models','dash-lantern.glb')
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_yup=True,export_materials='EXPORT',export_animations=False)
print('Created original collectible:',out)
