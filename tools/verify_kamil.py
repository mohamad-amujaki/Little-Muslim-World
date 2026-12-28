"""Verify the editable source separately from glTF playback."""
import bpy
rig=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE')
noor=rig.name.startswith("Noor")
assert len(rig.data.bones)==(7 if noor else 37)
assert {t.name for t in rig.animation_data.nla_tracks}==({'Idle','Walk','Wave','Hop','Cheer'} if noor else {'Idle','Walk','Wave','Run','Hop','Cheer','Share','Read'})
assert all(t.mute for t in rig.animation_data.nla_tracks)
assert set(bpy.data.shape_keys[0].key_blocks.keys())=={'Basis','Smile','Blink','Surprise','Laugh','LookLeft','LookRight','BrowLift'}
for mesh in bpy.data.meshes:
    assert not mesh.validate(),mesh.name
print('PASS Blender master',rig.name,len(rig.data.bones),'joints, 7 morphs')
