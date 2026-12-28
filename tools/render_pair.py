"""Render a consistency study using both actual Detail GLBs at original scale."""
import bpy
from pathlib import Path
from mathutils import Vector as V
root=Path.cwd()
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;sc.render.fps=24
for actor,x,move in [('zayd',-.49,'Idle'),('maryam',.49,'Wave')]:
    old=set(sc.objects)
    bpy.ops.import_scene.gltf(filepath=str(root/'public/models'/(actor+'-detail.glb')))
    new=set(sc.objects)-old
    rig=next(o for o in new if o.type=='ARMATURE')
    face=next(o for o in new if o.type=='MESH' and o.data.shape_keys)
    tracks=rig.animation_data.nla_tracks
    selected=next(t.strips[0].action for t in tracks if t.name.startswith(move))
    for tr in tracks:tr.mute=True
    rig.animation_data.action=selected
    face.data.shape_keys.key_blocks['Smile'].value=1
    for o in new:
        if o.parent not in new:o.location.x+=x
sc.frame_set(31)
sc.render.engine='CYCLES';sc.cycles.samples=44;sc.cycles.max_bounces=4;sc.cycles.use_denoising=False
sc.render.resolution_x=1200;sc.render.resolution_y=960;sc.render.resolution_percentage=100
sc.world=bpy.data.worlds.new('Studio');sc.world.use_nodes=True;sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.45,.41,.4,1)
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
def point(o,target):o.rotation_euler=(V(target)-o.location).to_track_quat('-Z','Y').to_euler()
def light(n,pos,e,size,c):
    l=bpy.data.lights.new(n,'AREA');l.energy=e;l.shape='DISK';l.size=size;l.color=c
    o=bpy.data.objects.new(n,l);sc.collection.objects.link(o);o.location=pos;point(o,(0,0,1.05))
light('Key',(-2.7,-3.6,4.4),390,3.1,(1,.855,.72))
light('Fill',(2.5,-3,2.05),145,3.6,(.81,.91,1))
light('Rim',(1.2,1.7,2.9),410,2,(1.,.83,.54))
bpy.ops.mesh.primitive_plane_add(size=500,location=(0,0,-.004))
m=bpy.data.materials.new('Ground');m.diffuse_color=(.70,.62,.49,1);bpy.context.object.data.materials.append(m)
cam=bpy.data.objects.new('Studio Camera',bpy.data.cameras.new('Camera'));sc.collection.objects.link(cam);sc.camera=cam
cam.location=(.12,-6,1.14);point(cam,(0,0,.86));cam.data.type='ORTHO';cam.data.ortho_scale=2.52
sc.render.image_settings.file_format='PNG';sc.render.filepath=str(root/'art/maryam/friends.png')
bpy.ops.render.render(write_still=True)
