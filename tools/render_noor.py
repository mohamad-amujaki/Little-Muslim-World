"""Still renders from actual exported Noor GLBs, not concept art."""
import bpy,os,sys,math
from mathutils import Vector as V
from pathlib import Path
root=Path.cwd();art=Path(os.environ.get('LMW_ART_DIR',str(root/'art/noor')));art.mkdir(parents=True,exist_ok=True)
modelroot=Path(os.environ.get('LMW_MODEL_ROOT',str(root/'public/models')))
modes=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['hero']
for mode in modes:
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.render.fps=24
    bpy.ops.import_scene.gltf(filepath=str(modelroot/('noor-eco.glb' if 'eco' in mode else 'noor-detail.glb')))
    rig=next(o for o in sc.objects if o.type=='ARMATURE');face=next(o for o in sc.objects if o.type=='MESH' and o.data.shape_keys)
    clip='Cheer' if 'cheer' in mode else 'Wave' if 'wave' in mode else 'Idle'
    for tr in rig.animation_data.nla_tracks:tr.mute=True
    rig.animation_data.action=next(a for a in bpy.data.actions if a.name.startswith(clip));sc.frame_set(25 if clip=='Cheer' else 14 if clip=='Wave' else 1)
    expr={'reaction-happy':'Laugh','reaction-curious':'BrowLift','laugh':'Laugh','blink':'Blink','surprise':'Surprise','look':'LookLeft','curious':'BrowLift'}.get(mode,'Smile')
    if expr in face.data.shape_keys.key_blocks:face.data.shape_keys.key_blocks[expr].value=1
    sc.render.engine='CYCLES';sc.cycles.samples=8 if 'test' in mode else 48 if mode=='hero' else 22;sc.cycles.use_denoising=False;sc.cycles.max_bounces=5
    sc.render.resolution_x=1000 if mode=='hero' else 640;sc.render.resolution_y=sc.render.resolution_x
    sc.world=bpy.data.worlds.new('Warm studio');sc.world.use_nodes=True;sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.45,.43,.39,1)
    sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
    def point(o,t):o.rotation_euler=(V(t)-o.location).to_track_quat('-Z','Y').to_euler()
    def light(n,pos,e,size,c):
        l=bpy.data.lights.new(n,'AREA');l.energy=e;l.shape='DISK';l.size=size;l.color=c;o=bpy.data.objects.new(n,l);sc.collection.objects.link(o);o.location=pos;point(o,(0,0,.37))
    light('Key',(-2,-3,3),220,2.4,(1,.91,.77));light('Fill',(2,-2,1.8),100,2.5,(.84,.93,1));light('Rim',(0,2,3),250,1.7,(1,.85,.59))
    bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.01));m=bpy.data.materials.new('Ground');m.diffuse_color=(.60,.47,.35,1);bpy.context.object.data.materials.append(m)
    cam=bpy.data.objects.new('Camera',bpy.data.cameras.new('Camera'));sc.collection.objects.link(cam);sc.camera=cam
    a=math.radians(90 if mode=='side' else 180 if mode=='back' else 22 if mode in ('hero','portrait','test-three') else 0)
    target=V((0,0,.44 if clip=='Cheer' else .35));cam.location=target+V((3*math.sin(a),-3*math.cos(a),.10));point(cam,target);cam.data.type='ORTHO';cam.data.ortho_scale=1.07
    sc.render.image_settings.file_format='WEBP' if mode=='portrait' or mode.startswith('reaction-') else 'PNG'
    if mode=='portrait' or mode.startswith('reaction-'):sc.render.image_settings.quality=89
    sc.render.filepath=str(root/'public/portraits/noor.webp' if mode=='portrait' else root/'public/portraits'/('noor-'+mode+'.webp') if mode.startswith('reaction-') else art/(mode+'.png'))
    bpy.ops.render.render(write_still=True)
