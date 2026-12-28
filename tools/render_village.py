"""Visual review from actual GLB. Separate offline lighting, no generated concept imagery."""
import bpy,sys,math,os
from pathlib import Path
from mathutils import Vector as V
root=Path.cwd();art=Path(os.environ.get('LMW_ART_DIR',str(root/'art/village')));art.mkdir(parents=True,exist_ok=True)
modelroot=Path(os.environ.get('LMW_MODEL_ROOT',str(root/'public/models')))
modes=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['day','night']
for mode in modes:
 bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
 bpy.ops.import_scene.gltf(filepath=str(modelroot/('village-eco.glb' if 'eco' in mode else 'village-detail.glb')))
 night='night' in mode;golden='golden' in mode
 for o in sc.objects:
  if o.type=='MESH' and o.name.startswith('Glow'):
   bs=o.data.materials[0].node_tree.nodes.get('Principled BSDF')
   if bs:bs.inputs['Emission Color'].default_value=(1,.49,.11,1);bs.inputs['Emission Strength'].default_value=1.50 if night else .20 if golden else .08
 sc.render.engine='CYCLES';sc.cycles.samples=12 if 'test' in mode else 32 if mode in ('day','night') else 24;sc.cycles.use_denoising=False;sc.cycles.max_bounces=5
 sc.render.resolution_x=1440 if mode in ('day','night','golden') else 1100;sc.render.resolution_y=1000 if mode in ('day','night','golden') else 850
 if 'test' in mode:sc.render.resolution_x=840;sc.render.resolution_y=630
 sc.world=bpy.data.worlds.new('Sky');sc.world.use_nodes=True;sc.world.node_tree.nodes['Background'].inputs[0].default_value=(*((.12,.18,.39) if night else (.44,.34,.25) if golden else (.46,.56,.48)),1);sc.world.node_tree.nodes['Background'].inputs[1].default_value=.35 if night else .55
 sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
 def point(o,t):o.rotation_euler=(V(t)-o.location).to_track_quat('-Z','Y').to_euler()
 def area(n,p,e,size,c,target=(0,0,0)):
  l=bpy.data.lights.new(n,'AREA');l.energy=e;l.shape='DISK';l.size=size;l.color=c;o=bpy.data.objects.new(n,l);sc.collection.objects.link(o);o.location=p;point(o,target)
 area('Key',(-6,-8,12),2100 if night else 3500,7,(.62,.73,1) if night else (1,.74,.43) if golden else (1,.91,.75))
 area('Fill',(8,-5,8),1300 if night else 2100,9,(.45,.58,1) if night else (.78,.90,1))
 area('Rim',(0,8,12),1700 if night else 2800,8,(.50,.59,1) if night else (1,.82,.60))
 if night:
  for x,z in [(-5,-3.6),(5,-3.6),(5,3.5),(0,-4.45)]:
   l=bpy.data.lights.new('Window halo','POINT');l.energy=22;l.color=(1,.51,.19);l.shadow_soft_size=.55;o=bpy.data.objects.new('Window halo',l);sc.collection.objects.link(o);o.location=(x,-(z+1.50),1.20)
 bpy.ops.mesh.primitive_plane_add(size=500,location=(0,0,-1.36));m=bpy.data.materials.new('Backdrop');m.diffuse_color=(*((.115,.145,.29) if night else (.67,.52,.42) if golden else (.51,.70,.61)),1);bpy.context.object.data.materials.append(m)
 cam=bpy.data.objects.new('Camera',bpy.data.cameras.new('Camera'));sc.collection.objects.link(cam);sc.camera=cam;cam.data.type='ORTHO';cam.data.clip_end=500
 target=V((0,0,.23));offset=V((7,-20,15.5));scale=21.6
 if 'mosque' in mode:target=V((0,4.45,1.65));offset=V((3,-8,3.7));scale=5.1
 if 'market' in mode:target=V((-5,3.6,1.1));offset=V((-3,-8,3.6));scale=4.4
 if 'garden' in mode:target=V((-5,-3.5,.85));offset=V((3,-8,5.2));scale=4.1
 if 'fountain' in mode:target=V((0,0,.56));offset=V((3,-8,5.5));scale=3.7
 cam.location=target+offset;point(cam,target);cam.data.ortho_scale=scale
 sc.render.resolution_percentage=100;sc.render.image_settings.file_format='WEBP' if mode=='fallback' else 'PNG'
 if mode=='fallback':sc.render.image_settings.quality=91
 sc.render.filepath=str(root/'public/village-fallback.webp' if mode=='fallback' else art/(mode+'.png'))
 bpy.ops.render.render(write_still=True)
