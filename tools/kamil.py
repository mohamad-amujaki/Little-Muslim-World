"""Little Muslim World • Kamil 0.9.4. Blender 4.3, -Y front, +Z up."""
from math import sin,cos,exp,pi,sqrt,radians
from mathutils import Vector as V,Quaternion
import bpy,sys
from pathlib import Path
root=Path.cwd()
character='kamil'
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
        self.name=name;self.vertices=[];self.faces=[];self.colors=[];self.w=[];self.keys={k:[] for k in ('Blink','Smile','Surprise','LookLeft','LookRight','BrowLift','Laugh')} if name=='Face' else {}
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
    def sweep(self,points,r,c,b='Head',n=7,guide=Y,flat=1,morph=None,rib=None):
        pts=list(map(V,points));rows=[];vec=V(guide)
        for j,p in enumerate(pts):
            axis=(pts[min(len(pts)-1,j+1)]-pts[max(0,j-1)]).normalized()
            side=axis.cross(vec)
            if side.length<.00001:side=axis.cross(V(X))
            side.normalize();vec=side.cross(axis).normalized()
            size=r[j] if isinstance(r,list) else r
            rows.append([p+size*(rib(i,j,n) if rib else 1)*(side*cos(2*pi*i/n)+flat*vec*sin(2*pi*i/n)) for i in range(n)])
        self.grid(rows,c,b,True,True,morph=morph)
    def make(self,rig):
        m=bpy.data.meshes.new(character.title()+' '+self.name);m.from_pydata(self.vertices,[],self.faces);m.update()
        obj=bpy.data.objects.new(m.name,m);bpy.context.collection.objects.link(obj)
        vc=m.color_attributes.new(name='Palette',type='BYTE_COLOR',domain='POINT')
        for i,c in enumerate(self.colors):vc.data[i].color_srgb=(*c,1.)
        for f in m.polygons:f.use_smooth=True
        material=bpy.data.materials.new(m.name);material.use_nodes=True
        nt=material.node_tree;bs=nt.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.58 if self.keys else .76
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
skin='CD8458';rosy='D97B5B';hair='39211B';gold='DCAB59';teal='116052'
profile=[(1.312,.018,.109,-.089),(1.319,.04,.126,-.057),(1.332,.070,.141,.03),(1.35,.096,.146,.072),(1.38,.124,.147,.112),(1.408,.14,.148,.142),(1.43,.147,.149,.16),(1.46,.148,.151,.174),(1.485,.15,.157,.178),(1.522,.151,.155,.175),(1.56,.146,.144,.167),(1.59,.131,.125,.149),(1.62,.1,.094,.121),(1.64,.054,.042,.07),(1.648,.004,-.008,.017)]
def g(x,z,w,h):return exp(-((x/w)**2+(z/h)**2))
def depth(x,z):
    u,d,rear=sample(profile,z);a=abs(x);t=min(1,a/u)
    base=(d+rear)*.5*sqrt(max(0,1-t*t))+(d-rear)*.5
    return base+(.012*g(a-.080,z-1.413,.044,.028)-.005*g(a-.061,z-1.462,.041,.019)+.008*g(x,z-1.37,.067,.023)+.014*g(x,z-1.448,.016,.047)+.024*g(x,z-1.416,.022,.017)+.010*g(a-.019,z-1.412,.009,.008)+.004*g(x,z-1.333,.042,.011))*(1-t**8)
def portrait():
    n=32 if eco else 46
    zs=[1.314,1.319,1.325,1.332,1.34,1.35,1.36,1.37,1.38,1.393,1.4,1.405,1.41,1.415,1.42,1.426,1.433,1.445,1.46,1.473,1.485,1.504,1.522,1.56,1.59,1.62,1.64,1.648]
    def headrow(z):
        u,d,rear=sample(profile,z);row=[]
        for i in range(n+1):
            q=i*2/n-1;x=u*sin(q*pi*.5)*(.55+.45*abs(q))
            row.append((x,-depth(x,z),z))
        for i in range(1,14):
            a=pi*i/14;row.append((u*cos(a),.5*(rear-d+(d+rear)*sin(a)),z))
        return row
    def complexion(p,i,j):
        x,y,z=p;a=abs(x);c=tint('AD5F3E' if character=='maryam' else 'AB5A3D','E2A069' if character=='maryam' else 'DF9462',.5-y*3)
        if y<0:
            c=tint(c,'DB6A4C',.65*g(a-.094,z-1.418,.04,.024)+.45*g(x,z-1.417,.025,.017))
            c=tint(c,'B45743',.45*g(x,z-1.403,.024,.006)+.5*g(a-.06,z-1.48,.046,.022))
            c=tint(c,'B54C39',.38*g(x,z-1.369,.045,.012))
            c=tint(c,'FFBF88',.44*g(x,z-1.421,.012,.009)+.25*g(a-.082,z-1.429,.032,.014)+.21*g(x,z-1.337,.029,.01))
            c=tint(c,'A14D3B',.24*g(a-.058,z-1.452,.033,.02))
        return tint(c,'7D3929',.48*limit((z-1.505)*18))
    def cheeks(p,i,j,k):
        # Smile lifts cheek pads. Laugh also lowers the chin without moving the eyes.
        if p.y>-.035 or k not in ('Smile','Laugh','Surprise'):return p
        x,y,z=p
        lift=g(abs(x)-.078,z-1.410,.032,.019)*(1 if k=='Smile' else 1.5 if k=='Laugh' else 0)
        jaw=g(x,z-1.320,.067,.022)*(.011 if k=='Laugh' else .006 if k=='Surprise' else 0)
        return V((x,y-.003*lift,z+.0045*lift-jaw))
    F.grid([headrow(z) for z in zs],complexion,'Head',True,True,morph=cheeks)
    if not eco and character=='kamil':
        # Tiny, softly toned cheek freckles follow the same deform as the skin.
        for x,z,r in [(-.068,1.429,.0014),(-.088,1.425,.001),(-.078,1.421,.0015),(.074,1.425,.0016),(.088,1.429,.0012),(.083,1.420,.0013)]:
            F.ball((x,-depth(x,z)-.00045,z),(r,.001,r),'BD694B','Head',6,3,cheeks)
    for s in [-1,1]:
        if character=='kamil':
            B.ball((s*.149,-.007,1.426),(.025,.021,.039),'CA7754','Head',12,8)
            B.ball((s*.155,-.023,1.427),(.013,.007,.024),'BC664F','Head',10,6)
            B.ball((s*.152,-.029,1.418),(.007,.004,.012),'DF845C','Head',8,5)
        B.ball((s*.012,-depth(.012,1.408),1.408),(.0047,.002,.0023),'884132','Head',8,4,rotate=ry(s*16))
        eye(s)
    mouth()
def panel(fn,n,m,co,flip=False):
    F.grid([[fn(2*i/n-1,j/m,'') for i in range(n+1)] for j in range(m+1)],co,'Head',flip=flip,morph=lambda p,i,j,k:fn(2*i/n-1,j/m,k))
def eye(s):
    cx=.058;cz=1.458;w=.0375 if character=='maryam' else .036
    def eyept(t,f,k='',push=0):
        x=s*(cx+w*t);a=max(.002,1-t*t)**.72
        line=cz+.0022*t;lo=line-(.0162 if character=='maryam' else .014)*a;hi=line+(.0225 if character=='maryam' else .0195)*a*(1-.10*t)
        if k=='Blink':lo=hi=line-.004*a
        if k=='Smile':lo+=.0045*a;hi-=.0015*a
        if k=='Laugh':lo=line+.005*a;hi=line+.009*a
        if k=='Surprise':lo-=.005*a;hi+=.007*a
        z=mix(lo,hi,f)
        return V((x,-depth(x,z)-.002-(.0002 if k=="Blink" else .0083)*a*4*f*(1-f)-push,z))
    n=12 if eco else 16
    panel(eyept,n,6,lambda p,i,j:tint('FFF8EB','BA9A85',.43*(j/6)**5),s<0)
    def glance(k):return s*{'LookLeft':-.23,'LookRight':.23}.get(k,0)
    def iris(t,f,k):
        u=t;t=t*.51-.025+glance(k)
        a=eyept(t,0,k).z;h=eyept(t,1,k).z-a
        dz=sqrt(max(.000001,.0174**2-(u*.0174)**2))
        z=mix(max(a,cz+.002-dz),min(a+h,cz+.002+dz),f)
        return eyept(t,limit((z-a)/max(.00001,h)),k,-.001 if k=='Blink' else .00155)
    def iriscolor(p,i,j):
        r=sqrt((abs(p.x)-cx+.025*w)**2+(p.z-cz-.003)**2)/.0174
        c=tint('B67738','48271D',limit((p.z-cz+.011)*40))
        c=tint(c,'C48C51',.21*(.5+.5*cos(19*i+3*j))*limit((r-.44)*3))
        return tint(c,'221519',max(limit((.68-r)*12),limit((r-.84)*10)))
    panel(iris,12 if eco else 16,9,iriscolor,s<0)
    for u,f,r in [(-.025-s*.13,.73,.0026),(-.025+s*.15,.29,.0011)]:
        center=eyept(u,f,'',.0019)
        def flash(p,i,j,k):return eyept(u+glance(k),f,k,.0019)+(p-center)*(.01 if k=='Blink' else .3 if k=='Laugh' else 1)
        F.ball(center,(r,.0017,r),'FFFEF4','Head',8,4,flash)
    for upper in [True,False]:
        def edge(t,f,k):
            a=max(.001,1-t*t)**.48;p=eyept(t,int(upper),k,.0015)
            p.z+=a*((f if upper else 1-f)-.24)*(.0038 if upper else -.0020)
            return p
        panel(edge,n,1,'4A2921' if upper else 'A96048',s<0)
    def crease(t,f,k):
        q=eyept(.9*t,1,k)
        q.z+=(.008+.0016*f)*max(.01,1-t*t)**.5
        q.y=-depth(q.x,q.z)-.0014
        return q
    panel(crease,n,1,lambda p,i,j:tint('9D543D','D9885C',.25+.65*j),s<0)
    def brow(t,f,k):
        x=s*(.063+t*.041);a=max(.002,1-t*t)**.42
        z=1.490+(.012 if character=='maryam' else .009)*(1-t*t)-.005*t+.002*s+a*(f-.5)*(.009 if character=='maryam' else .012)*(1-.37*t)
        z+={'Smile':.003,'Surprise':.010,'Laugh':.004,'BrowLift':(.011 if s==1 else -.0015)*(1-.45*t),'Blink':-.002}.get(k,0)
        return V((x,-depth(x,z)-.003-.002*a*sin(f*pi),z))
    panel(brow,12,3,lambda p,i,j:tint('321D19','613624',j*.18),s<0)
def mouth():
    n=18 if eco else 28
    def pt(t,f,k,push):
        width,high,curve,z0={'Smile':(.049,.019,.014,1.372),'Laugh':(.054,.036,.016,1.369),'Surprise':(.024,.033,.003,1.366)}.get(k,(.038,.002,.006,1.374))
        if character=='maryam':width*=.86;high*=.87;curve*=.90
        x=width*t;a=max(.001,1-t*t)**.85;z=z0+curve*t*t+(f-.5)*high*a+t*.0025
        return V((x,-depth(x,z)-.0024-push,z))
    panel(lambda t,f,k:pt(t,f,k,0),n,3,'632623')
    panel(lambda t,f,k:pt(.84*t,.47+f*.53+.035*(1-f)*cos(6*pi*t),k,.001 if k in ('Smile','Laugh') else (-.007 if k=='Surprise' else .0001)),n,2,lambda p,i,j:tint('FFFAE7','C48768',.18*j+.17*max(0,cos(6*pi*(2*i/n-1)))**6))
    panel(lambda t,f,k:pt(t*.69,.26*f*(1-t*t),k,.0008),n,2,'D6655D')
    for up in (True,False):
        def lip(t,f,k):
            a=max(.001,1-t*t)**.66;p=pt(t,int(up),k,.0008)
            p.z+=a*((f if up else f-1)*(.0037 if up else .006));p.y-=a*.002*sin(f*pi)
            return p
        panel(lip,n,3,lambda p,i,j:tint('A74A38' if up else 'ED8861',skin,(j/3 if up else 1-j/3)**2))
def haircap():
    B.stack([(1.396,0,.098,.087,.06),(1.434,0,.084,.138,.1),(1.48,0,.063,.163,.13),(1.524,0,.025,.161,.166),(1.56,0,.009,.161,.169),(1.62,0,.009,.116,.125)],'311D1A')
    def lock(points,r,guide,c):
        pts=path(points,2 if eco else 3);N=len(pts)-1
        radii=[r*(.023+.977*sin(pi*(.17+.83*i/N))**.78)*(1-.25*i/N) for i in range(N+1)]
        n=7 if eco else (18 if guide==(0,-1,0) else 8)
        def color(v,i,j):
            a=2*pi*i/n
            # Subtle strand-aligned color bands instead of separate bright wires.
            glint=(.08+.17*max(0,sin(a))**2)*(.5+.5*sin(pi*j/N))
            band=.5+.5*cos(2*pi*i/3+.18*j)
            tone=tint(c,'9A6948',glint+.095*band)
            return tint(tone,'2A1715',.14*(1-band))
        def rib(i,j,n):
            # Fine longitudinal grooves sculpted into the front locks; no overlay
            # strips or material/texture downloads.
            return 1+.055*cos(2*pi*i/3+.18*j)*sin(pi*j/N)**.7
        B.sweep(pts,radii,color,n=n,guide=guide,flat=.74,rib=rib if not eco and guide==(0,-1,0) else None)
    for i in range(9 if not eco else 8):
        a=pi*i/(8 if not eco else 7);u=cos(a);v=sin(a)
        lock([(u*.128,.025+v*.125,1.575),(u*.146,.028+v*.143,1.51),(u*.148-.011,.045+v*.137,1.46),(u*.125-.022,.053+v*.110,1.406+.015*cos(i*1.8)),(u*.102-.019,.054+v*.098,1.406)],.052 if eco else .050,(u,v,0),'37201A')
    for s in [-1,1]:
        for i in range(3):
            y=-.068+.049*i;z=1.548+.015*i
            lock([(s*.128,y,z+.015),(s*.151,y-.011,z-.026),(s*.163,y+.021,z-.061),(s*.175,y+.052,z-.037)],.037,(s,0,0),'42251C')
        lock([(s*.11,-.087,1.56),(s*.139,-.08,1.515),(s*.146,-.061,1.47),(s*.151,-.042,1.443)],.028,(s,-.7,0),hair)
    for i,(x,z,a,w) in enumerate([(-.065,1.501,-.085,.030),(-.026,1.522,-.108,.028),(.020,1.520,-.122,.033),(.043,1.534,-.092,.027),(.042,1.521,.099,.029),(.088,1.512,.074,.028)]):
        def p(f,h):return (x+a*f,-.172+.085*((x+a*f)/.16)**2,h)
        lock([(x,p(0,0)[1]+.039,1.573),p(.21,1.55),p(.56,z+.008),p(.90,z+.006),p(1.13,z+.021)],w,(0,-1,0),'39201A' if i%2 else '47271D')
    for s in [-1,1]:
        lock([(s*.102,-.092,1.545),(s*.133,-.11,1.511),(s*.152,-.083,1.475),(s*.16,-.061,1.485),(s*.167,-.061,1.499)],.022,(s,-1,0),'38211B')
        lock([(s*.072,-.121,1.547),(s*.097,-.14,1.532),(s*.132,-.118,1.503),(s*.16,-.107,1.506),(s*.17,-.102,1.521)],.022,(s,-1,0),'4D2B1D')
    def cap(p,a,i):
        p.z+=.076*p.x-.136*(p.y-.01)
        p.y-=.009*max(0,-sin(a))**2*limit((1.613-p.z)*20)
        return p
    rings=[(1.537,.164),(1.539,.171),(1.546,.173),(1.595,.169),(1.607,.164),(1.625,.147),(1.645,.119),(1.662,.081),(1.67,.04),(1.672,.002)]
    B.stack([(z,0,.01,r,r*1.055) for z,r in rings],lambda p,i,j:tint('FFECCD','CBA578',.65 if j==0 else .1),'Head',32 if eco else 56,cap)
    def point(a,z,off=.002):
        r=sample(rings,z)[0]+off
        return cap(V((r*cos(a),.01+1.055*r*sin(a),z)),a,0)
    for z,r,c in [(1.547,.0023,'CA914D'),(1.593,.0023,'CB9147'),(1.6,.003,'FFEDCE')]:
        B.sweep([point(2*pi*i/40,z) for i in range(41)],r,c,n=5,guide=Z)
    for i in range(24):
        a=2*pi*i/24
        def diamond(scale):return [point(a+scale*t,1.57+scale*z,.0028) for t,z in [(-.121,0),(0,-.018),(.121,0),(0,.018)]]
        B.grid([diamond(1),diamond(.70)],'CC914F','Head',True)
        if not eco:B.grid([diamond(.36),diamond(.04)],'DCAB62','Head',True)
def clothes():
    maryam=character=='maryam'
    dark,light=('B65D45','EE9976') if maryam else ('063D34','196755')
    chest=lambda p,i,j:lerp('Pelvis','Chest',(p.z-.796)/.24)
    B.stack([(1.18,0,0,.069,.063),(1.268,0,0,.053,.056),(1.36,0,0,.061,.064),(1.395,0,0,.072,.08)],lambda p,i,j:tint(skin,'995436',.22+.6*j/3),'Neck')
    lower=[(.609,.198,.151),(.616,.2,.153),(.63,.198,.152),(.69,.19,.15),(.76,.179,.14),(.823,.173,.13),(.856,.169,.125),(.871,.169,.126),(.891,.164,.121),(.913,.163,.117),(.93,.161,.116),(.953,.158,.114),(.97,.157,.116),(.993,.156,.114),(1.020,.155,.115)]
    if maryam:
        lower=[(.263,.307,.228),(.271,.315,.235),(.281,.315,.235),(.304,.308,.231),(.331,.300,.225),(.342,.296,.222),(.355,.291,.219),(.375,.286,.214),(.43,.273,.207),(.53,.248,.192),(.64,.227,.164),(.74,.199,.144),(.82,.181,.13),(.89,.167,.119),(.95,.158,.114),(1.02,.155,.115)]
    armhole=[(1.046,.156,.117),(1.12,.165,.120),(1.197,.147,.103)]
    if not eco:armhole=[armhole[0],(1.069,.161,.118),armhole[1],(1.17,.159,.112),armhole[2]]
    sections=lower+armhole+[(1.218,.117,.087),(1.231,.077,.07)]
    def hem(p,a,i):
        z=p.z
        if maryam:
            f=limit((1.01-z)/.67)
            d=1+f*(.043*cos(10*a+.8*z)+.023*sin(6*a-2*z)+.012*cos(15*a+z))
            p.x*=d;p.y*=d
            p.z+=.012*f*cos(6*a+.3)+.006*f*sin(3*a)
            return p
        d=1+.028*sin(9*a+z*6)*limit((1-z)*4)+.02*cos(6*a-z*6)
        # Bias-cut folds across the abdomen, side drape and a double hem.
        fold=.076*sin(85*(z+.25*p.x)+.55)*exp(-((z-.912)/.081)**2)
        d+=fold*(.25+.75*abs(sin(a)))+.016*sin(13*a+5*z)*limit((.89-z)*9)
        p.x*=d*(1+.09*limit((.956-z)*6));p.y*=d*(1+(.10+.12*abs(cos(a)))*limit((.965-z)*7))
        p.z+=.021*cos(a*2)*limit((.79-z)*7)+.006*sin(3*a)*limit((.84-z)*6)
        p.z+=.019*sin(a+.8)*exp(-((z-.91)/.126)**2)
        return p
    def cloth(p,i,j):
        a=i*2*pi/Ns
        strength=.49+.21*cos(9*a+p.z*6)+.17*sin(79*(p.z+.22*p.x))*exp(-((p.z-.912)/.115)**2)
        if maryam:
            if j<=6:
                palette=['92598F','AB72A6','D5A7CD','A66CA5','AD78AF','F5D5B0','E8A183']
                return tint(palette[j],'754C79',.12+.12*cos(a*10))
            return tint(dark,light,.64+.23*cos(10*a+p.z))
        return tint(dark,light,strength if j else .06)
    def bodyweights(p,i,j):
        if p.z>.80:return chest(p,i,j)
        t=limit((.80-p.z)*4.3);f=limit(.5+p.x*6)
        if maryam:t*=.55;f=limit(.5+p.x*3.3)
        return {'Pelvis':1-t,'UpperLeg.L':t*f,'UpperLeg.R':t*(1-f)}
    first=len(B.vertices);faceStart=len(B.faces)
    B.stack([(z,0,0,x,y) for z,x,y in sections],cloth,bodyweights,warp=hem)
    low=len(lower);high=low+len(armhole)-1
    def remove_armhole(face):
        j,i=divmod(face[0]-first,Ns);i%=Ns//2
        return len(face)==4 and low<=j<high and (i<2 or i>=Ns//2-2)
    B.faces[faceStart:]=[f for f in B.faces[faceStart:] if not remove_armhole(f)]
    def connect(s,upper):
        # Traverse each torso opening from crown toward the back.
        def index(j,i):return first+j*Ns+((0 if s==1 else Ns//2)+i)%Ns
        loop=[index(high,i) for i in range(2)]+[index(j,2) for j in range(high,low,-1)]+[index(low,i) for i in range(2,-2,-1)]+[index(j,-2) for j in range(low,high)]+[index(high,i) for i in (-2,-1)]
        assert len(loop)==Nl
        last=len(B.vertices)-Nl
        B.faces.pop() # replace the sleeve cap with shared vertices
        for k,v in enumerate(loop):
            a=2*pi*k/Nl;u=cos(a);v0=sin(a);q=B.vertices[v]
            q.x=s*(.146+.003*u-.023*v0*v0)
            q.y=s*.082*v0
            q.z=1.121+.079*u
            B.w[v]=lerp('Chest',upper,.16-.095*u)
            B.colors[v]=tint(dark,light,.53+.23*u) if maryam else tint('093D34','165A4B',.53+.23*u)
        # A rounded shoulder crown and tighter inside radius through the armpit.
        rows=[]
        for j in range(3):
            row=[]
            for i in range(Nl):
                a=2*pi*i/Nl;u=s*cos(a)
                if j==0: x,z,r=.195+.060*u,1.084+.054*u,.079
                elif j==1: x,z,r=.188+.049*u,1.102+.071*u,.081
                else: x,z,r=.170+.024*u,1.118+.078*u,.082
                row.append((s*x,r*sin(a),z))
            rows.append(row)
        B.grid(rows,lambda p,i,j:tint(dark,light,.56+.13*cos(i*6)) if maryam else tint('083F36','196452',.56+.13*cos(i*6)),lambda p,i,j:lerp('Chest',upper,[.87,.68,.44][j]-.075*s*cos(2*pi*i/Nl)),True)
        for i in range(Nl):
            h=(i+1)%Nl
            B.faces.append((last+i,last+h,last+Nl+h,last+Nl+i))
            k=(i if s==1 else i-Nl//2)%Nl
            B.faces.append((last+3*Nl+i,last+3*Nl+h,loop[(k+1)%Nl],loop[k]))
    if not maryam:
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
        cuff=[(.765,.279,-.033,.053),(.775,.279,-.033,.055),(.804,.275,-.029,.056),(.815,.273,-.027,.061),(.839,.269,-.025,.063),(.857,.265,-.020,.059),(.883,.261,-.015,.065),(.899,.257,-.01,.064),(.917,.254,-.009,.06),(.934,.25,-.006,.068),(.949,.248,-.004,.062),(.965,.245,0,.069),(.989,.239,0,.067),(1.030,.219,.001,.068)]
        def fold(p,a,j):
            t=limit((p.z-.800)*24)*limit((1.05-p.z)*14)
            p.z+=t*(.009*sin(a*2+j*.6)+.008*cos(a))+.02*s*cos(a)*limit((p.z-.985)*24)
            p.y+=t*.004*sin(3*a+.6*j)
            return p
        B.stack([(z,s*x,y,r*.96,r*1.06) for z,x,y,r in cuff],lambda p,i,j:(tint('A574AE','D8B1D5',.48+.18*cos(i)) if maryam and j<3 else tint(dark,light,.57+.12*cos(i*2+j)-(.18 if j in [2,5,8,10] else 0))) if maryam else tint('073A32','196958',.57+.12*cos(i*2+j)-(.31 if j in [0,2,5,8,10] else 0)),sleeve,Nl,fold)
        connect(s,upper)
        for z,r in [(.774,.055),(.796,.056)]:
            B.sweep([(s*(.279-(z-.775)*.13)+r*cos(a),-.032+r*1.09*sin(a),z) for a in [j*2*pi/24 for j in range(25)]],.0024,'F6D2AA' if maryam else gold,fore,5,Z)
        if not eco:
            B.sweep([(s*.277+.057*cos(a),-.031+.062*sin(a),.785+.007*(-1)**j) for j,a in enumerate([j*2*pi/32 for j in range(33)])],.0016,'F3CDAA' if maryam else 'E2AA54',fore,4,Z)
        def pants(p,i,j):return lerp('Shin.'+l,'UpperLeg.'+l,(p.z-.378)/.115)
        tr=[(.149,.064),(.154,.071),(.184,.071),(.19,.068),(.196,.075),(.224,.078),(.25,.071),(.29,.081),(.379,.084),(.399,.078),(.414,.088),(.445,.085),(.475,.093),(.53,.087),(.65,.088),(.73,.081),(.805,.070)]
        def trouser(p,a,j):
            p.z+=.014*sin(2*a+.75*j)*limit((p.z-.185)*14)
            return p
        B.stack([(z,s*(.11-.023*z),-.016*g(0,z-.43,.2,.15),r,r*1.08) for z,r in tr],lambda p,i,j:tint('B97E54','E5AE81',.38+.12*sin(3*i+j)) if maryam else tint('4B2A21','946044',.33+.18*sin(3*i+j)+(.4 if j in (1,2) else -.2 if j in (3,9) else .08)),pants,Nl,trouser)
        foot='Foot.'+l
        B.stack([(.082,s*.107,0,.048,.048),(.16,s*.107,0,.049,.049)],'F6DDB7','Shin.'+l,12)
        center=V((s*.107,0,0));turn=rz(s*7)
        def shoe(p,a,j):
            p.x*=1-.078*sin(a)
            return center+turn@p
        rows=[(.003,-.05,.066,.134),(.008,-.05,.072,.139),(.022,-.05,.073,.14),(.034,-.05,.073,.14),(.04,-.05,.07,.138),(.065,-.049,.069,.133),(.077,-.047,.068,.127),(.088,-.034,.064,.11),(.108,-.009,.061,.078),(.122,.001,.058,.067),(.128,.002,.053,.06)]
        B.stack([(z,0,y,r,w) for z,y,r,w in rows],lambda p,i,j:('8F5838' if j<4 else 'B77B51' if j<8 else 'A26542') if maryam else ('B47946' if j<2 else 'FFEACB' if j<4 else 'D0A982' if j==4 else teal if p.y>.042 and j>=7 else 'FCE7C5'),foot,Nl,shoe)
        if maryam:
            B.ball(center+turn@V((0,-.039,.118)),(.046,.046,.009),'F4DBB5',foot,12,6)
            B.sweep([center+turn@V((x,-.031,.112+.018*(1-(x/.058)**2))) for x in [-.058,-.03,0,.03,.058]],.012,'D49A66',foot,7,Z,flat=.52)
            B.ball(center+turn@V((s*.056,-.029,.119)),(.009,.01,.009),'E7BC78',foot,8,4)
        for j in range(0 if maryam else 4):
            pts=[center+turn@V((x,-.132+.018*j,.094+.0068*j-.003*(x/.032)**2)) for x in [-.033,0,.033]]
            B.sweep(pts,.004,'FFF9E7',foot,6,Z)
        if not eco and not maryam:
            for side in [-1,1]:
                B.sweep([center+turn@V((side*x,y,z)) for x,y,z in [(.069,-.078,.042),(.070,-.064,.066),(.066,-.053,.079),(.061,-.035,.095),(.054,-.031,.11)]],.0025,'C69B6B',foot,5,Z)
    if maryam:
        def trimpt(a,z,off=.0026):
            x,y=sample(sections,z)
            q=hem(V(((x+off)*cos(a),(y+off)*sin(a),z)),a,0)
            return q
        # Inlaid diamonds and tiny leaf motifs follow the draped skirt.
        for i in range(16 if eco else 24):
            a=i*2*pi/(16 if eco else 24)
            for z,sz in ((.31,.013),(.395,.013)):
                outer=[trimpt(a+da,z+dz) for da,dz in [(-.052,0),(0,-sz),(.052,0),(0,sz)]]
                inner=[trimpt(a+da*.42,z+dz*.42) for da,dz in [(-.052,0),(0,-sz),(.052,0),(0,sz)]]
                B.grid([outer,inner],'F5DBB3',bodyweights,True)
            if not eco and i%2==0:
                for da in (-.045,.045):
                    B.grid([[trimpt(a,.415),trimpt(a+da,.43)],[trimpt(a+da*.40,.443),trimpt(a+da*.72,.445)]],'F4D5A9',bodyweights)

sides=[(-1,'R'),(1,'L')]
digits=['Index','Middle','Ring','Little','Thumb']
def armature():
    defs=[('Root',(0,0,0),(0,0,.3),None),('Pelvis',(0,0,.775),(0,0,.94),'Root'),('Chest',(0,0,.94),(0,0,1.205),'Pelvis'),('Neck',(0,0,1.205),(0,0,1.315),'Chest'),('Head',(0,0,1.315),(0,0,1.595),'Neck')]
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
    arm=bpy.data.armatures.new(character.title()+' Skeleton')
    rig=bpy.data.objects.new(character.title()+' Rig',arm);bpy.context.collection.objects.link(rig)
    bpy.context.view_layer.objects.active=rig;rig.select_set(True);bpy.ops.object.mode_set(mode='EDIT')
    for name,p,q,parent in defs:
        b=arm.edit_bones.new(name);b.head=p;b.tail=q
        if parent:b.parent=arm.edit_bones[parent]
    bpy.ops.object.mode_set(mode='OBJECT')
    return rig
def pose(rig,name='Idle',u=0):
    t=u*pi*2;ang={};loc=0;maryam=character=='maryam';gait=name in ('Walk','Run');run=name=='Run';hop=name=='Hop';gesture=name in ('Cheer','Share','Read')
    if name=='Idle':
        ang={'Head':ry((2 if maryam else -2)+1.8*sin(t-.4))@rz((-1.8 if maryam else -2.4)*cos(t)),'Neck':rx(-.8*sin(t)),'Chest':rx(.6+sin(t)*1.65)@ry(1.1+.75*cos(t))}
    elif name=='Wave':
        f=limit(min(u,1-u)*5);f=f*f*(3-2*f);d=sin((u-.25)*8*pi)
        ang={'Chest':rz(3.8*f)@ry(-3*f)@rx(1.8*f),'Neck':ry(1.1*f),'Head':ry((4.5 if maryam else 6.4)*f)@rz(((-2.7 if maryam else -4)+.9*d)*f),'UpperArm.R':rx(-26*f)@ry(45*f),'Forearm.R':ry((108+d*8)*f)@rx(-7*f),'Hand.R':ry((23+d*13)*f)@rz(-68*f)}
    elif gait:ang={'Chest':rz(-5*cos(t))@rx((8 if run else 3)+.7*cos(2*t))@ry(1.3*sin(t)),'Neck':rx(-.65*cos(2*t)),'Head':rx(-4.0 if run else -2.2)@rz(3.2*cos(t-.16)),'Pelvis':rz(4*cos(t))}
    elif gesture:
        f=sin(pi*u)**2
        ang={'Chest':rx((3 if name=='Read' else 1)*f),'Head':rx((16 if name=='Read' else -3)*f)@ry(2*f),'Neck':rx(3*f if name=='Read' else 0)}
    elif hop:
        f=sin(pi*u)**2;c=sin(2*pi*u)**2
        ang={'Chest':rx(6*c),'Head':rx(-3*f)}
    for s,l in sides:
        if gait:
            p=s*cos(t);bend=(42 if run else 27 if maryam else 32)*max(0,-s*sin(t))
            ang['UpperLeg.'+l]=rx(-(29 if run else 17 if maryam else 21)*p-.46*bend);ang['Shin.'+l]=rx(bend);ang['Foot.'+l]=rx((10 if maryam else 12)*p-.38*bend)
            ang['UpperArm.'+l]=rx((32 if run else 16 if maryam else 19)*s*cos(t-.15))@ry(1.2*s*sin(t));ang['Forearm.'+l]=rx(-11+6*s*cos(t-.32));ang['Hand.'+l]=rx(2.7*s*sin(t-.3))
        if gesture:
            f=sin(pi*u)**2
            if name=='Cheer':
                ang['UpperArm.'+l]=rx(-15*f)@ry(-s*56*f);ang['Forearm.'+l]=ry(-s*73*f);ang['Hand.'+l]=ry(s*14*f)
            else:
                ang['UpperArm.'+l]=rx((-35 if name=='Share' else -25)*f)@ry(s*12*f);ang['Forearm.'+l]=rx((-54 if name=='Share' else -77)*f)@ry(s*12*f);ang['Hand.'+l]=rx(14*f)@rz(-s*12*f)
        if hop:
            c=sin(2*pi*u)**2;f=sin(pi*u)**2
            ang['UpperLeg.'+l]=rx(-24*c);ang['Shin.'+l]=rx(46*c);ang['Foot.'+l]=rx(-22*c)
            ang['UpperArm.'+l]=rx(-30*f)@ry(-s*28*f);ang['Forearm.'+l]=rx(-20*f);ang['Hand.'+l]=rx(6*f)
        if name=='Idle':
            ang['UpperArm.'+l]=rx(2*s*sin(t-.2)+2)@ry(s*(1.6+s*sin(t)))
            ang['Forearm.'+l]=rx(-2.0+1.3*s*sin(t-.5));ang['Hand.'+l]=rx(.8*s*sin(t-.8))
        curl=1-limit(min(u,1-u)*5) if l=='R' and name=='Wave' else 1-.85*sin(pi*u)**2 if name in ('Cheer','Share') else 1
        for i,digit in enumerate(digits):
            for phase,amount in [('Base',6+2*i),('Tip',11+3*i)]:
                turn=rz(-s*68)
                ang[digit+phase+'.'+l]=turn@rx(-amount*curl*(.48 if i==4 else 1))@turn.inverted()
    if gait or hop:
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
        loc=.003-bottom+(.085*max(0,abs(cos(t))-.48)/.52 if run else .19*sin(pi*u)**2 if hop else 0)
    if name in ('Wave','Idle','Cheer','Share','Read'):
        ang.update({'UpperLeg.R':rx(-5)@ry(1.3),'Shin.R':rx(4),'Foot.R':rx(1)@ry(-1.3),'UpperLeg.L':ry(-1.3),'Foot.L':ry(1.3)})
    for b in rig.pose.bones:
        rot=b.bone.matrix_local.to_quaternion();q=rot.inverted()@ang.get(b.name,Quaternion())@rot
        if q.w<0:q.negate()
        b.rotation_mode='QUATERNION';b.rotation_quaternion=q
        if b.name=='Root':b.location=(0,loc,0)
def animate(rig):
    rig.animation_data_create()
    for name,frames,step in [('Idle',72,9),('Walk',24,1),('Wave',60,3),('Run',18,1),('Hop',36,2),('Cheer',48,3),('Share',60,3),('Read',72,4)]:
        action=bpy.data.actions.new(name);rig.animation_data.action=action;action.use_fake_user=True
        for i in range(0,frames+1,step):
            pose(rig,name,i/frames)
            for b in rig.pose.bones:
                b.keyframe_insert(data_path='rotation_quaternion',frame=i+1,group=b.name)
                if b.name=='Root':b.keyframe_insert(data_path='location',frame=i+1,group=b.name)
        track=rig.animation_data.nla_tracks.new();track.name=name;strip=track.strips.new(name,1,action);strip.name=name
        rig.animation_data.action=None;track.mute=True
    pose(rig,'Rest');bpy.context.scene.frame_set(1)
def pack_weights(file):
    """glTF 2.0 normalized UNSIGNED_SHORT weights. Preserve each vertex sum exactly."""
    import json,struct
    src=file.read_bytes()
    jlen=struct.unpack_from('<I',src,12)[0]
    doc=json.loads(src[20:20+jlen])
    blob=src[28+jlen:];packed=bytearray();skinViews=set()
    for mesh in doc['meshes']:
        for prim in mesh['primitives']:
            acc=doc['accessors'][prim['attributes']['WEIGHTS_0']]
            assert acc['componentType']==5126 and not acc.get('byteOffset',0)
            acc.update(componentType=5123,normalized=True)
            skinViews.add(acc['bufferView'])
    for i,v in enumerate(doc['bufferViews']):
        offset=v.get('byteOffset',0);buf=blob[offset:offset+v['byteLength']]
        if i in skinViews:
            assert not v.get('byteStride')
            new=bytearray()
            for vec in struct.iter_unpack('<4f',buf):
                w=[round(x*65535) for x in vec]
                w[w.index(max(w))]+=65535-sum(w)
                new.extend(struct.pack('<4H',*w))
            buf=new
        v.update(byteOffset=len(packed),byteLength=len(buf))
        packed.extend(buf);packed.extend(bytes(-len(packed)%4))
    doc['buffers'][0]['byteLength']=len(packed)
    js=json.dumps(doc,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
    file.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(js)+len(packed),len(js),b'JSON')+js+struct.pack('<II',len(packed),0x004E4942)+packed)
if __name__=='__main__':
    for eco in [False,True]:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        Ns=20 if eco else 28;Nl=12 if eco else 16
        B=Surface('Body');F=Surface('Face')
        rig=armature();portrait();haircap();clothes()
        # Lower cranium and jaw by 2.5 cm. Compress neck only above collar.
        for surf in (B,F):
            for i,p in enumerate(surf.vertices):
                w=surf.w[i]
                if w.get('Head',0)==1:dz=.025
                elif w.get('Neck',0)==1:dz=.025*limit((p.z-1.255)/.105)
                else:continue
                for pts in surf.keys.values():
                    pts[i]=pts[i]-V((0,0,dz))
                surf.vertices[i]=p-V((0,0,dz))
        body=B.make(rig);face=F.make(rig)
        sc=bpy.context.scene;sc.render.fps=24;sc.frame_start=1;sc.frame_end=73
        animate(rig);bpy.context.preferences.filepaths.save_version=0
        bpy.context.view_layer.objects.active=rig
        for o in (rig,body,face):o.select_set(True)
        if not eco:bpy.ops.wm.save_as_mainfile(filepath=str(root/'models/zayd.blend'))
        for tr in rig.animation_data.nla_tracks:tr.mute=False
        out=root/'public/models'/('zayd-'+('eco' if eco else 'detail')+'.glb')
        bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',use_selection=True,export_yup=True,export_animations=True,export_animation_mode='NLA_TRACKS',export_frame_range=False,export_force_sampling=True,export_skins=True,export_morph=True,export_try_sparse_sk=True,export_morph_normal=False,export_morph_tangent=False,export_materials='EXPORT',export_vertex_color='MATERIAL',export_texcoords=False,export_normals=True)
        pack_weights(out)
        print(out,out.stat().st_size,sum(len(p.vertices)-2 for o in (body,face) for p in o.data.polygons))
