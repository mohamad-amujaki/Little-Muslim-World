"""Maryam v0.9.5, original model using the shared child rig and facial pipeline."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import kamil as k
import bpy
from math import cos,sin,pi
from mathutils import Vector as V
k.character='maryam'
k.skin='D18B5D';k.rosy='E18769'
# Slightly rounder cheeks and a gentler chin retain Mary's distinct silhouette.
k.profile=[(z,x*(1.035 if 1.35<z<1.485 else 1),d,back) for z,x,d,back in k.profile]

def hijab():
    B=k.B;eco=k.eco
    n=32 if eco else 48
    angles=[2*pi*i/n for i in range(n)]
    # The oval opening lies against the face. Rings extend over the crown
    # and around the rear skull. Lower edge folds bend into the neck wrap.
    def opening(a):
        z=1.448+.140*cos(a)
        width=k.sample(k.profile,z)[0]
        x=min(width*.965,.138*abs(sin(a)))* (1 if sin(a)>=0 else -1)
        return V((x,-k.depth(x,z)-.005,z))
    ts=[0,.05,.13,.24,.38,.53,.68,.81,.92,1] if eco else [0,.025,.055,.095,.15,.22,.31,.41,.51,.61,.71,.81,.89,.95,1]
    def shell(a,t):
        p=opening(a);c=cos(a);s=sin(a)
        # Interpolate around an oval hood whose largest section is near ears.
        radius=k.sample([(0,1),(.12,1.15),(.34,1.10),(.50,1.00),(.70,.83),(.83,.63),(.93,.33),(1,.009)],t)[0]
        bump=sin(pi*t)**.6
        x=(p.x+.051*s*bump)*radius
        z=1.467+(p.z-1.467+.075*c*bump)*radius
        y=k.mix(p.y,.222,sin(t*pi/2))+.019*sin(pi*t)
        ridge=.0065*sin(27*t+3*a)*sin(pi*t)*(.5+.5*abs(s))
        return V((x+ridge*s,y,z+ridge*c))
    rows=[[shell(a,t) for a in angles] for t in ts]
    def hoodcolor(p,i,j):
        a=angles[i];t=ts[j]
        shade=.51+.16*cos(3*a+11*t)+.11*sin(31*t+3*a)
        return k.tint('70467D','C391BA',shade)
    B.grid(rows,hoodcolor,'Head',True,False)
    B.faces.append(tuple(range(len(B.vertices)-n,len(B.vertices))))
    # Rolled opening seam with a dark underfold and soft outside ridge.
    pts=[opening(a) for a in angles]+[opening(angles[0])]
    B.sweep(pts,.0050,'805184','Head',n=6 if eco else 8,guide=k.Y,flat=.82)
    pts=[shell(a,.065) for a in angles]+[shell(angles[0],.065)]
    B.sweep(pts,.0037,'BB89B3','Head',n=5 if eco else 7,guide=k.Y,flat=.72)
    # Shoulder wrap. Side edge stays high; the front and rear drapes are
    # asymmetrical, sculpted in layers rather than dangling in front of hands.
    rings=[(0,.205,.173),(.045,.211,.180),(.09,.210,.184),(.15,.200,.174),(.21,.191,.159),(.27,.199,.173),(.33,.207,.177),(.39,.198,.167),(.45,.177,.147),(.50,.180,.151),(.57,.180,.153),(.64,.162,.137),(.72,.139,.117),(.80,.122,.101),(.90,.098,.089),(1,.076,.078)]
    if eco:rings=rings[::2]+([] if rings[-1]==rings[::2][-1] else [rings[-1]])
    else:
        rings=[tuple(v) for v in k.path(rings,2)]
    def wrap(a,t,x,y):
        side=abs(sin(a));edge=1.135-(.185 if sin(a)>0 else .143)*side**1.65+.035*cos(a+.28)
        z=k.mix(edge,1.367,t)
        z+=(.018*sin(2*a+.85+t*3)+.025*cos(a+.22))*sin(pi*t)
        fold=1+.045*sin(t*25+2*a)+.025*cos(5*a+4*t)
        return V((x*cos(a)*fold,y*sin(a)*fold,z))
    def weights(p,i,j):
        a=angles[i];t=rings[j][0]
        lift=k.limit((1-t)*abs(cos(a))**4*.36)
        neck=k.limit((t-.53)*1.9)
        head=k.limit((t-.88)*5)
        side='L' if cos(a)>0 else 'R'
        return {'Chest':(1-head)*(1-neck)*(1-lift),'UpperArm.'+side:(1-head)*(1-neck)*lift,'Neck':(1-head)*neck,'Head':head}
    B.grid([[wrap(a,t,x,y) for a in angles] for t,x,y in rings],lambda p,i,j:k.tint('724980','BF90BE',.48+.18*sin(rings[j][0]*24+angles[i]*2)+.12*cos(angles[i]*4)),weights,True,False)
    # Bottom folded lip with the same weight distribution.
    liprows=[[wrap(a,t,x,y) for a in angles] for t,x,y in [(0,.205,.173),(.018,.195,.164),(.036,.198,.166)]]
    def lipweight(p,i,j):return weights(p,i,0)
    B.grid(liprows,lambda p,i,j:k.tint('815388','B986B5',.20+j*.3),lipweight,True)

for eco in [False,True]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    k.eco=eco;k.Ns=20 if eco else 28;k.Nl=12 if eco else 16
    k.B=k.Surface('Body');k.F=k.Surface('Face')
    rig=k.armature();k.portrait();k.clothes();hijab()
    # Same shortened neck coordinate convention and morph-safe translation as Kamil.
    for surf in (k.B,k.F):
        for i,p in enumerate(surf.vertices):
            w=surf.w[i];dz=.025*w.get('Head',0)+.025*w.get('Neck',0)*k.limit((p.z-1.255)/.105)
            if not dz:continue
            for pts in surf.keys.values():pts[i]=pts[i]-V((0,0,dz))
            surf.vertices[i]=p-V((0,0,dz))
    body=k.B.make(rig);face=k.F.make(rig)
    sc=bpy.context.scene;sc.render.fps=24;sc.frame_start=1;sc.frame_end=73
    k.animate(rig);bpy.context.preferences.filepaths.save_version=0
    bpy.context.view_layer.objects.active=rig
    for o in (rig,body,face):o.select_set(True)
    if not eco:bpy.ops.wm.save_as_mainfile(filepath=str(k.root/'models/maryam.blend'))
    for tr in rig.animation_data.nla_tracks:tr.mute=False
    out=k.root/'public/models'/('maryam-'+('eco' if eco else 'detail')+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',use_selection=True,export_yup=True,export_animations=True,export_animation_mode='NLA_TRACKS',export_frame_range=False,export_force_sampling=True,export_skins=True,export_morph=True,export_try_sparse_sk=True,export_morph_normal=False,export_morph_tangent=False,export_materials='EXPORT',export_vertex_color='MATERIAL',export_texcoords=False,export_normals=True)
    k.pack_weights(out)
    print(out,out.stat().st_size,sum(len(p.vertices)-2 for o in (body,face) for p in o.data.polygons))
