// Rasterize the sampled 3D mesh with interpolated normals and a warm studio light.
// Compile g++ -O3 -std=c++17 tools/review/shade.cpp -o /tmp/lmw-shade
#include <algorithm>
#include <vector>
#include <cmath>
#include <cstdio>
#include <cstdint>
using namespace std;
struct V{
 float x,y,z;
 V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
 V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
 V operator*(float t)const{return {x*t,y*t,z*t};}
 V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V unit()const{return (*this)*(1.f/sqrtf(max(dot(*this),1e-20f)));}
};
constexpr int W=1024, A=W*W;
float Z[A];V pixels[A],bg[A];unsigned char image[3*A],lut[8192];
unsigned char encode(float x){return lut[clamp(int(x*4095),0,8191)];}
int main(){
 int n,m;
 if(fread(&n,4,1,stdin)!=1||fread(&m,4,1,stdin)!=1||n<1||m<1||n>100000||m>300000)return 1;
 vector<unsigned> ids(m);vector<V> c(n),p(n),norm(n),lit(n);
 if(fread(ids.data(),4,m,stdin)!=size_t(m)||fread(c.data(),12,n,stdin)!=size_t(n))return 1;
 for(int i=0;i<8192;i++){float x=i/4095.f;lut[i]=min(255.f,255.f*powf(x/(1+.22f*x),.4545f));}
 for(int y=0;y<W;y++)for(int x=0;x<W;x++){
  float a=x/float(W)-.44f,b=y/float(W)-.39f;
  bg[y*W+x]=V{1.09f,.90f,.69f}*(1-.76f*(a*a+b*b))+V{-.17f,.012f,.12f}*(.52f+a);
 }
 while(fread(p.data(),12,n,stdin)==size_t(n)){
  copy(bg,bg+A,pixels);fill(Z,Z+A,-10);fill(norm.begin(),norm.end(),V{0,0,0});
  for(int i=0;i<m;i+=3){
   auto a=ids[i],b=ids[i+1],d=ids[i+2];
   V v=(p[b]-p[a]).cross(p[d]-p[a]).unit();
   norm[a]=norm[a]+v;norm[b]=norm[b]+v;norm[d]=norm[d]+v;
  }
  for(int i=0;i<n;i++){
   V v=norm[i].unit();
   float key=max(0.f,v.dot({-.46f,.55f,.697f}));
   float rim=max(0.f,v.dot({.78f,.54f,-.314f}));
   float shine=max(0.f,v.dot({-.25f,.30f,.92f}));
   shine*=shine;shine*=shine;shine*=shine;shine*=shine;shine*=shine;
   float light=.60f+.58f*key+.21f*v.y;
   lit[i]=V{c[i].x*(light+.065f),c[i].y*light,c[i].z*(light+.035f)}+V{1,.78f,.49f}*(.29f*rim*rim*rim+.026f*shine);
   p[i].x=(.5f+p[i].x)*W;p[i].y=(.5f-p[i].y)*W;
  }
  for(int i=0;i<m;i+=3){
   auto a=ids[i],b=ids[i+1],d=ids[i+2];V u=p[a],v=p[b],w=p[d];
   float det=(v.x-u.x)*(w.y-u.y)-(w.x-u.x)*(v.y-u.y);
   if(det>=-.0001)continue;
   int x0=max(0,int(min({u.x,v.x,w.x}))),x1=min(W-1,int(max({u.x,v.x,w.x})));
   int y0=max(0,int(min({u.y,v.y,w.y}))),y1=min(W-1,int(max({u.y,v.y,w.y})));
   for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){
    float s=((x-u.x)*(w.y-u.y)-(y-u.y)*(w.x-u.x))/det;
    float t=((y-u.y)*(v.x-u.x)-(x-u.x)*(v.y-u.y))/det;
    if(s<0||t<0||s+t>1)continue;
    int k=y*W+x;float z=(1-s-t)*u.z+s*v.z+t*w.z;
    if(z>Z[k]){Z[k]=z;pixels[k]=lit[a]*(1-s-t)+lit[b]*s+lit[d]*t;}
   }
  }
  for(int i=0;i<A;i++){
   V col=pixels[i];
   if(Z[i]>-5&&i>20*W&&i<A-20*W){
    float ao=0;for(int off:{-4*W,-4,4,-8*W-6,8*W+6,-15*W+8,-16*W-11,-17,17}){
     float d=Z[i+off]-Z[i];if(d>.014f&&d<.21f)ao+=.043f;
    }
    col=col*(1-ao);
   }
   image[3*i]=encode(col.x);image[3*i+1]=encode(col.y);image[3*i+2]=encode(col.z);
  }
  fwrite(image,1,sizeof image,stdout);
 }
}
