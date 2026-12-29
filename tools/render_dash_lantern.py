"""Review render of the exact in-game GLB (studio lights, not gameplay screenshot)."""
import bpy,sys,os
from mathutils import Vector
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bpy.ops.import_scene.gltf(filepath=os.path.join(root,'public','models','dash-lantern.glb'))
# From Blender import, GLB Y-up has been converted back to Z-up.
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.535))
floor=bpy.context.object;m=bpy.data.materials.new('Warm display surface');m.diffuse_color=(.60,.71,.58,1);floor.data.materials.append(m)
def aim(obj,target):obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
def light(name,pos,power,size,color):
 bpy.ops.object.light_add(type='AREA',location=pos);o=bpy.context.object;o.name=name;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.data.color=color;aim(o,(0,0,0))
light('Warm key',(3,-4,5),420,4,(1,.85,.69));light('Soft fill',(-3,-2,2),180,3,(.68,.87,1));light('Rim',(2,3,3),320,2.6,(1,.78,.45))
bpy.ops.object.camera_add(location=(2.25,-3.5,1.72));cam=bpy.context.object;aim(cam,(0,0,.03));cam.data.type='ORTHO';cam.data.ortho_scale=1.73;bpy.context.scene.camera=cam
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=48;s.cycles.use_denoising=False;s.render.resolution_x=640;s.render.resolution_y=640;s.render.resolution_percentage=100;s.world.color=(.28,.28,.28)
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
s.render.filepath=args[0] if args else os.path.join(root,'preview','Dash-Lantern-v0.10.2.png');s.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True)
