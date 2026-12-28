"""Little Muslim World v0.3 — original reproducible Blender asset generator.
Run: blender -b -t 6 --python tools/generate_assets.py -- --out . [--render]
No external meshes, textures, fonts, or plugins. Blender 4.3 tested.
Blender axes: +Z up, -Y front. glTF export +Y up, +Z front.
"""
import bpy, math, argparse, sys, json
from mathutils import Vector, Quaternion, Euler
from pathlib import Path
from math import sin, cos, pi
argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
parser=argparse.ArgumentParser();parser.add_argument('--out',default='.');parser.add_argument('--render',action='store_true');parser.add_argument('--only',choices=['zayd','maryam','noor']);args=parser.parse_args(argv)
root=Path(args.out).resolve();(root/'public/models').mkdir(parents=True,exist_ok=True);(root/'public/portraits').mkdir(exist_ok=True);(root/'models').mkdir(exist_ok=True)
def linear(v):return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
def mat(name,h,rough=.64,metal=0):
    m=bpy.data.materials.new(name);h=h.lstrip('#');rgb=[linear(int(h[i:i+2],16)/255) for i in [0,2,4]]
    m.diffuse_color=(*rgb,1);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*rgb,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;return m
def mix(a,b,t):return {a:1-t,b:t} if a!=b else {a:1}
class Mesh:
    def __init__(self,n,rig,materials,seg):self.n=n;self.rig=rig;self.mats=materials;self.seg=seg;self.v=[];self.faces=[];self.mi=[];self.weights=[];self.morphs={k:[] for k in ['Blink','Smile','Surprise']}
    def add(self,vs,fs,material,bone,morph=None):
        offset=len(self.v);self.v.extend(vs);self.faces.extend(tuple(offset+i for i in f) for f in fs);self.mi.extend([list(self.mats).index(material)]*len(fs))
        self.weights.extend([bone(v) if callable(bone) else {bone:1} for v in vs])
        for k,d in self.morphs.items():d.extend([morph(k,v) if morph else v for v in vs])
    def lathe(self,rings,m,bone,seg=None,morph=None):
        n=seg or self.seg;vs=[(cx+rx*cos(i*2*pi/n),cy+ry*sin(i*2*pi/n),z) for z,cx,cy,rx,ry in rings for i in range(n)]
        fs=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(rings)-1) for i in range(n)]
        fs+=[tuple(reversed(range(n))),tuple((len(rings)-1)*n+i for i in range(n))]
        self.add(vs,fs,m,bone,morph)
    def ell(self,c,r,m,bone,seg=None,steps=None,morph=None):
        n=seg or self.seg;steps=steps or max(7,self.seg//2)
        rings=[]
        for j in range(steps+1):
            a=-pi/2+pi*j/steps;f=max(.001,cos(a));rings.append((c[2]+r[2]*sin(a),c[0],c[1],r[0]*f,r[1]*f))
        self.lathe(rings,m,bone,n,morph)
    def tube(self,points,r,m,bone,sides=6,morph=None):
        ps=[Vector(p) for p in points];vs=[]
        for i,p in enumerate(ps):
            t=(ps[min(i+1,len(ps)-1)]-ps[max(0,i-1)]).normalized();a=t.cross(Vector((0,1,0)))
            if a.length<.001:a=t.cross(Vector((1,0,0)))
            a.normalize();b=t.cross(a).normalized()
            for j in range(sides):vs.append(tuple(p+r*(a*cos(2*pi*j/sides)+b*sin(2*pi*j/sides))))
        fs=[(i*sides+j,i*sides+(j+1)%sides,(i+1)*sides+(j+1)%sides,(i+1)*sides+j) for i in range(len(ps)-1) for j in range(sides)]
        # winding frame a,b perpendicular to direction; reverse if required by normals
        fs=[tuple(reversed(f)) for f in fs];fs+=[tuple(reversed(range(sides))),tuple((len(ps)-1)*sides+j for j in range(sides))]
        self.add(vs,fs,m,bone,morph)
    def ring(self,c,rx,ry,r,m,bone,seg=None):
        n=seg or self.seg;self.tube([(c[0]+rx*cos(i*2*pi/n),c[1]+ry*sin(i*2*pi/n),c[2]) for i in range(n+1)],r,m,bone)
    def obj(self,face=False):
        mesh=bpy.data.meshes.new(self.n);mesh.from_pydata(self.v,[],self.faces);mesh.update()
        obj=bpy.data.objects.new(self.n,mesh);bpy.context.collection.objects.link(obj)
        # Batch palette into per-point vertex colors: two draw calls per model
        # (body and facial morph mesh), rather than one per color/material.
        palette=mesh.color_attributes.new(name='Palette',type='BYTE_COLOR',domain='POINT')
        colors=list(self.mats.values())
        for poly,i in zip(mesh.polygons,self.mi):
            poly.use_smooth=True
            for vi in poly.vertices:palette.data[vi].color=colors[i].diffuse_color
        m=bpy.data.materials.new(self.n+' Palette');m.use_nodes=True
        bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.58 if face else .66
        vc=m.node_tree.nodes.new('ShaderNodeVertexColor');vc.layer_name='Palette'
        m.node_tree.links.new(vc.outputs['Color'],bs.inputs['Base Color'])
        mesh.materials.append(m)
        for name in self.rig.data.bones.keys():
            group=obj.vertex_groups.new(name=name)
            for i,w in enumerate(self.weights):
                if w.get(name,0)>.000001:group.add([i],w[name],'REPLACE')
        if face:
            obj.shape_key_add(name='Basis')
            for k,vs in self.morphs.items():
                key=obj.shape_key_add(name=k)
                for v,p in zip(key.data,vs):v.co=p
        obj.parent=self.rig;mod=obj.modifiers.new('Deform • skin','ARMATURE');mod.object=self.rig
        return obj
def skeleton(name,defs):
    arm=bpy.data.armatures.new(name+' Skeleton');o=bpy.data.objects.new(name+' Rig',arm);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT')
    for n,head,tail,parent in defs:
        b=arm.edit_bones.new(n);b.head=head;b.tail=tail
        if parent:b.parent=arm.edit_bones[parent]
    bpy.ops.object.mode_set(mode='OBJECT');o.show_in_front=True
    for b in o.pose.bones:b.rotation_mode='XYZ'
    return o
def pose(rig,positions,loc=None):
    for b in rig.pose.bones:b.rotation_euler=(0,0,0);b.location=(0,0,0)
    for name,angles in positions.items():rig.pose.bones[name].rotation_euler=tuple(math.radians(a) for a in angles)
    if loc:rig.pose.bones['Root'].location=loc
def animation(rig,name,keys):
    rig.animation_data_create();action=bpy.data.actions.new(name);rig.animation_data.action=action;action.use_fake_user=True
    for frame,poses,loc in keys:
        pose(rig,poses,loc)
        for b in rig.pose.bones:
            b.keyframe_insert(data_path='rotation_euler',frame=frame,group=b.name)
            if b.name=='Root':b.keyframe_insert(data_path='location',frame=frame,group=b.name)
    # Blender action slot is inferred by keyframe insertion.
    track=rig.animation_data.nla_tracks.new();track.name=name;strip=track.strips.new(name,1,action);strip.name=name
    rig.animation_data.action=None;track.mute=True
def animations(rig,noor=False):
    if noor:
        animation(rig,'Idle',[(1,{},(0,0,0)),(25,{'Star':(0,0,7)},(0,.07,0)),(49,{},(0,0,0))])
        animation(rig,'Wave',[(1,{},(0,0,0)),(13,{'Star':(0,0,-15)},(0,.08,0)),(25,{'Star':(0,0,15)},(0,.08,0)),(37,{},(0,0,0))])
        animation(rig,'Walk',[(1,{},(0,0,0)),(13,{'Star':(0,0,8)},(0,.12,0)),(25,{},(0,0,0))])
    else:
        animation(rig,'Idle',[(1,{'Chest':(1,0,0),'Head':(0,-2,0)},(0,0,0)),(31,{'Chest':(-2,0,0),'Head':(0,3,2)},(0,.012,0)),(61,{'Chest':(1,0,0),'Head':(0,-2,0)},(0,0,0))])
        def gait(s,b):
            return {'UpperLeg.L':(s*28,0,0),'UpperLeg.R':(-s*28,0,0),'Shin.L':(-max(0,-s)*28,0,0),'Shin.R':(-max(0,s)*28,0,0),'UpperArm.L':(-s*23,0,0),'UpperArm.R':(s*23,0,0),'Forearm.L':(-8,0,0),'Forearm.R':(-8,0,0),'Chest':(5,0,b),'Head':(-4,0,-b)}
        animation(rig,'Walk',[(1,gait(1,2),(0,0,0)),(7,gait(0,0),(0,.045,0)),(13,gait(-1,-2),(0,0,0)),(19,gait(0,0),(0,.045,0)),(25,gait(1,2),(0,0,0))])
        # Arm's local X bends forward, local Z raises arm outwards.
        def wave(a):return {'UpperArm.R':(-12,0,108),'Forearm.R':(-10,0,a),'Hand.R':(0,0,8),'Head':(0,0,-6),'Chest':(0,3,0)}
        animation(rig,'Wave',[(1,{},(0,0,0)),(12,wave(25),(0,.01,0)),(23,wave(-17),(0,.015,0)),(34,wave(25),(0,.01,0)),(45,wave(-17),(0,.015,0)),(58,{},(0,0,0))])
    pose(rig,{});bpy.context.scene.frame_set(1)
def character(name,eco):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    girl=name=='maryam';seg=14 if eco else 24
    c={'skin': '#C5906D' if not girl else '#AF795C','blush':'#D69486' if not girl else '#C98780','fabric':'#268A7F' if not girl else '#D993A9','trim':'#D6B773','pants':'#E7CEAA' if not girl else '#9B86B2','sole':'#4B3C38','shoe':'#85614B','headwear':'#F1E4C7' if not girl else '#9282BB','fold':'#D6C39B' if not girl else '#B5A1D2','hair':'#483229','dark':'#442F30','white':'#FFF9EF','iris':'#724630','glint':'#FFFFFF','mouth':'#724044','lip':'#CC827D','teeth':'#FCE8D8'}
    mats={k:mat(k,v,.35 if k in ['iris','glint'] else .64) for k,v in c.items()}
    defs=[('Root',(0,0,0),(0,0,.30),None),('Pelvis',(0,0,.54),(0,0,.72),'Root'),('Chest',(0,0,.72),(0,0,.98),'Pelvis'),('Neck',(0,0,.98),(0,0,1.10),'Chest'),('Head',(0,0,1.10),(0,0,1.47),'Neck')]
    for s,side in [(1,'L'),(-1,'R')]:
        defs += [('UpperArm.'+side,(s*.222,0,.93),(s*.345,0,.705),'Chest'),('Forearm.'+side,(s*.345,0,.705),(s*.405,-.012,.535),'UpperArm.'+side),('Hand.'+side,(s*.405,-.012,.535),(s*.43,-.017,.43),'Forearm.'+side),('UpperLeg.'+side,(s*.117,0,.56),(s*.12,0,.31),'Pelvis'),('Shin.'+side,(s*.12,0,.31),(s*.12,0,.12),'UpperLeg.'+side),('Foot.'+side,(s*.12,0,.12),(s*.12,-.17,.04),'Shin.'+side)]
    rig=skeleton(name.title(),defs);B=Mesh(name.title()+'_Body',rig,mats,seg);F=Mesh(name.title()+'_Face',rig,mats,seg)
    chest=lambda v:mix('Pelvis','Chest',max(0,min(1,(v[2]-.58)/.23)))
    # Tailored, rounded tunic/dress with broad shoulders, narrow neckline, flared hem.
    radii=[(.37,.30 if girl else .262,.19),(.39,.32 if girl else .274,.205),(.47,.30 if girl else .26,.21),(.59,.27 if girl else .25,.205),(.74,.23,.19),(.88,.25,.185),(.95,.22,.15),(.99,.12,.105)]
    B.lathe([(z,0,0,rx,ry) for z,rx,ry in radii],'fabric',chest)
    B.ring((0,0,.398),radii[1][1]-.004,.204,.012,'trim','Pelvis')
    B.ring((0,0,.976),.133,.12,.016,'trim','Chest')
    B.tube([(0,-.134,.973),(0,-.178,.9),(0,-.191,.83),(0,-.199,.72)],.018,'trim','Chest')
    for z in [.875,.815,.755]:B.ell((0,-.204,z),(.020,.012,.020),'fold','Chest',seg=10,steps=6)
    if not eco:
        for s in [-1,1]:
            B.tube([(s*.03,-.181,.93),(s*.09,-.20,.87),(s*.105,-.20,.82)],.009,'trim','Chest')
            for i in range(3):
                x=s*(.05+i*.045);B.ell((x,-.204,.435),(.011,.007,.011),'trim','Pelvis',seg=8,steps=5)
    if girl:
        # soft lavender scarf over shoulders, pinned asymmetrically
        B.ell((0,.002,1.001),(.245,.188,.102),'headwear','Chest')
        B.ell((-.107,-.145,.895),(.10,.055,.145),'headwear','Chest')
        B.tube([(-.195,-.133,.99),(-.15,-.186,.93),(-.09,-.2,.85),(-.07,-.18,.78)],.012,'fold','Chest')
        B.ell((.112,-.171,.957),(.037,.015,.037),'trim','Chest',seg=12,steps=7)
    else:B.ell((0,0,1.015),(.11,.115,.14),'skin','Neck')
    # Two smooth weighted sleeves and trousers; elbow/knee are actual deform joints.
    for s,side in [(1,'L'),(-1,'R')]:
        weight=lambda v,side=side:mix('Forearm.'+side,'UpperArm.'+side,max(0,min(1,(v[2]-.64)/.13)))
        B.lathe([(z,s*x,y,rx,ry) for z,x,y,rx,ry in [(.54,.4,-.012,.070,.071),(.56,.397,-.01,.076,.078),(.66,.358,0,.080,.084),(.705,.345,0,.087,.088),(.78,.305,0,.093,.096),(.89,.251,0,.101,.10),(.958,.222,0,.055,.07)]],'fabric',weight)
        B.ring((s*.397,-.01,.56),.077,.079,.009,'trim','Forearm.'+side)
        B.ell((s*.421,-.017,.491),(.070,.065,.09),'skin','Hand.'+side)
        B.ell((s*.377,-.047,.502),(.033,.036,.047),'skin','Hand.'+side,seg=12,steps=8)
        lw=lambda v,side=side:mix('Shin.'+side,'UpperLeg.'+side,max(0,min(1,(v[2]-.255)/.12)))
        B.lathe([(z,s*.12,0,rx,ry) for z,rx,ry in [(.105,.083,.082),(.15,.092,.087),(.28,.097,.10),(.34,.105,.107),(.46,.109,.11),(.58,.10,.11)]],'pants',lw)
        B.ell((s*.12,-.055,.075),(.115,.18,.075),'shoe','Foot.'+side)
        B.ell((s*.12,-.058,.029),(.118,.182,.027),'sole','Foot.'+side)
        B.ell((s*.12,-.145,.095),(.085,.072,.025),'trim','Foot.'+side,seg=12,steps=6)
    # Face surrounded by cap/hijab, round cheeks and sculpted lower jaw.
    B.ell((0,-.018,1.282),(.31,.27,.303),'skin','Head',steps=16 if not eco else 9)
    if girl:
        B.ell((0,.095,1.30),(.343,.27,.35),'headwear','Head')
        # Front-opening hood, an elliptical cloth frame with sewn edging.
        pts=[(.306*cos(a),-.125-.064*(1-abs(cos(a))),1.28+.315*sin(a)) for a in [i*2*pi/40 for i in range(41)]]
        B.tube(pts,.047,'headwear','Head',sides=8)
        B.tube([(x*.985,y-.018,z) for x,y,z in pts],.011,'fold','Head',sides=5)
        B.ell((0,-.115,1.029),(.286,.15,.09),'headwear','Head')
        if not eco:B.tube([(.275,-.04,1.48),(.322,-.045,1.37),(.32,-.05,1.22),(.28,-.07,1.14)],.013,'fold','Head')
    else:
        for s in [-1,1]:
            B.ell((s*.305,-.015,1.25),(.058,.058,.085),'skin','Head')
            B.ell((s*.326,-.055,1.25),(.023,.02,.045),'blush','Head',seg=12,steps=8)
        B.ell((0,.016,1.484),(.311,.269,.139),'hair','Head')
        for x,z in [(-.19,1.477),(-.087,1.51),(.022,1.506),(.13,1.473)]:
            B.ell((x,-.216,z),(.098,.063,.072),'hair','Head',seg=14)
        B.lathe([(1.47,0,.025,.309,.264),(1.49,0,.025,.319,.275),(1.57,0,.025,.315,.271),(1.605,0,.025,.293,.252),(1.628,0,.025,.238,.205),(1.64,0,.025,.12,.10),(1.644,0,.025,.01,.01)],'headwear','Head')
        B.ring((0,.025,1.493),.319,.275,.012,'trim','Head')
        B.ring((0,.025,1.566),.316,.272,.008,'fold','Head')
        if not eco:
            for i in range(16):
                a=i*2*pi/16;pts=[(.317*cos(a-.045),.025+.274*sin(a-.045),1.52),(.319*cos(a),.025+.275*sin(a),1.546),(.317*cos(a+.045),.025+.274*sin(a+.045),1.52)]
                B.tube(pts,.006,'trim','Head',sides=5)
    # Facial morphs are true per-vertex targets on a single skinned mesh.
    zc=1.325
    for s in [-1,1]:
        x=s*.113
        def eye_morph(k,v):
            x,y,z=v
            if k=='Blink':return (x,y,zc+(z-zc)*.055)
            if k=='Smile':return (x,y,zc+(z-zc)*.88+.008)
            if k=='Surprise':return (x,y,zc+(z-zc)*1.13+.005)
            return v
        F.ell((x,-.257,zc),(.081,.042,.096),'dark','Head',seg=seg,steps=9,morph=eye_morph)
        F.ell((x,-.273,zc),(.071,.035,.085),'white','Head',seg=seg,steps=9,morph=eye_morph)
        F.ell((x-s*.01,-.302,zc),(.044,.024,.058),'iris','Head',seg=seg,steps=9,morph=eye_morph)
        F.ell((x-s*.01,-.322,zc),(.026,.011,.037),'dark','Head',seg=seg,steps=8,morph=eye_morph)
        F.ell((x-.014,-.331,zc+.025),(.015,.007,.018),'glint','Head',seg=12,steps=6,morph=eye_morph)
        if not eco:F.ell((x+.014,-.329,zc-.02),(.007,.004,.008),'glint','Head',seg=8,steps=5,morph=eye_morph)
        brow=lambda k,v:(v[0],v[1],v[2]+(.032 if k=='Surprise' else .006 if k=='Smile' else -.012 if k=='Blink' else 0))
        F.tube([(x-.064,-.258,1.437),(x-.032,-.277,1.456),(x+.015,-.28,1.459),(x+.056,-.258,1.44)],.017,'hair','Head',morph=brow)
        F.ell((s*.182,-.249,1.225),(.048,.012,.025),'blush','Head',seg=16,steps=7)
    F.ell((0,-.302,1.246),(.043,.047,.043),'skin','Head',seg=18,steps=10)
    mouth_z=1.165
    def mouth(k,v):
        x,y,z=v
        if k=='Smile':return (x*1.25,y,mouth_z+(z-mouth_z)*1.40+abs(x)*.20)
        if k=='Surprise':return (x*.63,y,mouth_z+(z-mouth_z)*1.8-.012)
        return v
    F.ell((0,-.264,mouth_z),(.075,.018,.032),'mouth','Head',seg=20,steps=8,morph=mouth)
    F.ell((0,-.279,mouth_z+.013),(.051,.009,.010),'teeth','Head',seg=16,steps=6,morph=lambda k,v: (v[0]*.5,v[1]+.023,v[2]) if k=='Surprise' else mouth(k,v))
    F.ell((0,-.278,mouth_z-.018),(.037,.009,.008),'lip','Head',seg=14,steps=6,morph=mouth)
    body=B.obj();face=F.obj(True);animations(rig);return rig,body,face
def noor(eco):
    bpy.ops.wm.read_factory_settings(use_empty=True);seg=14 if eco else 24
    mats={k:mat(k,v,.38 if k=='gold' else .65) for k,v in {'gold':'#F6C354','trim':'#FFE099','dark':'#604232','glint':'#FFFFFF','blush':'#E99A68','mouth':'#905638'}.items()}
    rig=skeleton('Noor',[('Root',(0,0,0),(0,0,.25),None),('Star',(0,0,.25),(0,0,.6),'Root')])
    B=Mesh('Noor_Body',rig,mats,seg);F=Mesh('Noor_Face',rig,mats,seg)
    # Rounded inflated star, closed rings in XZ at changing depth, front -Y.
    n=50 if not eco else 30
    def r(a):return .285+.074*cos(5*(a-pi/2))+.012*cos(10*(a-pi/2))
    rings=[(.105,.26),(.088,.70),(.055,.96),(0,1),(-.055,.96),(-.088,.70),(-.115,.26)]
    vs=[(r(a)*cos(a)*s,y,.37+r(a)*sin(a)*s) for y,s in rings for a in [i*2*pi/n for i in range(n)]]
    fs=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(rings)-1) for i in range(n)];fs += [tuple(reversed(range(n))),tuple((len(rings)-1)*n+i for i in range(n))]
    # Recalculate winding in Blender via explicit orientation; front ring XZ order points toward -Y
    B.add(vs,fs,'gold','Star')
    for s in [-1,1]:
        x=s*.078;z=.40
        morph=lambda k,v:(v[0],v[1],z+(v[2]-z)*(.05 if k=='Blink' else .85 if k=='Smile' else 1.18 if k=='Surprise' else 1))
        F.ell((x,-.106,z),(.042,.025,.054),'dark','Star',morph=morph)
        F.ell((x-.011,-.126,z+.018),(.012,.007,.015),'glint','Star',seg=12,steps=6,morph=morph)
        F.ell((s*.139,-.096,.34),(.029,.011,.015),'blush','Star',seg=12,steps=6)
    F.tube([(-.048,-.12,.329),(-.025,-.132,.310),(0,-.135,.304),(.025,-.132,.310),(.048,-.12,.329)],.012,'mouth','Star',sides=8,morph=lambda k,v:(v[0]*(1.22 if k=='Smile' else .62 if k=='Surprise' else 1),v[1],.317+(v[2]-.317)*(1.4 if k in ['Smile','Surprise'] else 1)))
    body=B.obj();face=F.obj(True);animations(rig,True);return rig,body,face
def point(obj,target):obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
def render(name,rig,body,face):
    # Source render: no visual asset generated separately; render the exact authoring mesh.
    scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=72;scene.cycles.use_denoising=False;scene.cycles.device='CPU'
    scene.render.resolution_x=520;scene.render.resolution_y=620;scene.render.resolution_percentage=100;scene.world=bpy.data.worlds.new('Warm studio');scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.32,.39,.43,1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.5
    scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast';scene.render.image_settings.file_format='PNG'
    face.data.shape_keys.key_blocks['Smile'].value=.65
    # Neutral relaxed stance for static portrait.
    pose(rig,{'Head':(0,0,-3)} if name!='noor' else {})
    h=.82 if name!='noor' else .36
    camera=bpy.data.objects.new('Studio Camera',bpy.data.cameras.new('Studio Camera'));scene.collection.objects.link(camera);camera.location=(2.2,-6,2.2) if name!='noor' else (1.0,-3.4,1.0);point(camera,(0,0,h));camera.data.type='ORTHO';camera.data.ortho_scale=2.07 if name!='noor' else .94;scene.camera=camera
    def light(n,pos,energy,size,color):
        l=bpy.data.lights.new(n,'AREA');l.energy=energy;l.shape='DISK';l.size=size;l.color=color;o=bpy.data.objects.new(n,l);scene.collection.objects.link(o);o.location=pos;point(o,(0,0,h))
    light('Key',(-3,-4,5),550,4,(1,.90,.76));light('Fill',(3,-2,3),300,3,(.83,.93,1));light('Rim',(0,3,4),450,3,(1,.89,.68))
    bpy.ops.mesh.primitive_plane_add(size=200);floor=bpy.context.object;floor.name='Studio ground';floor.location.z=-.005;floor.data.materials.append(mat('Studio background','#E7E7D6',.85))
    scene.render.filepath=str(root/'public/portraits'/f'{name}.png');bpy.ops.render.render(write_still=True)
def export(name,eco):
    rig,body,face=(noor(eco) if name=='noor' else character(name,eco))
    scene=bpy.context.scene;scene.render.fps=24;scene.frame_start=1;scene.frame_end=61
    # GlTF exporter NLA tracks: separate named clips, no action cross contamination.
    for t in rig.animation_data.nla_tracks:t.mute=False
    # mute NLA evaluation before save/export; exporter evaluates each track separately.
    bpy.context.view_layer.objects.active=rig
    for o in bpy.context.selected_objects:o.select_set(False)
    rig.select_set(True);body.select_set(True);face.select_set(True)
    suffix='eco' if eco else 'detail';path=root/'public/models'/f'{name}-{suffix}.glb'
    if not eco:
        for t in rig.animation_data.nla_tracks:t.mute=True
        pose(rig,{})
        bpy.context.preferences.filepaths.save_version=0
        bpy.ops.wm.save_as_mainfile(filepath=str(root/'models'/f'{name}.blend'))
        for t in rig.animation_data.nla_tracks:t.mute=False
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',use_selection=True,export_yup=True,export_animations=True,export_animation_mode='NLA_TRACKS',export_frame_range=False,export_force_sampling=True,export_skins=True,export_morph=True,export_morph_normal=False,export_morph_tangent=False,export_materials='EXPORT',export_vertex_color='MATERIAL',export_texcoords=False,export_normals=True)
    print('MODEL_EXPORTED',path,path.stat().st_size,flush=True)
    if args.render and not eco:
        for t in rig.animation_data.nla_tracks:t.mute=True
        pose(rig,{})
        render(name,rig,body,face)
# Keep the historic generator available, but never overwrite either premium human.
if args.only=='zayd':
    raise SystemExit('For Kamil run blender -b --python-exit-code 1 -P tools/kamil.py from the project root.')
if args.only=='maryam':
    raise SystemExit('For Maryam run blender -b --python-exit-code 1 -P tools/maryam.py from the project root.')
for name in ['noor']:
    for eco in [False,True]:export(name,eco)
