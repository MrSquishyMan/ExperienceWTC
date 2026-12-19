// Fast software view of the built site's faces (v2.6): perspective z-buffer, 2x2 supersampled, ids kept for edge lines.
// Built and driven by tools/plans/view.py.   view W H ex ey ez tx ty tz fov near < tris.bin > img.bgr
// tris.bin: int32 n, then n x { float p[9]; float rgb[3]; int32 id }
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef struct { float p[9]; float c[3]; int id; } T;
static void cross(const double*a,const double*b,double*o){o[0]=a[1]*b[2]-a[2]*b[1];o[1]=a[2]*b[0]-a[0]*b[2];o[2]=a[0]*b[1]-a[1]*b[0];}
static double dot(const double*a,const double*b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
static void nrm(double*a){double l=sqrt(dot(a,a))+1e-15;a[0]/=l;a[1]/=l;a[2]/=l;}
int main(int c,char**v){
  int W=atoi(v[1])*2,H=atoi(v[2])*2; double e[3]={atof(v[3]),atof(v[4]),atof(v[5])},t[3]={atof(v[6]),atof(v[7]),atof(v[8])},fov=atof(v[9])*M_PI/180,nr=atof(v[10]);
  double f[3]={t[0]-e[0],t[1]-e[1],t[2]-e[2]},up[3]={0,1,0},r[3],u[3]; nrm(f); if(fabs(f[1])>.9995){up[0]=0;up[1]=0;up[2]=-1;} cross(f,up,r);nrm(r);cross(r,f,u);
  double foc=W/2/tan(fov/2); int n; if(fread(&n,4,1,stdin)!=1)return 1; T*q=malloc(sizeof(T)*(size_t)n); if(fread(q,sizeof(T),n,stdin)!=(size_t)n)return 1;
  float*z=malloc(4L*W*H);int*id=malloc(4L*W*H);unsigned char*im=malloc(3L*W*H);for(long i=0;i<(long)W*H;i++){z[i]=0;id[i]=-1;im[3*i]=235;im[3*i+1]=225;im[3*i+2]=215;}
  double L[3]={.35,.8,.48},L2[3]={-.5,-.35,.3};nrm(L);nrm(L2);
  for(int k=0;k<n;k++){ double P[4][3],w[3][3],a[3],b[3],N[3]; for(int i=0;i<3;i++)for(int j=0;j<3;j++)w[i][j]=q[k].p[3*i+j]-e[j];
    for(int j=0;j<3;j++){a[j]=w[1][j]-w[0][j];b[j]=w[2][j]-w[0][j];} cross(a,b,N); if(dot(N,N)<1e-16)continue; nrm(N); if(dot(N,w[0])>0)for(int j=0;j<3;j++)N[j]=-N[j];
    double s=.34+.5*fmax(0,dot(N,L))+.28*fmax(0,dot(N,L2))+.1*fabs(N[0]); if(s>1)s=1;
    double cam[3][3]; for(int i=0;i<3;i++){cam[i][0]=dot(w[i],r);cam[i][1]=dot(w[i],u);cam[i][2]=dot(w[i],f);}
    int m=0; for(int i=0;i<3;i++){double*A=cam[i],*B=cam[(i+1)%3];int ia=A[2]>=nr,ib=B[2]>=nr; if(ia)memcpy(P[m++],A,24); if(ia!=ib){double g=(nr-A[2])/(B[2]-A[2]);for(int j=0;j<3;j++)P[m][j]=A[j]+g*(B[j]-A[j]);m++;}}
    for(int h=1;h+1<m;h++){ double*V[3]={P[0],P[h],P[h+1]},x[3],y[3],iz[3]; for(int i=0;i<3;i++){iz[i]=1/V[i][2];x[i]=W/2.+foc*V[i][0]*iz[i];y[i]=H/2.-foc*V[i][1]*iz[i];}
      double D=(x[1]-x[0])*(y[2]-y[0])-(x[2]-x[0])*(y[1]-y[0]); if(fabs(D)<1e-9)continue;
      double ya=fmin(y[0],fmin(y[1],y[2])),yb=fmax(y[0],fmax(y[1],y[2])),xa=fmin(x[0],fmin(x[1],x[2])),xb=fmax(x[0],fmax(x[1],x[2]));
      if(yb<0||ya>H||xb<0||xa>W)continue; int y0=ya<0?0:(int)ya,y1=yb>H-1?H-1:(int)yb,x0=xa<0?0:(int)xa,x1=xb>W-1?W-1:(int)xb;
      for(int Y=y0;Y<=y1;Y++)for(int X=x0;X<=x1;X++){double px=X+.5,py=Y+.5,w1=((px-x[0])*(y[2]-y[0])-(x[2]-x[0])*(py-y[0]))/D,w2=((x[1]-x[0])*(py-y[0])-(px-x[0])*(y[1]-y[0]))/D,w0=1-w1-w2;
        if(w0<0||w1<0||w2<0)continue; float I=w0*iz[0]+w1*iz[1]+w2*iz[2]; long o=(long)Y*W+X; if(I>z[o]*1.000001f){z[o]=I;id[o]=q[k].id;for(int j=0;j<3;j++)im[3*o+j]=(unsigned char)(q[k].c[2-j]*s);}}}}
  unsigned char*o=malloc(3L*(W/2)*(H/2));
  for(int Y=0;Y<H;Y+=2)for(int X=0;X<W;X+=2){int S[3]={0,0,0};for(int i=0;i<4;i++){int xx=X+(i&1),yy=Y+(i>>1);long p=(long)yy*W+xx;int ed=0;if(xx+1<W&&yy+1<H){ed=id[p]!=id[p+1]||id[p]!=id[p+W];}
      for(int j=0;j<3;j++)S[j]+=ed?im[3*p+j]*45/100:im[3*p+j];} for(int j=0;j<3;j++)o[3L*((long)(Y/2)*(W/2)+X/2)+j]=S[j]/4;}
  fwrite(o,1,3L*(W/2)*(H/2),stdout);return 0;}
