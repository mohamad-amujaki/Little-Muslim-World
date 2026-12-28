"""Little Muslim World • Kamil 0.9.2. Blender 4.3, -Y front, +Z up."""
from math import sin,cos,exp,pi,sqrt,radians
from mathutils import Vector as V,Quaternion
import bpy,sys
from pathlib import Path
root=Path.cwd()
X=(1,0,0);Y=(0,1,0);Z=(0,0,1)
def rx(a):return Quaternion(X,radians(a))
def ry(a):return Quaternion(Y,radians(a))
def rz(a):return Quaternion(Z,radians(a))
def limit(x):return max(0,min(1,x))
def mix(a,b,t):return a*(1-t)+b*t
def lerp(a,b,t):return {a:1-limit(t),b:limit(t)}
def rgb(h):return V([int(h[i:i+2],16)/255 for i in (0,2,4)]) if isinstance(h,str) else V(h)
def tint(a,b,t):return mix(rgb(a),rgb(b),limit(t))
def path(points,n):
    pts=list(map(V,points));l=len(pts)-1;out=[]
    for j in range(l*n):
        i=j//n;t=j/n-i;a,b,c,d=(pts[max(0,min(l,i+k))] for k in [-1,0,1,2])
        out.append(.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return out+[pts[-1]]
def sample(seq,x):
    for a,b in zip(seq,seq[1:]):
        if x<=b[0]:
            return [mix(i,j,limit((x-a[0])/(b[0]-a[0]))) for i,j in zip(a[1:],b[1:])]
    return seq[-1][1:]
class Surface:
    def __init__(self,name):
        self.name=name;self.vertices=[];self.faces=[];self.colors=[];self.w=[];self.keys={k:[] for k in ('Blink','Smile','Surprise')} if name=='Face' else {}
    def grid(self,rows,col,bone,cycle=False,cap=False,flip=False,morph=None):
        start=len(self.vertices);n=len(rows[0])
        for j,row in enumerate(rows):
            for i,p in enumerate(row):
                p=V(p);self.vertices.append(p)
                self.colors.append(rgb(col(p,i,j) if callable(col) else col))
                self.w.append(bone(p,i,j) if callable(bone) else {bone:1})
                for k,pts in self.keys.items():pts.append(morph(p,i,j,k) if morph else p)
                if j and (i<n-1 or cycle):
                    a=start+(j-1)*n+i;b=a+1 if i<n-1 else a+1-n
                    self.faces.append((a,b,b+n,a+n) if not flip else (a,a+n,b+n,b))
        if cap:self.faces.extend([tuple(reversed(range(start,start+n))),tuple(range(len(self.vertices)-n,len(self.vertices)))])
    def stack(self,rows,c,b='Head',n=None,warp=None):
        n=n or Ns
        def point(j,a):
            z,x,y,u,v=rows[j];p=V((x+u*cos(a),y+v*sin(a),z))
            return warp(p,a,j) if warp else p
        self.grid([[point(j,i*2*pi/n) for i in range(n)] for j in range(len(rows))],c,b,True,True)
    def ball(self,center,sizes,c,b='Head',n=12,steps=7,morph=None,rotate=None):
        def ell(t,a):
            f=max(.012,cos(t));p=V((sizes[0]*f*cos(a),sizes[1]*f*sin(a),sizes[2]*sin(t)))
            return V(center)+(rotate@p if rotate else p)
        self.grid([[ell((j/steps-.5)*pi,i*2*pi/n) for i in range(n)] for j in range(steps+1)],c,b,True,True,morph=morph)
    def sweep(self,points,r,c,b='Head',n=7,guide=Y,flat=1,morph=None):
        pts=list(map(V,points));rows=[];vec=V(guide)
        for j,p in enumerate(pts):
            axis=(pts[min(len(pts)-1,j+1)]-pts[max(0,j-1)]).normalized()
            side=axis.cross(vec)
            if side.length<.00001:side=axis.cross(V(X))
            side.normalize();vec=side.cross(axis).normalized()
            size=r[j] if isinstance(r,list) else r
            rows.append([p+size*(side*cos(2*pi*i/n)+flat*vec*sin(2*pi*i/n)) for i in range(n)])
        self.grid(rows,c,b,True,True,morph=morph)
    def make(self,rig):
        m=bpy.data.meshes.new('Kamil '+self.name);m.from_pydata(self.vertices,[],self.faces);m.update()
        obj=bpy.data.objects.new(m.name,m);bpy.context.collection.objects.link(obj)
        vc=m.color_attributes.new(name='Palette',type='BYTE_COLOR',domain='POINT')
        for i,c in enumerate(self.colors):vc.data[i].color_srgb=(*c,1.)
        for f in m.polygons:f.use_smooth=True
        material=bpy.data.materials.new(m.name);material.use_nodes=True
        nt=material.node_tree;bs=nt.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.64 if self.keys else .78
        node=nt.nodes.new('ShaderNodeVertexColor');node.layer_name='Palette';nt.links.new(node.outputs['Color'],bs.inputs['Base Color'])
        m.materials.append(material)
        groups={b.name:obj.vertex_groups.new(name=b.name) for b in rig.data.bones}
        for i,w in enumerate(self.w):
            for name,weight in w.items():
                if weight>.000001:groups[name].add([i],weight,'REPLACE')
        if self.keys:
            obj.shape_key_add(name='Basis')
            for name,points in self.keys.items():
                key=obj.shape_key_add(name=name)
                for v,p in zip(key.data,points):v.co=p
        obj.parent=rig;obj.modifiers.new('Skin','ARMATURE').object=rig
        return obj
skin='DF956C';rosy='D97B5B';hair='39211B';gold='DCAB59';teal='116052'
profile=[(1.314,.018,.109,-.089),(1.319,.04,.126,-.057),(1.332,.068,.141,.03),(1.35,.092,.146,.072),(1.38,.12,.147,.112),(1.408,.14,.148,.142),(1.43,.147,.149,.16),(1.46,.148,.151,.174),(1.485,.15,.157,.178),(1.522,.151,.155,.175),(1.56,.146,.144,.167),(1.59,.131,.125,.149),(1.62,.1,.094,.121),(1.64,.054,.042,.07),(1.648,.004,-.008,.017)]
def g(x,z,w,h):return exp(-((x/w)**2+(z/h)**2))
def depth(x,z):
    u,d,rear=sample(profile,z);a=abs(x);t=min(1,a/u)
    base=(d+rear)*.5*sqrt(max(0,1-t*t))+(d-rear)*.5
    return base+(.009*g(a-.086,z-1.412,.044,.031)-.005*g(a-.061,z-1.462,.041,.019)+.008*g(x,z-1.37,.067,.023)+.014*g(x,z-1.448,.016,.047)+.027*g(x,z-1.416,.020,.014)+.011*g(a-.019,z-1.412,.009,.008)+.004*g(x,z-1.333,.042,.011))*(1-t**8)
def portrait():
    n=34 if eco else 50
    zs=[1.314,1.319,1.325,1.332,1.34,1.35,1.36,1.37,1.38,1.393,1.4,1.405,1.41,1.415,1.42,1.426,1.433,1.445,1.46,1.473,1.485,1.504,1.522,1.56,1.59,1.62,1.64,1.648]
    def headrow(z):
        u,d,rear=sample(profile,z);row=[]
        for i in range(n+1):
            q=i*2/n-1;x=u*sin(q*pi*.5)*(.55+.45*abs(q))
            row.append((x,-depth(x,z),z))
        for i in range(1,n//2):
            a=2*pi*i/n;row.append((u*cos(a),.5*(rear-d+(d+rear)*sin(a)),z))
        return row
    def complexion(p,i,j):
        x,y,z=p;a=abs(x);c=tint('C78057','EB9F71',.5-y*3)
        if y<0:
            c=tint(c,'E17860',.75*g(a-.094,z-1.418,.04,.024)+.45*g(x,z-1.417,.025,.017))
            c=tint(c,'B45743',.45*g(x,z-1.403,.024,.006)+.5*g(a-.06,z-1.48,.046,.022))
            c=tint(c,'B54C39',.38*g(x,z-1.369,.045,.012))
        return tint(c,'9A5039',.52*limit((z-1.50)*15))
    B.grid([headrow(z) for z in zs],complexion,'Head',True,True)
    for s in [-1,1]:
        B.ball((s*.149,-.007,1.426),(.025,.021,.039),'D88967','Head',12,8)
        B.ball((s*.155,-.023,1.427),(.013,.007,.024),'BC664F','Head',10,6)
        B.ball((s*.152,-.029,1.418),(.007,.004,.012),'EA9972','Head',8,5)
        B.ball((s*.012,-depth(.012,1.408),1.408),(.0047,.002,.0023),'884132','Head',8,4,rotate=ry(s*16))
        eye(s)
    mouth()
def panel(fn,n,m,co,flip=False):
    F.grid([[fn(2*i/n-1,j/m,'') for i in range(n+1)] for j in range(m+1)],co,'Head',flip=flip,morph=lambda p,i,j,k:fn(2*i/n-1,j/m,k))
def eye(s):
    cx=.058;cz=1.457;w=.035
    def eyept(t,f,k='',push=0):
        x=s*(cx+w*t);a=max(.002,1-t*t)**.72
        line=cz+.004*t;lo=line-.012*a;hi=line+.020*a*(1-.14*t)
        if k=='Blink':lo=hi=line-.004*a
        if k=='Smile':lo+=.002*a;hi-=.001*a
        if k=='Surprise':lo-=.005*a;hi+=.007*a
        z=mix(lo,hi,f)
        return V((x,-depth(x,z)-.002-.008*a*4*f*(1-f)-push,z))
    n=14 if eco else 22
    panel(eyept,n,6,lambda p,i,j:tint('FFF4E5','B48D76',.65*(j/6)**5),s<0)
    def iris(t,f,k):
        t=t*.469-.055
        a=eyept(t,0,k).z;h=eyept(t,1,k).z-a
        dz=sqrt(max(.000001,.0164**2-((t+.055)*w)**2))
        z=mix(max(a,cz+.003-dz),min(a+h,cz+.003+dz),f)
        return eyept(t,limit((z-a)/max(.00001,h)),k,.00095)
    def iriscolor(p,i,j):
        r=sqrt((abs(p.x)-cx+.055*w)**2+(p.z-cz-.003)**2)/.0164
        c=tint('AB602D','422319',limit((p.z-cz+.01)*44))
        return tint(c,'221519',max(limit((.68-r)*12),limit((r-.84)*10)))
    panel(iris,14 if eco else 20,10,iriscolor,s<0)
    for u,f,r in [(-.055-s*.15,.73,.00375),(-.055+s*.14,.28,.00165)]:
        center=eyept(u,f,'',.0019)
        def flash(p,i,j,k):return eyept(u,f,k,.0019)+(p-center)*(.01 if k=='Blink' else 1)
        F.ball(center,(r,.0017,r),'FFFEF4','Head',8,4,flash)
    for upper in [True,False]:
        def edge(t,f,k):
            a=max(.001,1-t*t)**.48;p=eyept(t,int(upper),k,.0015)
            p.z+=a*((f if upper else 1-f)-.24)*(.0053 if upper else -.0028)
            return p
        panel(edge,n,1,'351B17' if upper else '9B513D',s<0)
    def brow(t,f,k):
        x=s*(.063+t*.041);a=max(.002,1-t*t)**.42
        z=1.493+.009*(1-t*t)-.003*t+.001*s+a*(f-.5)*.011*(1-.37*t)
        z+={'Smile':.003,'Surprise':.013,'Blink':-.002}.get(k,0)
        return V((x,-depth(x,z)-.003-.002*a*sin(f*pi),z))
    panel(brow,12,3,lambda p,i,j:tint('321D19','613624',j*.18),s<0)
def mouth():
    n=20 if eco else 32
    def pt(t,f,k,push):
        width,high,curve,z0={'Smile':(.050,.021,.014,1.371),'Surprise':(.024,.033,.003,1.366)}.get(k,(.043,.004,.009,1.374))
        x=width*t;a=max(.001,1-t*t)**.85;z=z0+curve*t*t+(f-.5)*high*a+t*.0016
        return V((x,-depth(x,z)-.0024-push,z))
    panel(lambda t,f,k:pt(t,f,k,0),n,3,'632623')
    panel(lambda t,f,k:pt(.84*t,.46+f*.54+.047*(1-f)*cos(6*pi*t),k,.001 if k=='Smile' else (-.007 if k=='Surprise' else .00045)),n,2,lambda p,i,j:tint('FFF4DF','E4B697',.5*j))
    panel(lambda t,f,k:pt(t*.69,.26*f*(1-t*t),k,.0008),n,2,'D6655D')
    for up in (True,False):
        def lip(t,f,k):
            a=max(.001,1-t*t)**.66;p=pt(t,int(up),k,.0008)
            p.z+=a*((f if up else f-1)*(.0037 if up else .006));p.y-=a*.002*sin(f*pi)
            return p
        panel(lip,n,3,lambda p,i,j:tint('B95844' if up else 'EA8366',skin,(j/3 if up else 1-j/3)**2))
def haircap():
    B.stack([(1.396,0,.098,.087,.06),(1.434,0,.084,.138,.1),(1.48,0,.063,.163,.13),(1.524,0,.025,.161,.166),(1.56,0,.009,.161,.169),(1.62,0,.009,.116,.125)],'311D1A')
    def lock(points,r,guide,c):
        pts=path(points,2 if eco else 3);N=len(pts)-1
        radii=[r*(.045+.955*sin(pi*(.1+.9*i/N))**.67)*(1-.25*i/N) for i in range(N+1)]
        n=7 if eco else 8
        def color(v,i,j):
            a=2*pi*i/n
            return tint(c,'945532',(.08+.32*max(0,sin(a))**2)*(.4+.6*sin(pi*j/N))*(1 if i%2==0 else .46))
        B.sweep(pts,radii,color,n=n,guide=guide,flat=.74)
        if not eco and guide==(0,-1,0):
            for delta in [-.32,.17]:
                line=[]
                for j in range(1,len(pts)-1):
                    d=(pts[j+1]-pts[j-1]).normalized();out=(V(guide)-d*d.dot(V(guide))).normalized()
                    line.append(pts[j]+radii[j]*(out*(.718-delta**2*.36)+d.cross(out)*delta))
                B.sweep(line,[.0015*sin((j+.1)*pi/len(line)) for j in range(len(line))],'71432B',n=4)
    for i in range(11 if not eco else 8):
        a=pi*i/(10 if not eco else 7);u=cos(a);v=sin(a)
        lock([(u*.128,.025+v*.125,1.575),(u*.146,.028+v*.143,1.51),(u*.148-.011,.045+v*.137,1.46),(u*.13-.022,.058+v*.113,1.399+.013*cos(i*1.8)),(u*.11-.019,.065+v*.09,1.414)],.052 if eco else .043,(u,v,0),'37201A')
    for s in [-1,1]:
        for i in range(3):
            y=-.068+.049*i;z=1.548+.015*i
            lock([(s*.128,y,z+.015),(s*.151,y-.011,z-.026),(s*.162,y+.021,z-.057),(s*.189,y+.032,z-.044)],.037,(s,0,0),'42251C')
        lock([(s*.11,-.087,1.56),(s*.139,-.08,1.515),(s*.146,-.061,1.47),(s*.151,-.042,1.443)],.028,(s,-.7,0),hair)
    for i,(x,z,a,w) in enumerate([(-.073,1.504,-.08,.03),(-.028,1.517,-.095,.028),(.029,1.525,-.106,.035),(.055,1.538,-.095,.028),(.069,1.514,.076,.031),(.105,1.519,.073,.027)]):
        def p(f,h):return (x+a*f,-.172+.085*((x+a*f)/.16)**2,h)
        lock([p(0,1.584),p(.18,1.56),p(.64,z+.011),p(1,z+.01),p(1.16,z+.023)],w,(0,-1,0),'39201A' if i%2 else '47271D')
    def cap(p,a,i):
        p.z+=.113*p.x-.114*(p.y-.01)
        return p
    rings=[(1.536,.164),(1.539,.171),(1.546,.173),(1.595,.169),(1.607,.164),(1.625,.147),(1.645,.119),(1.662,.081),(1.67,.04),(1.672,.002)]
    B.stack([(z,0,.01,r,r*1.055) for z,r in rings],lambda p,i,j:tint('FFECCD','CBA578',.65 if j==0 else .1),'Head',32 if eco else 56,cap)
    def point(a,z,off=.002):
        r=sample(rings,z)[0]+off
        return cap(V((r*cos(a),.01+1.055*r*sin(a),z)),a,0)
    for z,r,c in [(1.547,.0023,'CA914D'),(1.593,.0023,'CB9147'),(1.6,.003,'FFEDCE')]:
        B.sweep([point(2*pi*i/48,z) for i in range(49)],r,c,n=5,guide=Z)
    for i in range(24):
        a=2*pi*i/24
        def diamond(scale):return [point(a+scale*t,1.57+scale*z,.0028) for t,z in [(-.121,0),(0,-.018),(.121,0),(0,.018)]]
        B.grid([diamond(1),diamond(.70)],'CC914F','Head',True)
        if not eco:B.grid([diamond(.36),diamond(.04)],'DCAB62','Head',True)
def clothes():
    chest=lambda p,i,j:lerp('Pelvis','Chest',(p.z-.796)/.24)
    B.stack([(1.18,0,0,.069,.063),(1.268,0,0,.053,.056),(1.36,0,0,.061,.064),(1.395,0,0,.072,.08)],lambda p,i,j:tint(skin,'995436',.22+.6*j/3),'Neck')
    sections=[(.608,.202,.154),(.614,.204,.155),(.632,.203,.154),(.69,.194,.15),(.77,.181,.14),(.85,.173,.129),(.908,.161,.117),(.965,.154,.114),(.99,.157,.116),(1.023,.157,.115),(1.115,.17,.12),(1.173,.187,.116),(1.197,.177,.106),(1.218,.12,.087),(1.231,.077,.07)]
    def hem(p,a,i):
        d=1+.023*sin(9*a+p.z*6)*limit((1-p.z)*4)+.018*cos(6*a-p.z*6)
        p.x*=d*(1+.095*limit((.956-p.z)*6));p.y*=d*(1+(.10+.12*abs(cos(a)))*limit((.965-p.z)*7))
        p.z+=.021*cos(a*2)*limit((.79-p.z)*7)+.006*sin(3*a)*limit((.84-p.z)*6)
        return p
    def cloth(p,i,j):
        c=tint('0B4B40','1B7160',.52+.21*cos(i*2*pi/Ns*9+p.z*6)+.06*sin(i*17+j*7))
        return tint(c,'062D2C',.34 if j in (0,7) else .04)
    def bodyweights(p,i,j):
        if p.z>.80:return chest(p,i,j)
        t=limit((.80-p.z)*4.3);f=limit(.5+p.x*6)
        return {'Pelvis':1-t,'UpperLeg.L':t*f,'UpperLeg.R':t*(1-f)}
    B.stack([(z,0,0,x,y) for z,x,y in sections],cloth,bodyweights,warp=hem)
    B.stack([(1.217,0,0,.085,.079),(1.235,0,0,.081,.077),(1.257,0,0,.077,.073),(1.261,0,0,.069,.067)],teal,'Chest')
    for z,r in [(1.253,.0775),(1.227,.083)]:
        B.sweep([(r*cos(a),.95*r*sin(a),z) for a in [j*2*pi/32 for j in range(33)]],.0025,gold,'Chest',5,Z)
    def placket(x,z):
        y=sample(sections,z)[1] if z<1.226 else .078-(z-1.226)*.13
        return (x,-y-.004,z)
    for s in [-1,1]:
        for dx,r in [(.006,.0018),(.025,.0026)]:
            B.sweep([placket(dx*s,z) for z in [1.257,1.232,1.218,1.197,1.173,1.115,1.06]]+[placket(0,1.06-dx*.7)],r,gold,chest,5)
        for j in range(9):
            z=1.07+j*.0206
            pts=[placket(s*.0155+x,z+dz) for x,dz in [(-.006,0),(0,-.008),(.006,0),(0,.008)]]
            B.grid([pts,[placket(s*.0155+x,z+dz) for x,dz in [(-.002,0),(0,-.003),(.002,0),(0,.003)]]],gold,chest,True)
    for s,l in sides:
        upper='UpperArm.'+l;fore='Forearm.'+l
        def sleeve(p,i,j):
            if p.z>1.154:return lerp(upper,'Chest',min((p.z-1.154)*10,limit((.224-abs(p.x))/.085)))
            return lerp(fore,upper,(p.z-.90)/.118)
        cuff=[(.765,.279,-.033,.053),(.775,.279,-.033,.055),(.804,.275,-.029,.056),(.815,.273,-.027,.061),(.846,.269,-.025,.064),(.895,.257,-.014,.066),(.931,.251,-.006,.069),(.945,.25,-.004,.065),(.962,.248,0,.069),(.982,.242,0,.070),(1.04,.224,.001,.068),(1.13,.198,0,.074),(1.167,.177,0,.074),(1.188,.165,0,.064),(1.198,.155,0,.042)]
        def fold(p,a,j):
            p.z+=.006*cos(a*2+j)*(.1 if j<3 or j>10 else 1)
            return p
        B.stack([(z,s*x,y,r*.96,r*1.06) for z,x,y,r in cuff],lambda p,i,j:tint('0E4A41','1C7260',.57+.14*cos(i*2+j)-(.32 if j in [0,2,7] else 0)),sleeve,Nl,fold)
        for z,r in [(.774,.055),(.796,.056)]:
            B.sweep([(s*(.279-(z-.775)*.13)+r*cos(a),-.032+r*1.09*sin(a),z) for a in [j*2*pi/24 for j in range(25)]],.0024,gold,fore,5,Z)
        if not eco:
            B.sweep([(s*.277+.057*cos(a),-.031+.062*sin(a),.785+.007*(-1)**j) for j,a in enumerate([j*2*pi/32 for j in range(33)])],.0016,'E2AA54',fore,4,Z)
        def pants(p,i,j):return lerp('Shin.'+l,'UpperLeg.'+l,(p.z-.378)/.115)
        tr=[(.149,.064),(.154,.071),(.184,.071),(.19,.068),(.196,.075),(.224,.078),(.25,.071),(.29,.081),(.379,.084),(.399,.078),(.414,.088),(.445,.085),(.475,.093),(.53,.087),(.65,.088),(.73,.081),(.805,.070)]
        def trouser(p,a,j):
            p.z+=.014*sin(2*a+.75*j)*limit((p.z-.185)*14)
            return p
        B.stack([(z,s*(.11-.023*z),-.016*g(0,z-.43,.2,.15),r,r*1.08) for z,r in tr],lambda p,i,j:tint('4B2A21','946044',.33+.18*sin(3*i+j)+(.4 if j in (1,2) else -.2 if j in (3,9) else .08)),pants,Nl,trouser)
        foot='Foot.'+l
        B.stack([(.082,s*.107,0,.048,.048),(.16,s*.107,0,.049,.049)],'F6DDB7','Shin.'+l,12)
        center=V((s*.107,0,0));turn=rz(s*7)
        def shoe(p,a,j):
            p.x*=1-.078*sin(a)
            return center+turn@p
        rows=[(.003,-.05,.066,.134),(.008,-.05,.072,.139),(.022,-.05,.073,.14),(.034,-.05,.073,.14),(.04,-.05,.07,.138),(.065,-.049,.069,.133),(.077,-.047,.068,.127),(.088,-.034,.064,.11),(.108,-.009,.061,.078),(.122,.001,.058,.067),(.128,.002,.053,.06)]
        B.stack([(z,0,y,r,w) for z,y,r,w in rows],lambda p,i,j:('B47946' if j<2 else 'FFEACB' if j<4 else 'D0A982' if j==4 else teal if p.y>.042 and j>=7 else 'FCE7C5'),foot,Nl,shoe)
        for j in range(4):
            pts=[center+turn@V((x,-.132+.018*j,.094+.0068*j-.003*(x/.032)**2)) for x in [-.033,0,.033]]
            B.sweep(pts,.004,'FFF9E7',foot,6,Z)
        if not eco:
            for side in [-1,1]:
                B.sweep([center+turn@V((side*x,y,z)) for x,y,z in [(.069,-.078,.042),(.070,-.064,.066),(.066,-.053,.079),(.061,-.035,.095),(.054,-.031,.11)]],.0025,'C69B6B',foot,5,Z)
sides=[(-1,'R'),(1,'L')]
digits=['Index','Middle','Ring','Little','Thumb']
def armature():
    defs=[('Root',(0,0,0),(0,0,.3),None),('Pelvis',(0,0,.775),(0,0,.94),'Root'),('Chest',(0,0,.94),(0,0,1.205),'Pelvis'),('Neck',(0,0,1.205),(0,0,1.34),'Chest'),('Head',(0,0,1.34),(0,0,1.62),'Neck')]
    for s,l in sides:
        wrist=V((s*.28,-.034,.764));turn=rz(-s*68)
        def hand(x,y,d):return wrist+turn@V((s*x,y,-d))
        shoulder=(s*.177,0,1.149);elbow=(s*.248,0,.96)
        knee=(s*.102,-.016,.43);ankle=(s*.107,0,.105)
        defs.extend([('UpperArm.'+l,shoulder,elbow,'Chest'),('Forearm.'+l,elbow,wrist,'UpperArm.'+l),('Hand.'+l,wrist,hand(0,0,.085),'Forearm.'+l),('UpperLeg.'+l,(s*.09,0,.782),knee,'Pelvis'),('Shin.'+l,knee,ankle,'UpperLeg.'+l),('Foot.'+l,ankle,(s*.109,-.132,.045),'Shin.'+l)])
        palm=[(-.015,.032,.026),(0,.029,.024),(.024,.035,.024),(.047,.043,.025),(.073,.045,.023),(.085,.043,.018),(.094,.034,.011)]
        B.stack([(-d,0,0,w,h) for d,w,h in palm[::-1]],lambda p,i,j:tint(skin,rosy,.27 if j<3 else .1),'Hand.'+l,14 if eco else 18,lambda p,a,j:wrist+turn@p)
        for i,digit in enumerate(digits):
            x=[.032,.011,-.011,-.031,.020][i];start=[.08,.083,.082,.078,.021][i]
            le=[.078,.086,.079,.063,.076][i];w=[.0117,.012,.0115,.01025,.014][i]
            dx=[.010,.002,-.007,-.017,.055][i]
            def at(t):
                if i==4:return hand(x+dx*(1-(1-t)**1.35),-.002-.029*t,start+le*.96*t)
                return hand(x+dx*t,-.003*t-.013*t*t,start+le*t)
            a=digit+'Base.'+l;b=digit+'Tip.'+l
            defs.extend([(a,at(0),at(.50),'Hand.'+l),(b,at(.5),at(1),a)])
            ts=[0,.18,.40,.52,.78,.91,1] if eco else [0,.12,.26,.44,.52,.63,.76,.87,.94,.984,1]
            def weight(p,k,j):
                t=ts[j]
                return lerp('Hand.'+l,a,t/.19) if t<.19 else lerp(a,b,(t-.38)/.23)
            B.sweep([at(t) for t in ts],[w*sample([(0,1.20),(.21,1.24 if i==4 else .96),(.45,.9),(.5,.94),(.7,.84),(.85,.8),(.94,.65),(.984,.42),(1,.08)],t)[0] for t in ts],lambda p,k,j:tint(skin,'E08965',.1+ts[j]*.4),weight,n=7 if eco else 8,guide=turn@V(Y))
            if not eco:B.ball(at(.844)+turn@V((0,w*.77,0)),(w*.54,.0016,w*.70),'F5BC9E',b,7,4,rotate=turn@ry(-s*dx*800)@rx(-15))
    arm=bpy.data.armatures.new('Kamil Skeleton')
    rig=bpy.data.objects.new('Kamil Rig',arm);bpy.context.collection.objects.link(rig)
    bpy.context.view_layer.objects.active=rig;rig.select_set(True);bpy.ops.object.mode_set(mode='EDIT')
    for name,p,q,parent in defs:
        b=arm.edit_bones.new(name);b.head=p;b.tail=q
        if parent:b.parent=arm.edit_bones[parent]
    bpy.ops.object.mode_set(mode='OBJECT')
    return rig
def pose(rig,name='Idle',u=0):
    t=u*pi*2;ang={};loc=0
    if name=='Idle':ang={'Head':ry(-3+1.4*sin(t))@rz(-3*cos(t)),'Chest':rx(.6+sin(t)*1.2)@ry(1)}
    elif name=='Wave':
        f=limit(min(u,1-u)*5);d=sin((u-.25)*8*pi)
        ang={'Chest':rz(4*f)@ry(-3*f),'Head':ry(8*f)@rz(-5*f),'UpperArm.R':rx(-26*f)@ry(45*f),'Forearm.R':ry((108+d*8)*f)@rx(-7*f),'Hand.R':ry((23+d*13)*f)@rz(-68*f)}
    elif name=='Walk':ang={'Chest':rz(-5*cos(t))@rx(4),'Head':rx(-3)@rz(4*cos(t)),'Pelvis':rz(4*cos(t))}
    for s,l in sides:
        if name=='Walk':
            p=s*cos(t);bend=32*max(0,-s*sin(t))
            ang['UpperLeg.'+l]=rx(-21*p-.46*bend);ang['Shin.'+l]=rx(bend);ang['Foot.'+l]=rx(12*p-.38*bend)
            ang['UpperArm.'+l]=rx(21*p);ang['Forearm.'+l]=rx(-9+4*p)
        if name=='Idle':ang['UpperArm.'+l]=rx(2*s*sin(t)+2)@ry(s*(1.6+s*sin(t)))
        curl=1-limit(min(u,1-u)*5) if l=='R' and name=='Wave' else 1
        for i,digit in enumerate(digits):
            for phase,amount in [('Base',6+2*i),('Tip',11+3*i)]:
                turn=rz(-s*68)
                ang[digit+phase+'.'+l]=turn@rx(-amount*curl*(.48 if i==4 else 1))@turn.inverted()
    if name=='Walk':
        # Evaluate both soles for each pose before baking root height.
        bottom=10
        for s,l in sides:
            a=V((s*.09,0,.782));k=V((s*.102,-.016,.43));f=V((s*.107,0,.105))
            up=ang['UpperLeg.'+l];lo=up@ang['Shin.'+l]
            ankle=a+up@(k-a)+lo@(f-k);shoe=lo@ang['Foot.'+l]@rz(s*7)
            for j in range(Nl):
                a=2*pi*j/Nl
                pt=ankle+shoe@V((.066*cos(a)*(1-.078*sin(a)),-.05+.134*sin(a),-.102))
                bottom=min(bottom,pt.z)
        loc=.003-bottom
    if name in ('Wave','Idle'):
        ang.update({'UpperLeg.R':rx(-5)@ry(1.3),'Shin.R':rx(4),'Foot.R':rx(1)@ry(-1.3),'UpperLeg.L':ry(-1.3),'Foot.L':ry(1.3)})
    for b in rig.pose.bones:
        rot=b.bone.matrix_local.to_quaternion();q=rot.inverted()@ang.get(b.name,Quaternion())@rot
        if q.w<0:q.negate()
        b.rotation_mode='QUATERNION';b.rotation_quaternion=q
        if b.name=='Root':b.location=(0,loc,0)
def animate(rig):
    rig.animation_data_create()
    for name,frames,step in [('Idle',72,9),('Walk',24,1),('Wave',60,3)]:
        action=bpy.data.actions.new(name);rig.animation_data.action=action;action.use_fake_user=True
        for i in range(0,frames+1,step):
            pose(rig,name,i/frames)
            for b in rig.pose.bones:
                b.keyframe_insert(data_path='rotation_quaternion',frame=i+1,group=b.name)
                if b.name=='Root':b.keyframe_insert(data_path='location',frame=i+1,group=b.name)
        track=rig.animation_data.nla_tracks.new();track.name=name;strip=track.strips.new(name,1,action);strip.name=name
        rig.animation_data.action=None;track.mute=True
    pose(rig,'Rest');bpy.context.scene.frame_set(1)
for eco in [False,True]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    Ns=20 if eco else 26;Nl=12 if eco else 16
    B=Surface('Body');F=Surface('Face')
    rig=armature();portrait();haircap();clothes()
    body=B.make(rig);face=F.make(rig)
    sc=bpy.context.scene;sc.render.fps=24;sc.frame_start=1;sc.frame_end=73
    animate(rig);bpy.context.preferences.filepaths.save_version=0
    bpy.context.view_layer.objects.active=rig
    for o in (rig,body,face):o.select_set(True)
    if not eco:bpy.ops.wm.save_as_mainfile(filepath=str(root/'models/zayd.blend'))
    for tr in rig.animation_data.nla_tracks:tr.mute=False
    out=root/'public/models'/('zayd-'+('eco' if eco else 'detail')+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',use_selection=True,export_yup=True,export_animations=True,export_animation_mode='NLA_TRACKS',export_frame_range=False,export_force_sampling=True,export_skins=True,export_morph=True,export_morph_normal=False,export_morph_tangent=False,export_materials='EXPORT',export_vertex_color='MATERIAL',export_texcoords=False,export_normals=True)
    print(out,out.stat().st_size,sum(len(p.vertices)-2 for o in (body,face) for p in o.data.polygons))
