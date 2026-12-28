"""Build the V0.9.1 look reference in an isolated background Blender process."""
from pathlib import Path
import bpy, math, json
from mathutils import Quaternion
if not bpy.app.background:
    raise RuntimeError('Run in background only. See art/README.md')
base=Path(__file__).resolve().parent
dst=base/'LMW-Reference-v0.9.1.blend'
if dst.exists() and '--replace-board' not in __import__('sys').argv:
    raise RuntimeError('Reference board already exists. Rename your edited copy first or pass -- --replace-board.')
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.name='Sahabat | V0.9.1'
s.frame_start=1
s.frame_end=10
s.render.resolution_x=1500
s.render.resolution_y=1000
s.render.resolution_percentage=100
s.render.fps=24
s.view_settings.view_transform='Standard'
s.render.film_transparent=True
s['GUIDE']='Frames 1–10 | Num 0 camera | Overlays and Extras ON | reference images are viewport only'
def new(name):
    c=bpy.data.collections.new(name)
    s.collection.children.link(c)
    return c
pics=new('01 • Reference / viewport only')
cams=new('02 • Cameras / frames 1-10')
colors=json.loads((base.parent/'production/palette.json').read_text())['colors']
for key,label,h,r,m in colors:
    def linear(v):
        u=v/255
        return u/12.92 if u<=0.04045 else ((u+.055)/1.055)**2.4
    rgb=[linear(int(h[i:i+2],16)) for i in [1,3,5]]+[1]
    a=bpy.data.materials.new('LMW • '+label)
    a.use_fake_user=True
    a.diffuse_color=rgb
    a.use_nodes=True
    bs=a.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=rgb
    bs.inputs['Metallic'].default_value=m
    bs.inputs['Roughness'].default_value=r
    a['sRGB']=h
    a['token']=key
    a.asset_mark()
for i,path in enumerate(sorted((base.parent/'plates').glob('0*.*'))):
    im=bpy.data.images.load(str(path))
    x=(i%5)*12
    z=-(i//5)*8
    ref=bpy.data.objects.new(path.stem,None)
    pics.objects.link(ref)
    ref.empty_display_type='IMAGE'
    ref.data=im
    ref.empty_display_size=10
    ref.rotation_euler=(math.pi/2,0,0)
    ref.location=(x,0,z)
    ref.empty_image_depth='BACK'
    ref.hide_render=True
    cam=bpy.data.cameras.new('View '+path.stem)
    cam.type='ORTHO'
    cam.ortho_scale=10.18
    cam.passepartout_alpha=1
    obj=bpy.data.objects.new(cam.name,cam)
    cams.objects.link(obj)
    obj.location=(x,-10,z)
    obj.rotation_euler=(math.pi/2,0,0)
    s.timeline_markers.new(path.stem,frame=i+1).camera=obj
    if i==0:s.camera=obj
    im.filepath='//../plates/'+path.name
s.frame_set(1)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active
            sp.region_3d.view_perspective='CAMERA'
            sp.region_3d.view_camera_zoom=13
            sp.overlay.show_extras=True
            sp.overlay.show_floor=False
            sp.overlay.show_cursor=False
            sp.overlay.show_ortho_grid=False
            sp.overlay.show_axis_x=sp.overlay.show_axis_y=sp.overlay.show_axis_z=False
            sp.shading.type='SOLID'
            sp.shading.light='STUDIO'
            sp.show_region_ui=False
bpy.data.texts.new('README').write('Select frame 1–10, press Num 0 for camera if necessary. Viewport reference only. Keep ../plates/ with this file. Materials LMW available in the material dropdown. For real assets use copies of models/ in a separate scene. No rig or export from this reference scene.')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(dst),relative_remap=False)
