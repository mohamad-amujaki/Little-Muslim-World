"""Verify the editable source separately from glTF playback."""
import bpy
rig=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE')
assert len(rig.data.bones)==37
assert {t.name for t in rig.animation_data.nla_tracks}=={'Idle','Walk','Wave'}
assert all(t.mute for t in rig.animation_data.nla_tracks)
assert set(bpy.data.shape_keys[0].key_blocks.keys())=={'Basis','Smile','Blink','Surprise','Laugh','LookLeft','LookRight','BrowLift'}
for mesh in bpy.data.meshes:
    assert not mesh.validate(),mesh.name
print('PASS Blender master, 37 joints and 7 facial shapes')
