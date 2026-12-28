import bpy
from pathlib import Path
s=bpy.context.scene
assert len(s.timeline_markers)==10
assert len([m for m in bpy.data.materials if m.name.startswith('LMW')])==16
for i in range(1,11):
 s.frame_set(i)
 print(i,s.camera.name)
 assert s.camera.name.startswith('View %02d-'%(i-1))
ims=[o.data for o in s.objects if o.type=='EMPTY']
assert len(ims)==10
for im in ims:
 print(im.filepath,im.size[:])
 assert im.filepath.startswith('//../plates/') and Path(bpy.path.abspath(im.filepath)).exists() and im.size[0]>=1400
print('PASS Blender board')
