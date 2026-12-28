"""Render game GLBs after loading into Blender. Usage in art/kamil/README.md."""
from pathlib import Path
from mathutils import Vector
import bpy,math,sys,os
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['hero']
root=Path.cwd()
actor=os.environ.get("LMW_RENDER_ACTOR","zayd")
assert actor in ("zayd","maryam")
art=Path(os.environ.get("LMW_ART_DIR",str(root/"art"/("kamil" if actor=="zayd" else "maryam"))))
modelroot=Path(os.environ.get("LMW_MODEL_ROOT",str(root/"public/models")))
art.mkdir(parents=True,exist_ok=True)
for mode in args:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene;sc.render.fps=24
    bpy.ops.import_scene.gltf(filepath=str(modelroot/(actor+('-eco.glb' if 'eco' in mode else '-detail.glb'))))
    rig=next(o for o in sc.objects if o.type=='ARMATURE')
    face=next(o for o in sc.objects if o.type=='MESH' and o.data.shape_keys)
    clip=next((x.title() for x in ('run','hop','cheer','share','read') if mode.startswith(x)),None) or ('Wave' if any(x in mode for x in ('hero','wave','palm','portrait')) else 'Walk' if 'walk' in mode else 'Idle')
    for track in rig.animation_data.nla_tracks:track.mute=True
    rig.animation_data.action=next(a for a in bpy.data.actions if a.name.startswith(clip))
    frame=next((int(c) for c in mode.split('-') if c.isdigit()),31 if clip=='Wave' else 10 if clip=='Run' else 19 if clip=='Hop' else 25 if clip=='Cheer' else 31 if clip=='Share' else 37 if clip=='Read' else 1)
    sc.frame_set(frame)
    expr='Blink' if 'blink' in mode else 'Surprise' if 'wow' in mode else 'Smile'
    for label,key in [('laugh','Laugh'),('left','LookLeft'),('right','LookRight'),('brow','BrowLift')]:
        if label in mode:expr=key
    face.data.shape_keys.key_blocks[expr].value=0 if 'neutral' in mode else 1
    sc.render.engine='CYCLES';sc.cycles.samples=6 if 'test' in mode else 46 if 'hero' in mode else 19
    sc.cycles.max_bounces=4;sc.cycles.use_denoising=False
    sc.render.resolution_x=640;sc.render.resolution_y=800
    sc.world=bpy.data.worlds.new('Studio');sc.world.use_nodes=True;sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.45,.41,.4,1)
    sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
    def point(o,target):o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
    def light(n,pos,e,size,c):
        l=bpy.data.lights.new(n,'AREA');l.energy=e;l.shape='DISK';l.size=size;l.color=c
        o=bpy.data.objects.new(n,l);sc.collection.objects.link(o);o.location=pos;point(o,(0,0,1.05))
    light('Key',(-2.7,-3.6,4.4),380,3.1,(1,.855,.72))
    light('Fill',(2.5,-3,2.05),145,3.6,(.81,.91,1))
    light('Rim',(1.2,1.7,2.9),410,2,(1.,.83,.54))
    bpy.ops.mesh.primitive_plane_add(size=500,location=(0,0,-.004))
    m=bpy.data.materials.new('Ground');m.diffuse_color=(.70,.62,.49,1);bpy.context.object.data.materials.append(m)
    cam=bpy.data.objects.new('Studio Camera',bpy.data.cameras.new('Camera'));sc.collection.objects.link(cam);sc.camera=cam
    angle=math.radians(90 if 'side' in mode else 180 if 'back' in mode else 29 if 'three' in mode else 10 if clip=='Wave' else 0)
    target=Vector((-.064 if clip=='Wave' else 0,0,.851));scale=2.10 if clip=='Hop' else 1.925
    if 'face' in mode:target=Vector((0,0,1.430));scale=.565;sc.render.resolution_y=640
    if 'bust' in mode:
        target=Vector((-.064,-.02,1.255));scale=1.07;sc.render.resolution_x=1080;sc.render.resolution_y=1080
        sc.cycles.samples=72
    if 'palm' in mode:
        target=rig.matrix_world@rig.pose.bones['Hand.R'].tail;scale=.33;sc.render.resolution_y=640
    if 'hero' in mode:sc.render.resolution_x=1040;sc.render.resolution_y=1300
    if 'face' in mode:sc.cycles.samples=25
    if 'test' in mode:sc.cycles.samples=6
    cam.location=target+Vector((6*math.sin(angle),-6*math.cos(angle),.34 if scale>1 else .025))
    point(cam,target);cam.data.type='ORTHO';cam.data.ortho_scale=scale
    # Let the studio backdrop fill portrait close-ups.
    if 'face' in mode or 'bust' in mode:
        bpy.ops.mesh.primitive_plane_add(size=20,location=(-2*math.sin(angle),2*math.cos(angle),1),rotation=(math.pi/2,0,angle))
        bpy.context.object.data.materials.append(m)
    sc.render.resolution_percentage=100;sc.render.image_settings.file_format='PNG'
    if 'portrait' in mode:sc.render.image_settings.file_format='WEBP';sc.render.image_settings.quality=92
    sc.render.filepath=str(root/'public/portraits'/(actor+'.webp') if 'portrait' in mode else art/(mode+'.png'))
    bpy.ops.render.render(write_still=True)
