// Oil painting: layers of bristle strokes, big to small, that follow the shapes of a reference picture.
#include <math.h>
#include <stdlib.h>
#include <string.h>
static unsigned s; static float R(){ s^=s<<13; s^=s>>17; s^=s<<5; return (s&0xffffff)/16777216.f; }
static inline float smoothstepf_(float x,float e){ float t=(x-e)/(1.02f-e); t=t<0?0:t>1?1:t; return t*t*(3-2*t); }
typedef struct {int x,y;} P;
void paint(const float*ref,const float*blur,const float*ang,float*out,float*hgt,const unsigned char*need,int w,int h,int nl,const float*rad,const float*thr,unsigned seed){
  s=seed*2654435761u+7;
  for(int l=0;l<nl;l++){ float r=rad[l]; const float*b=blur+(size_t)l*w*h*3; int step=(int)fmaxf(2,r*(l?1.0f:.8f)); int gw=w/step+3,gh=h/step+3,n=gw*gh; P*p=malloc(n*sizeof(P));
    for(int i=0;i<n;i++){p[i].x=(i%gw-1)*step+(int)((R()-.3f)*step*1.4f);p[i].y=(i/gw-1)*step+(int)((R()-.3f)*step*1.4f);}
    for(int i=n-1;i>0;i--){int j=(int)(R()*(i+1));P t=p[i];p[i]=p[j];p[j]=t;}
    for(int i=0;i<n;i++){ int x=p[i].x,y=p[i].y; if(x<0)x=0;if(y<0)y=0;if(x>=w)x=w-1;if(y>=h)y=h-1; size_t q=(size_t)y*w+x; if(!need[q])continue; const float*c=b+q*3;
      if(l){float e=0;for(int k=0;k<3;k++)e+=fabsf(out[q*3+k]-c[k]); if(e<thr[l]*(.6f+.8f*R()))continue;}
      float a=ang[q]+(R()-.5f)*(l<2?.55f:.3f),L=r*(l==0?3.4f:l==1?3.4f:2.9f)*(.7f+.6f*R()),W=r*(.62f+.3f*R()),ca=cosf(a),sa=sinf(a),bend=(R()-.5f)*.5f/L;
      float jl=(R()-.5f)*(l<2?.085f:.05f),jr=(R()-.5f)*.04f,jb=(R()-.5f)*.04f; float cc[3]={c[0]*(1+jl)+jr*c[0],c[1]*(1+jl),c[2]*(1+jl)+jb*c[2]};
      float br[32];for(int k=0;k<32;k++)br[k]=R(); int m=(int)(L+W+2);
      for(int yy=-m;yy<=m;yy++){int Y=y+yy;if(Y<0||Y>=h)continue;for(int xx=-m;xx<=m;xx++){int X=x+xx;if(X<0||X>=w)continue; float u=xx*ca+yy*sa,v=-xx*sa+yy*ca; v+=bend*u*u; float au=fabsf(u)/L,av=fabsf(v)/W; if(au>1||av>1)continue;
        float t=(v/W*.5f+.5f)*30.f;int ti=(int)t;float f=t-ti,bv=br[ti]*(1-f)+br[ti+1]*f; float ends=1-smoothstepf_(au,.72f+.25f*bv); (void)0;
        float al=ends*(1-av*av*av*av)*(.62f+.5f*bv); if(al<=0)continue; if(al>1)al=1; size_t o=(size_t)Y*w+X; float sh=1+(bv-.5f)*.13f; for(int k=0;k<3;k++)out[o*3+k]+=(cc[k]*sh-out[o*3+k])*al; hgt[o]+=((bv*.8f+.35f*(1-av))*fminf(r,9)*.16f+hgt[o]*.35f-hgt[o])*al; }}
    } free(p);} }
