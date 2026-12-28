"""Original Noor 0.9.6. Rounded five-point plush star with skinned tips and seven expressions."""
import bpy,sys
from pathlib import Path
from math import sin,cos,pi,sqrt,atan2,exp
from mathutils import Vector as V,Quaternion
sys.path.insert(0,str(Path(__file__).parent.resolve()))
import kamil as k
k.character='noor'
root=Path.cwd()
center=.345
tipnames=['TipTop','TipLeft','TipLowerLeft','TipLowerRight','TipRight']
tipangles=[pi/2+i*2*pi/5 for i in range(5)]
# Rounded outline with tangent-continuous quadratic corner fillets.
vertices=[V(((.385 if i%2==0 else .207)*cos(pi/2+i*pi/5),(.385 if i%2==0 else .207)*sin(pi/2+i*pi/5))) for i in range(10)]
outline=[]
for i,v in enumerate(vertices):
    a=v.lerp(vertices[(i-1)%10],.43 if i%2==0 else .33)
    b=v.lerp(vertices[(i+1)%10],.43 if i%2==0 else .33)
    for j in range(9):
        t=j/8;outline.append((1-t)**2*a+2*(1-t)*t*v+t*t*b)
def cross(a,b):return a.x*b.y-a.y*b.x
def radius(a):
    d=V((cos(a),sin(a)))
    for p,q in zip(outline,outline[1:]+outline[:1]):
        e=q-p;den=cross(d,e)
        if abs(den)<1e-8:continue
        t=cross(p,e)/den;u=cross(p,d)/den
        if t>0 and -.00001<=u<=1.00001:return t
    raise RuntimeError(a)
def ringradius(a,r):
    t=k.limit((r-.20)/.62);t=t*t*(3-2*t)
    return k.mix(.26,radius(a),t)*r
def surface(x,z,push=0):
    h=z-center;angle=atan2(h,x);d=sqrt(x*x+h*h);lo=0;hi=1
    for _ in range(16):
        r=(lo+hi)/2
        if ringradius(angle,r)<d:lo=r
        else:hi=r
    r=(lo+hi)/2
    return V((x,-.163*sqrt(max(.00001,1-r*r))-push,z))
def color(p,i,j):
    x,y,z=p;a=atan2(z-center,x)
    shade=k.limit(.44+.33*(z-center)/.36-.26*y/.163+.065*sin(7*a)*sin(15*z))
    c=k.tint('E99614','FFD13B',shade)
    if y<0:
        p2=((abs(x)-.128)/.042)**2+((z-.326)/.027)**2
        c=k.tint(c,'F4A16A',.95*exp(-p2))
    return c
def weight(p,i,j):
    a=atan2(p.z-center,p.x);r=sqrt(p.x*p.x+(p.z-center)**2)/radius(a)
    idx=max(range(5),key=lambda i:cos(a-tipangles[i]))
    v=k.limit((r-.51)/.40)*max(0,cos(a-tipangles[idx]))**8
    return {'Star':1-v,tipnames[idx]:v}
def make_rig():
    a=bpy.data.armatures.new('Noor Skeleton');o=bpy.data.objects.new('Noor Rig',a);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o;o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    defs=[('Root',(0,0,0),(0,0,.20),None),('Star',(0,0,center),(0,0,center+.19),'Root')]
    for name,ang in zip(tipnames,tipangles):
        defs.append((name,(.185*cos(ang),0,center+.185*sin(ang)),(.35*cos(ang),0,center+.35*sin(ang)),'Star'))
    for name,h,t,parent in defs:
        b=a.edit_bones.new(name);b.head=h;b.tail=t
        if parent:b.parent=a.edit_bones[parent]
    bpy.ops.object.mode_set(mode='OBJECT');return o
def model(eco):
    n=70 if eco else 130;N=11 if eco else 21
    B=k.Surface('Body');F=k.Surface('Face')
    # Spherical surface with a rounded star perimeter. Back/front use equal depth.
    angles=[i*2*pi/n for i in range(n)]
    rows=[]
    for j in range(1,2*N):
        t=-pi/2+j*pi/(2*N);r=cos(t);y=.163*sin(t)
        rows.append([(ringradius(a,r)*cos(a),y,center+ringradius(a,r)*sin(a)) for a in angles])
    # A single vertex at each pole avoids the cap pinch.
    B.grid(rows,color,weight,True,False,flip=True)
    for back in (False,True):
        point=V((0,.163 if back else -.163,center));idx=len(B.vertices);B.vertices.append(point);B.colors.append(color(point,0,0));B.w.append({'Star':1})
        start=(len(rows)-1)*n if back else 0
        for i in range(n):
            a=start+i;b=start+(i+1)%n
            B.faces.append((a,idx,b) if back else (a,b,idx))
    def patch(fn,co,nu,nv,flip=False):
        F.grid([[fn(i/nu,j/nv,'') for i in range(nu+1)] for j in range(nv+1)],co,'Star',flip=flip,morph=lambda p,i,j,name:fn(i/nu,j/nv,name))
    # Oval eyes sit on the actual curved front. A gently rounded highlight follows gaze.
    for s in (-1,1):
        def eye(u,v,name,push=.003,scale=1):
            x=s*.084+(u*2-1)*.036*scale
            x+=.012*{'LookLeft':-1,'LookRight':1}.get(name,0)
            w=max(.0001,1-(u*2-1)**2)**.55
            z=.413+(v*2-1)*.052*w*scale
            if name=='Blink':z=.411+.012*w+(v*2-1)*.0045*w
            if name=='Laugh':z=.423+.015*w+(v*2-1)*.0055*w
            if name=='Smile':z=.420+(v*2-1)*.049*w*scale
            if name=='Surprise':z=.416+(v*2-1)*.058*w*scale
            if name=='BrowLift':z+=.010 if s==1 else .003
            return surface(x,z,push+.005*w*4*v*(1-v))
        patch(eye,lambda p,i,j:k.tint('593019','301815',k.limit((p.z-.37)*5+.20)),14 if eco else 22,7)
        for u,v,r in [(.37,.78,.010),(.66,.29,.0039)]:
            def spark(a,b,name):
                x=(a*2-1)*r;w=max(.001,1-(a*2-1)**2)**.5
                p=eye(u,v,name,.010)
                size=.04 if name in ('Blink','Laugh') else 1
                return surface(p.x+x*size,p.z+(b*2-1)*r*1.23*w*size,.013)
            patch(spark,'FFF9E4',8 if eco else 12,4)
    def smile(u,v,name,push=.004):
        t=2*u-1;w=max(.001,1-t*t)**.72
        width,height,curve,z={'Smile':(.061,.045,.023,.298),'Laugh':(.073,.070,.022,.294),'Surprise':(.028,.049,0,.304)}.get(name,(.047,.006,.021,.31))
        return surface(width*t,z+curve*t*t+(v-.5)*height*w,push)
    patch(smile,lambda p,i,j:k.tint('984029','5A271B',j/6),20 if eco else 28,6)
    def tongue(u,v,name):
        if name not in ('Smile','Laugh','Surprise'):return smile(.46+.08*u,.48+.04*v,name,.005)
        return smile(.13+.74*u,.04+v*.37*max(.01,1-(2*u-1)**2)**.55,name,.006)
    patch(tongue,'E57E56',12 if eco else 18,5)
    rig=make_rig();body=B.make(rig);face=F.make(rig)
    for obj in (body,face):
        bs=obj.data.materials[0].node_tree.nodes.get('Principled BSDF')
        bs.inputs['Roughness'].default_value=.44 if obj==face else .57
    return rig,body,face
def pose(rig,name,u):
    t=2*pi*u;w=sin(pi*u)**2
    lift=0;rot={};scale=1
    if name=='Idle':lift=.035*(1-cos(t));rot['Star']=k.ry(3*sin(t))@k.rx(2*sin(t))
    elif name=='Walk':lift=.075*(1-cos(t));rot['Star']=k.ry(8*sin(t))@k.rx(7*sin(t))
    elif name=='Wave':lift=.10*w;rot['Star']=k.ry(12*w*sin(2*t))@k.rx(-7*w);rot['TipRight']=k.rx(-22*w*sin(2*t))@k.ry(8*w)
    elif name=='Cheer':lift=.22*w;rot['Star']=k.ry(14*sin(t)*w)@k.rx(-9*w);rot['TipTop']=k.rx(-10*w)
    elif name=='Hop':lift=.27*w;rot['Star']=k.rx(8*sin(t)*w)
    for i,name2 in enumerate(tipnames):
        rot.setdefault(name2,k.rx((4 if name=='Idle' else 9)*sin(t+i*.4)*(1 if name in ('Idle','Walk') else w)))
    for b in rig.pose.bones:
        q=b.bone.matrix_local.to_quaternion();b.rotation_mode='QUATERNION';b.rotation_quaternion=q.inverted()@rot.get(b.name,Quaternion())@q
        if b.name=='Root':b.location=(0,lift,0)
def animate(rig):
    rig.animation_data_create()
    for name,frames in [('Idle',72),('Walk',24),('Wave',60),('Cheer',48),('Hop',36)]:
        a=bpy.data.actions.new(name);a.use_fake_user=True;rig.animation_data.action=a
        for i in range(0,frames+1,2):
            pose(rig,name,i/frames)
            for b in rig.pose.bones:
                b.keyframe_insert(data_path='rotation_quaternion',frame=i+1,group=b.name)
                if b.name=='Root':b.keyframe_insert(data_path='location',frame=i+1,group=b.name)
        tr=rig.animation_data.nla_tracks.new();tr.name=name;tr.strips.new(name,1,a).name=name;rig.animation_data.action=None;tr.mute=True
    pose(rig,'Rest',0);bpy.context.scene.frame_set(1)
for eco in (False,True):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    rig,body,face=model(eco);sc=bpy.context.scene;sc.render.fps=24;sc.frame_start=1;sc.frame_end=73
    animate(rig);bpy.context.preferences.filepaths.save_version=0
    for o in (rig,body,face):o.select_set(True)
    bpy.context.view_layer.objects.active=rig
    if not eco:bpy.ops.wm.save_as_mainfile(filepath=str(root/'models/noor.blend'))
    for tr in rig.animation_data.nla_tracks:tr.mute=False
    out=root/'public/models'/('noor-'+('eco' if eco else 'detail')+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',use_selection=True,export_yup=True,export_animations=True,export_animation_mode='NLA_TRACKS',export_frame_range=False,export_force_sampling=True,export_skins=True,export_morph=True,export_try_sparse_sk=True,export_morph_normal=False,export_morph_tangent=False,export_materials='EXPORT',export_vertex_color='MATERIAL',export_texcoords=False,export_normals=True)
    k.pack_weights(out)
    print(out,out.stat().st_size,sum(len(p.vertices)-2 for o in (body,face) for p in o.data.polygons),flush=True)
