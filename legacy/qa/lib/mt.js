// mini-THREE: just enough of three.js r128 to run the WTC project headless for visual QA (not shipped)
(function(G){'use strict';
const PI=Math.PI,T={REVISION:'mini'};G.THREE=T;
Object.assign(T,{FrontSide:0,BackSide:1,DoubleSide:2,NoBlending:0,NormalBlending:1,AdditiveBlending:2,RepeatWrapping:1000,ClampToEdgeWrapping:1001,MirroredRepeatWrapping:1002,LinearFilter:1006,NearestFilter:1003,LinearMipmapLinearFilter:1008,LinearEncoding:3000,sRGBEncoding:3001,ShaderChunk:{}});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
class Vector2{constructor(x=0,y=0){this.x=x;this.y=y}set(x,y){this.x=x;this.y=y;return this}copy(v){this.x=v.x;this.y=v.y;return this}clone(){return new Vector2(this.x,this.y)}add(v){this.x+=v.x;this.y+=v.y;return this}sub(v){this.x-=v.x;this.y-=v.y;return this}multiplyScalar(s){this.x*=s;this.y*=s;return this}length(){return Math.hypot(this.x,this.y)}equals(v){return v.x===this.x&&v.y===this.y}}
class Vector3{crossVectors(a,b){const ax=a.x,ay=a.y,az=a.z,bx=b.x,by=b.y,bz=b.z;this.x=ay*bz-az*by;this.y=az*bx-ax*bz;this.z=ax*by-ay*bx;return this}constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z}
 set(x,y,z){this.x=x;this.y=y;this.z=z;return this}setScalar(s){this.x=this.y=this.z=s;return this}copy(v){this.x=v.x;this.y=v.y;this.z=v.z;return this}clone(){return new Vector3(this.x,this.y,this.z)}
 add(v){this.x+=v.x;this.y+=v.y;this.z+=v.z;return this}addScaledVector(v,s){this.x+=v.x*s;this.y+=v.y*s;this.z+=v.z*s;return this}sub(v){this.x-=v.x;this.y-=v.y;this.z-=v.z;return this}
 multiplyScalar(s){this.x*=s;this.y*=s;this.z*=s;return this}multiply(v){this.x*=v.x;this.y*=v.y;this.z*=v.z;return this}divideScalar(s){return this.multiplyScalar(1/s)}negate(){this.x=-this.x;this.y=-this.y;this.z=-this.z;return this}
 dot(v){return this.x*v.x+this.y*v.y+this.z*v.z}lengthSq(){return this.dot(this)}length(){return Math.sqrt(this.lengthSq())}normalize(){return this.divideScalar(this.length()||1)}
 cross(v){const a=this.x,b=this.y,c=this.z;this.x=b*v.z-c*v.y;this.y=c*v.x-a*v.z;this.z=a*v.y-b*v.x;return this}distanceTo(v){return Math.hypot(this.x-v.x,this.y-v.y,this.z-v.z)}
 lerp(v,t){this.x+=(v.x-this.x)*t;this.y+=(v.y-this.y)*t;this.z+=(v.z-this.z)*t;return this}
 applyMatrix4(m){const e=m.elements,x=this.x,y=this.y,z=this.z,w=1/(e[3]*x+e[7]*y+e[11]*z+e[15]);this.x=(e[0]*x+e[4]*y+e[8]*z+e[12])*w;this.y=(e[1]*x+e[5]*y+e[9]*z+e[13])*w;this.z=(e[2]*x+e[6]*y+e[10]*z+e[14])*w;return this}
 applyMatrix3(m){const e=m.elements,x=this.x,y=this.y,z=this.z;this.x=e[0]*x+e[3]*y+e[6]*z;this.y=e[1]*x+e[4]*y+e[7]*z;this.z=e[2]*x+e[5]*y+e[8]*z;return this}
 applyQuaternion(q){const x=this.x,y=this.y,z=this.z,qx=q._x,qy=q._y,qz=q._z,qw=q._w,ix=qw*x+qy*z-qz*y,iy=qw*y+qz*x-qx*z,iz=qw*z+qx*y-qy*x,iw=-qx*x-qy*y-qz*z;
  this.x=ix*qw+iw*-qx+iy*-qz-iz*-qy;this.y=iy*qw+iw*-qy+iz*-qx-ix*-qz;this.z=iz*qw+iw*-qz+ix*-qy-iy*-qx;return this}
 fromBufferAttribute(a,i){this.x=a.getX(i);this.y=a.getY(i);this.z=a.getZ(i);return this}setFromMatrixPosition(m){const e=m.elements;this.x=e[12];this.y=e[13];this.z=e[14];return this}
 toArray(a=[],o=0){a[o]=this.x;a[o+1]=this.y;a[o+2]=this.z;return a}equals(v){return v.x===this.x&&v.y===this.y&&v.z===this.z}}
class Matrix3{constructor(){this.elements=[1,0,0,0,1,0,0,0,1]}
 getNormalMatrix(m4){const e=m4.elements,a=e[0],b=e[4],c=e[8],d=e[1],f=e[5],g=e[9],h=e[2],i=e[6],j=e[10];
  const A=f*j-g*i,B=g*h-d*j,C=d*i-f*h,det=a*A+b*B+c*C;if(!det){this.elements=[1,0,0,0,1,0,0,0,1];return this}const id=1/det;
  // inverse transpose of the upper 3x3 == cofactor matrix / det
  this.elements=[A*id,B*id,C*id,(c*i-b*j)*id,(a*j-c*h)*id,(b*h-a*i)*id,(b*g-c*f)*id,(c*d-a*g)*id,(a*f-b*d)*id];return this}}
class Matrix4{constructor(){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]}
 makeBasis(x,y,z){const e=this.elements;e[0]=x.x;e[1]=x.y;e[2]=x.z;e[3]=0;e[4]=y.x;e[5]=y.y;e[6]=y.z;e[7]=0;e[8]=z.x;e[9]=z.y;e[10]=z.z;e[11]=0;e[12]=0;e[13]=0;e[14]=0;e[15]=1;return this}
 identity(){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];return this}set(n11,n12,n13,n14,n21,n22,n23,n24,n31,n32,n33,n34,n41,n42,n43,n44){this.elements=[n11,n21,n31,n41,n12,n22,n32,n42,n13,n23,n33,n43,n14,n24,n34,n44];return this}copy(m){for(let i=0;i<16;i++)this.elements[i]=m.elements[i];return this}clone(){return new Matrix4().copy(this)}
 multiplyMatrices(a,b){const A=a.elements,B=b.elements,R=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=A[k*4+r]*B[c*4+k];R[c*4+r]=s}this.elements=R;return this}
 multiply(m){return this.multiplyMatrices(this,m)}premultiply(m){return this.multiplyMatrices(m,this)}
 compose(p,q,s){const te=this.elements,x=q._x,y=q._y,z=q._z,w=q._w,x2=x+x,y2=y+y,z2=z+z,xx=x*x2,xy=x*y2,xz=x*z2,yy=y*y2,yz=y*z2,zz=z*z2,wx=w*x2,wy=w*y2,wz=w*z2,sx=s.x,sy=s.y,sz=s.z;
  te[0]=(1-(yy+zz))*sx;te[1]=(xy+wz)*sx;te[2]=(xz-wy)*sx;te[3]=0;te[4]=(xy-wz)*sy;te[5]=(1-(xx+zz))*sy;te[6]=(yz+wx)*sy;te[7]=0;te[8]=(xz+wy)*sz;te[9]=(yz-wx)*sz;te[10]=(1-(xx+yy))*sz;te[11]=0;te[12]=p.x;te[13]=p.y;te[14]=p.z;te[15]=1;return this}
 decompose(p,q,s){const e=this.elements;let sx=Math.hypot(e[0],e[1],e[2]);const sy=Math.hypot(e[4],e[5],e[6]),sz=Math.hypot(e[8],e[9],e[10]);const det=this.determinant();if(det<0)sx=-sx;
  p.set(e[12],e[13],e[14]);const m=new Matrix4().copy(this),me=m.elements;for(let i=0;i<3;i++){me[i]/=sx;me[4+i]/=sy;me[8+i]/=sz}q.setFromRotationMatrix(m);s.set(sx,sy,sz);return this}
 determinant(){const e=this.elements;return e[0]*(e[5]*e[10]-e[9]*e[6])-e[4]*(e[1]*e[10]-e[9]*e[2])+e[8]*(e[1]*e[6]-e[5]*e[2])}
 makeScale(x,y,z){this.identity();const e=this.elements;e[0]=x;e[5]=y;e[10]=z;return this}makeTranslation(x,y,z){this.identity();const e=this.elements;e[12]=x;e[13]=y;e[14]=z;return this}
 makeRotationX(t){const c=Math.cos(t),s=Math.sin(t);this.elements=[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1];return this}makeRotationY(t){const c=Math.cos(t),s=Math.sin(t);this.elements=[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1];return this}makeRotationZ(t){const c=Math.cos(t),s=Math.sin(t);this.elements=[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1];return this}
 makeRotationFromQuaternion(q){return this.compose(new Vector3(),q,new Vector3(1,1,1))}
 getInverse(m){return this.copy(m).invert()}
 invert(){const m=this.elements,inv=new Array(16);
  inv[0]=m[5]*m[10]*m[15]-m[5]*m[11]*m[14]-m[9]*m[6]*m[15]+m[9]*m[7]*m[14]+m[13]*m[6]*m[11]-m[13]*m[7]*m[10];inv[4]=-m[4]*m[10]*m[15]+m[4]*m[11]*m[14]+m[8]*m[6]*m[15]-m[8]*m[7]*m[14]-m[12]*m[6]*m[11]+m[12]*m[7]*m[10];
  inv[8]=m[4]*m[9]*m[15]-m[4]*m[11]*m[13]-m[8]*m[5]*m[15]+m[8]*m[7]*m[13]+m[12]*m[5]*m[11]-m[12]*m[7]*m[9];inv[12]=-m[4]*m[9]*m[14]+m[4]*m[10]*m[13]+m[8]*m[5]*m[14]-m[8]*m[6]*m[13]-m[12]*m[5]*m[10]+m[12]*m[6]*m[9];
  inv[1]=-m[1]*m[10]*m[15]+m[1]*m[11]*m[14]+m[9]*m[2]*m[15]-m[9]*m[3]*m[14]-m[13]*m[2]*m[11]+m[13]*m[3]*m[10];inv[5]=m[0]*m[10]*m[15]-m[0]*m[11]*m[14]-m[8]*m[2]*m[15]+m[8]*m[3]*m[14]+m[12]*m[2]*m[11]-m[12]*m[3]*m[10];
  inv[9]=-m[0]*m[9]*m[15]+m[0]*m[11]*m[13]+m[8]*m[1]*m[15]-m[8]*m[3]*m[13]-m[12]*m[1]*m[11]+m[12]*m[3]*m[9];inv[13]=m[0]*m[9]*m[14]-m[0]*m[10]*m[13]-m[8]*m[1]*m[14]+m[8]*m[2]*m[13]+m[12]*m[1]*m[10]-m[12]*m[2]*m[9];
  inv[2]=m[1]*m[6]*m[15]-m[1]*m[7]*m[14]-m[5]*m[2]*m[15]+m[5]*m[3]*m[14]+m[13]*m[2]*m[7]-m[13]*m[3]*m[6];inv[6]=-m[0]*m[6]*m[15]+m[0]*m[7]*m[14]+m[4]*m[2]*m[15]-m[4]*m[3]*m[14]-m[12]*m[2]*m[7]+m[12]*m[3]*m[6];
  inv[10]=m[0]*m[5]*m[15]-m[0]*m[7]*m[13]-m[4]*m[1]*m[15]+m[4]*m[3]*m[13]+m[12]*m[1]*m[7]-m[12]*m[3]*m[5];inv[14]=-m[0]*m[5]*m[14]+m[0]*m[6]*m[13]+m[4]*m[1]*m[14]-m[4]*m[2]*m[13]-m[12]*m[1]*m[6]+m[12]*m[2]*m[5];
  inv[3]=-m[1]*m[6]*m[11]+m[1]*m[7]*m[10]+m[5]*m[2]*m[11]-m[5]*m[3]*m[10]-m[9]*m[2]*m[7]+m[9]*m[3]*m[6];inv[7]=m[0]*m[6]*m[11]-m[0]*m[7]*m[10]-m[4]*m[2]*m[11]+m[4]*m[3]*m[10]+m[8]*m[2]*m[7]-m[8]*m[3]*m[6];
  inv[11]=-m[0]*m[5]*m[11]+m[0]*m[7]*m[9]+m[4]*m[1]*m[11]-m[4]*m[3]*m[9]-m[8]*m[1]*m[7]+m[8]*m[3]*m[5];inv[15]=m[0]*m[5]*m[10]-m[0]*m[6]*m[9]-m[4]*m[1]*m[10]+m[4]*m[2]*m[9]+m[8]*m[1]*m[6]-m[8]*m[2]*m[5];
  let det=m[0]*inv[0]+m[1]*inv[4]+m[2]*inv[8]+m[3]*inv[12];if(!det){return this.identity()}det=1/det;for(let i=0;i<16;i++)this.elements[i]=inv[i]*det;return this}
 makePerspective(l,r,t,b,n,f){const te=this.elements;te[0]=2*n/(r-l);te[4]=0;te[8]=(r+l)/(r-l);te[12]=0;te[1]=0;te[5]=2*n/(t-b);te[9]=(t+b)/(t-b);te[13]=0;te[2]=0;te[6]=0;te[10]=-(f+n)/(f-n);te[14]=-2*f*n/(f-n);te[3]=0;te[7]=0;te[11]=-1;te[15]=0;return this}
 toArray(a=[],o=0){for(let i=0;i<16;i++)a[o+i]=this.elements[i];return a}}
class Euler{constructor(x=0,y=0,z=0,o='XYZ'){this._x=x;this._y=y;this._z=z;this._order=o;this._cb=()=>{}}
 get x(){return this._x}set x(v){this._x=v;this._cb()}get y(){return this._y}set y(v){this._y=v;this._cb()}get z(){return this._z}set z(v){this._z=v;this._cb()}get order(){return this._order}set order(v){this._order=v;this._cb()}
 set(x,y,z,o){this._x=x;this._y=y;this._z=z;if(o)this._order=o;this._cb();return this}copy(e){return this.set(e._x,e._y,e._z,e._order)}
 setFromQuaternion(q,order,update){const m=new Matrix4().makeRotationFromQuaternion(q),te=m.elements,m11=te[0],m12=te[4],m13=te[8],m21=te[1],m22=te[5],m23=te[9],m31=te[2],m32=te[6],m33=te[10],cl=(v)=>Math.max(-1,Math.min(1,v));
  const o=order||this._order;if(o==='XYZ'){this._y=Math.asin(cl(m13));if(Math.abs(m13)<.9999999){this._x=Math.atan2(-m23,m33);this._z=Math.atan2(-m12,m11)}else{this._x=Math.atan2(m32,m22);this._z=0}}
  else if(o==='YXZ'){this._x=Math.asin(-cl(m23));if(Math.abs(m23)<.9999999){this._y=Math.atan2(m13,m33);this._z=Math.atan2(m21,m22)}else{this._y=Math.atan2(-m31,m11);this._z=0}}
  this._order=o;if(update!==false)this._cb();return this}}
class Quaternion{setFromUnitVectors(a,b){let r=a.x*b.x+a.y*b.y+a.z*b.z+1;let x,y,z,w;if(r<1e-6){r=0;if(Math.abs(a.x)>Math.abs(a.z)){x=-a.y;y=a.x;z=0;w=r}else{x=0;y=-a.z;z=a.y;w=r}}else{x=a.y*b.z-a.z*b.y;y=a.z*b.x-a.x*b.z;z=a.x*b.y-a.y*b.x;w=r}const l=Math.hypot(x,y,z,w);this.x=x/l;this.y=y/l;this.z=z/l;this.w=w/l;return this}constructor(x=0,y=0,z=0,w=1){this._x=x;this._y=y;this._z=z;this._w=w;this._cb=()=>{}}
 get x(){return this._x}set x(v){this._x=v;this._cb()}get y(){return this._y}set y(v){this._y=v;this._cb()}get z(){return this._z}set z(v){this._z=v;this._cb()}get w(){return this._w}set w(v){this._w=v;this._cb()}
 set(x,y,z,w){this._x=x;this._y=y;this._z=z;this._w=w;this._cb();return this}copy(q){return this.set(q._x,q._y,q._z,q._w)}clone(){return new Quaternion(this._x,this._y,this._z,this._w)}
 setFromAxisAngle(a,ang){const h=ang/2,s=Math.sin(h);this._x=a.x*s;this._y=a.y*s;this._z=a.z*s;this._w=Math.cos(h);this._cb();return this}
 setFromEuler(e,upd){const x=e._x,y=e._y,z=e._z,o=e._order,c1=Math.cos(x/2),c2=Math.cos(y/2),c3=Math.cos(z/2),s1=Math.sin(x/2),s2=Math.sin(y/2),s3=Math.sin(z/2);
  switch(o){case'XYZ':this._x=s1*c2*c3+c1*s2*s3;this._y=c1*s2*c3-s1*c2*s3;this._z=c1*c2*s3+s1*s2*c3;this._w=c1*c2*c3-s1*s2*s3;break;
  case'YXZ':this._x=s1*c2*c3+c1*s2*s3;this._y=c1*s2*c3-s1*c2*s3;this._z=c1*c2*s3-s1*s2*c3;this._w=c1*c2*c3+s1*s2*s3;break;
  case'ZXY':this._x=s1*c2*c3-c1*s2*s3;this._y=c1*s2*c3+s1*c2*s3;this._z=c1*c2*s3+s1*s2*c3;this._w=c1*c2*c3-s1*s2*s3;break;
  case'ZYX':this._x=s1*c2*c3-c1*s2*s3;this._y=c1*s2*c3+s1*c2*s3;this._z=c1*c2*s3-s1*s2*c3;this._w=c1*c2*c3+s1*s2*s3;break;
  case'YZX':this._x=s1*c2*c3+c1*s2*s3;this._y=c1*s2*c3+s1*c2*s3;this._z=c1*c2*s3-s1*s2*c3;this._w=c1*c2*c3-s1*s2*s3;break;
  case'XZY':this._x=s1*c2*c3-c1*s2*s3;this._y=c1*s2*c3-s1*c2*s3;this._z=c1*c2*s3+s1*s2*c3;this._w=c1*c2*c3+s1*s2*s3;break}
  if(upd!==false)this._cb();return this}
 setFromRotationMatrix(m){const te=m.elements,m11=te[0],m12=te[4],m13=te[8],m21=te[1],m22=te[5],m23=te[9],m31=te[2],m32=te[6],m33=te[10],tr=m11+m22+m33;let s;
  if(tr>0){s=.5/Math.sqrt(tr+1);this._w=.25/s;this._x=(m32-m23)*s;this._y=(m13-m31)*s;this._z=(m21-m12)*s}
  else if(m11>m22&&m11>m33){s=2*Math.sqrt(1+m11-m22-m33);this._w=(m32-m23)/s;this._x=.25*s;this._y=(m12+m21)/s;this._z=(m13+m31)/s}
  else if(m22>m33){s=2*Math.sqrt(1+m22-m11-m33);this._w=(m13-m31)/s;this._x=(m12+m21)/s;this._y=.25*s;this._z=(m23+m32)/s}
  else{s=2*Math.sqrt(1+m33-m11-m22);this._w=(m21-m12)/s;this._x=(m13+m31)/s;this._y=(m23+m32)/s;this._z=.25*s}this._cb();return this}
 multiply(q){const ax=this._x,ay=this._y,az=this._z,aw=this._w,bx=q._x,by=q._y,bz=q._z,bw=q._w;this._x=ax*bw+aw*bx+ay*bz-az*by;this._y=ay*bw+aw*by+az*bx-ax*bz;this._z=az*bw+aw*bz+ax*by-ay*bx;this._w=aw*bw-ax*bx-ay*by-az*bz;this._cb();return this}}
const h2r=(p,q,t)=>{if(t<0)t+=1;if(t>1)t-=1;if(t<1/6)return p+(q-p)*6*t;if(t<.5)return q;if(t<2/3)return p+(q-p)*6*(2/3-t);return p};
class Color{constructor(r,g,b){this.r=1;this.g=1;this.b=1;if(r!==undefined)this.set(r,g,b)}
 set(v,g,b){if(g!==undefined)return this.setRGB(v,g,b);if(v&&v.isColor)return this.copy(v);if(typeof v==='number')return this.setHex(v);if(typeof v==='string'){const s=v.replace('#','');if(/^[0-9a-f]{6}$/i.test(s))return this.setHex(parseInt(s,16));if(/^[0-9a-f]{3}$/i.test(s))return this.setHex(parseInt(s.split('').map(c=>c+c).join(''),16))}return this}
 get isColor(){return true}
 setHex(h){h=Math.floor(h);this.r=(h>>16&255)/255;this.g=(h>>8&255)/255;this.b=(h&255)/255;return this}setRGB(r,g,b){this.r=r;this.g=g;this.b=b;return this}setScalar(s){this.r=this.g=this.b=s;return this}
 setHSL(h,s,l){h=((h%1)+1)%1;s=clamp(s,0,1);l=clamp(l,0,1);if(s===0)this.r=this.g=this.b=l;else{const p=l<=.5?l*(1+s):l+s-l*s,q=2*l-p;this.r=h2r(q,p,h+1/3);this.g=h2r(q,p,h);this.b=h2r(q,p,h-1/3)}return this}
 copy(c){this.r=c.r;this.g=c.g;this.b=c.b;return this}clone(){return new Color(this.r,this.g,this.b)}lerp(c,t){this.r+=(c.r-this.r)*t;this.g+=(c.g-this.g)*t;this.b+=(c.b-this.b)*t;return this}multiplyScalar(s){this.r*=s;this.g*=s;this.b*=s;return this}
 getHex(){return(this.r*255<<16)^(this.g*255<<8)^(this.b*255<<0)}toArray(a=[],o=0){a[o]=this.r;a[o+1]=this.g;a[o+2]=this.b;return a}}
Object.assign(T,{Vector2,Vector3,Matrix3,Matrix4,Euler,Quaternion,Color});
// ---------- scene graph
let _id=1;
class Object3D{constructor(){this.id=_id++;this.type='Object3D';this.name='';this.parent=null;this.children=[];Object.defineProperties(this,{position:{configurable:true,enumerable:true,value:new Vector3()},scale:{configurable:true,enumerable:true,value:new Vector3(1,1,1)},rotation:{configurable:true,enumerable:true,value:new Euler()},quaternion:{configurable:true,enumerable:true,value:new Quaternion()}});   // read-only like three.js: assigning one throws in strict code
  this.rotation._cb=()=>this.quaternion.setFromEuler(this.rotation,false);this.matrix=new Matrix4();this.matrixWorld=new Matrix4();this.matrixAutoUpdate=true;this.visible=true;this.frustumCulled=true;this.renderOrder=0;this.userData={}}
 applyMatrix4(m){this.updateMatrix();this.matrix.premultiply(m);this.matrix.decompose(this.position,this.quaternion,this.scale);this.rotation.setFromQuaternion(this.quaternion,undefined,false);return this}
 add(...o){for(const c of o){if(c===this)continue;if(c.parent)c.parent.remove(c);c.parent=this;this.children.push(c)}return this}
 remove(...o){for(const c of o){const i=this.children.indexOf(c);if(i>=0){this.children.splice(i,1);c.parent=null}}return this}
 traverse(f){f(this);for(const c of this.children)c.traverse(f)}
 updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale)}
 updateMatrixWorld(force){if(this.matrixAutoUpdate)this.updateMatrix();if(this.parent)this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);else this.matrixWorld.copy(this.matrix);for(const c of this.children)c.updateMatrixWorld(force)}
 rotateX(a){this.quaternion.multiply(new Quaternion().setFromAxisAngle(new Vector3(1,0,0),a));return this}
 clone(){const o=new this.constructor();o.position.copy(this.position);o.scale.copy(this.scale);o.quaternion.copy(this.quaternion);return o}dispose(){}}
class Group extends Object3D{constructor(){super();this.type='Group'}}
class Scene extends Object3D{constructor(){super();this.type='Scene';this.fog=null;this.background=null}}
class Fog{constructor(c,n,f){this.color=new Color(c);this.near=n;this.far=f}}
class Light extends Object3D{constructor(c,i){super();this.color=new Color(c===undefined?0xffffff:c);this.intensity=i===undefined?1:i;this.isLight=true}}
class AmbientLight extends Light{constructor(c,i){super(c,i);this.type='AmbientLight'}}
class HemisphereLight extends Light{constructor(s,g,i){super(s,i);this.type='HemisphereLight';this.groundColor=new Color(g);this.position.set(0,1,0)}}
class DirectionalLight extends Light{constructor(c,i){super(c,i);this.type='DirectionalLight';this.target=new Object3D();this.position.set(0,1,0)}}
class PointLight extends Light{constructor(c,i,d,dec){super(c,i);this.type='PointLight';this.distance=d||0;this.decay=dec===undefined?1:dec}}
class PerspectiveCamera extends Object3D{constructor(fov=50,aspect=1,near=.1,far=2000){super();this.type='PerspectiveCamera';this.fov=fov;this.aspect=aspect;this.near=near;this.far=far;this.projectionMatrix=new Matrix4();this.matrixWorldInverse=new Matrix4();this.updateProjectionMatrix()}
 updateProjectionMatrix(){const t=this.near*Math.tan(this.fov*PI/360),b=-t,r=t*this.aspect,l=-r;this.projectionMatrix.makePerspective(l,r,t,b,this.near,this.far)}}
// ---------- geometry
class BufferAttribute{constructor(a,s,n){this.array=a;this.itemSize=s;this.normalized=!!n;this.count=a.length/s;this.version=0;this.isBufferAttribute=true}
 set needsUpdate(v){if(v)this.version++}
 getX(i){return this.array[i*this.itemSize]}getY(i){return this.array[i*this.itemSize+1]}getZ(i){return this.array[i*this.itemSize+2]}
 setX(i,v){this.array[i*this.itemSize]=v;return this}setY(i,v){this.array[i*this.itemSize+1]=v;return this}setZ(i,v){this.array[i*this.itemSize+2]=v;return this}
 setXY(i,x,y){const o=i*this.itemSize;this.array[o]=x;this.array[o+1]=y;return this}setXYZ(i,x,y,z){const o=i*this.itemSize;this.array[o]=x;this.array[o+1]=y;this.array[o+2]=z;return this}
 clone(){return new BufferAttribute(this.array.slice(),this.itemSize,this.normalized)}}
T.BufferAttribute=BufferAttribute;T.Float32BufferAttribute=function(a,s){return new BufferAttribute(new Float32Array(a),s)};
class BufferGeometry{constructor(){this.type='BufferGeometry';this.attributes={};this.index=null;this.drawRange={start:0,count:Infinity};this.boundingSphere=null;this.id=_id++}
 setAttribute(n,a){this.attributes[n]=a;if(n==='position')this.boundingSphere=null;return this}getAttribute(n){return this.attributes[n]}
 setIndex(i){this.index=Array.isArray(i)?new BufferAttribute((i.length>65535?new Uint32Array(i):new Uint16Array(i)),1):i;return this}
 setDrawRange(s,c){this.drawRange.start=s;this.drawRange.count=c;return this}
 applyMatrix4(m){const p=this.attributes.position,v=new Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);p.setXYZ(i,v.x,v.y,v.z)}p.needsUpdate=true;const n=this.attributes.normal;if(n){const nm=new Matrix3().getNormalMatrix(m);for(let i=0;i<n.count;i++){v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();n.setXYZ(i,v.x,v.y,v.z)}n.needsUpdate=true}this.boundingSphere=null;return this}
 translate(x,y,z){return this.applyMatrix4(new Matrix4().makeTranslation(x,y,z))}scale(x,y,z){return this.applyMatrix4(new Matrix4().makeScale(x,y,z))}
 rotateX(a){return this.applyMatrix4(new Matrix4().makeRotationX(a))}rotateY(a){return this.applyMatrix4(new Matrix4().makeRotationY(a))}rotateZ(a){return this.applyMatrix4(new Matrix4().makeRotationZ(a))}
 computeVertexNormals(){const p=this.attributes.position,ix=this.index,n=new Float32Array(p.count*3),a=new Vector3(),b=new Vector3(),c=new Vector3();const nt=ix?ix.count:p.count;
  for(let t=0;t<nt;t+=3){const i0=ix?ix.array[t]:t,i1=ix?ix.array[t+1]:t+1,i2=ix?ix.array[t+2]:t+2;a.fromBufferAttribute(p,i0);b.fromBufferAttribute(p,i1);c.fromBufferAttribute(p,i2);c.sub(b);a.sub(b);c.cross(a);for(const i of[i0,i1,i2]){n[i*3]+=c.x;n[i*3+1]+=c.y;n[i*3+2]+=c.z}}
  for(let i=0;i<p.count;i++){const l=Math.hypot(n[i*3],n[i*3+1],n[i*3+2])||1;n[i*3]/=l;n[i*3+1]/=l;n[i*3+2]/=l}this.attributes.normal=new BufferAttribute(n,3)}
 computeBoundingSphere(){const p=this.attributes.position;if(!p){this.boundingSphere={c:new Vector3(),r:0,center:new Vector3(),radius:0};return}let x0=1e30,y0=1e30,z0=1e30,x1=-1e30,y1=-1e30,z1=-1e30;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z}
  const c=new Vector3((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);let r=0;for(let i=0;i<p.count;i++){const dx=p.getX(i)-c.x,dy=p.getY(i)-c.y,dz=p.getZ(i)-c.z;r=Math.max(r,dx*dx+dy*dy+dz*dz)}this.boundingSphere={c,r:Math.sqrt(r),center:c,radius:Math.sqrt(r)}}
 toNonIndexed(){if(!this.index)return this.clone();const g=new BufferGeometry(),ix=this.index.array;for(const k in this.attributes){const a=this.attributes[k],n=a.itemSize,o=new Float32Array(ix.length*n);for(let i=0;i<ix.length;i++)for(let c=0;c<n;c++)o[i*n+c]=a.array[ix[i]*n+c];g.setAttribute(k,new BufferAttribute(o,n))}return g}
 dispose(){}clone(){const g=new BufferGeometry();for(const k in this.attributes)g.attributes[k]=this.attributes[k].clone();if(this.index)g.index=this.index.clone();return g}}
T.BufferGeometry=BufferGeometry;
function mk(P,N,U,I){const g=new BufferGeometry();g.setAttribute('position',new BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new BufferAttribute(new Float32Array(N),3));g.setAttribute('uv',new BufferAttribute(new Float32Array(U),2));g.setIndex(I);return g}
class BoxGeometry extends BufferGeometry{constructor(w=1,h=1,d=1,ws=1,hs=1,ds=1){super();this.type='BoxGeometry';const P=[],N=[],U=[],I=[];let nv=0;
  const plane=(u,v,w2,ud,vd,wd,wi,hi,dep,gx,gy)=>{const gw=wi/gx,gh=hi/gy,off=nv;for(let iy=0;iy<=gy;iy++){const y=iy*gh-hi/2;for(let ix=0;ix<=gx;ix++){const x=ix*gw-wi/2,p=[0,0,0];p[u]=x*ud;p[v]=y*vd;p[w2]=dep/2;P.push(...p);const n=[0,0,0];n[w2]=dep>0?1:-1;N.push(...n);U.push(ix/gx,1-iy/gy)}}
   for(let iy=0;iy<gy;iy++)for(let ix=0;ix<gx;ix++){const a=off+ix+(gx+1)*iy,b=off+ix+(gx+1)*(iy+1),c=off+ix+1+(gx+1)*(iy+1),d2=off+ix+1+(gx+1)*iy;I.push(a,b,d2,b,c,d2)}nv+=(gx+1)*(gy+1)};
  plane(2,1,0,-1,-1,w,d,h,w,ds,hs);plane(2,1,0,1,-1,-w,d,h,-w,ds,hs);plane(0,2,1,1,1,h,w,d,h,ws,ds);plane(0,2,1,1,-1,-h,w,d,-h,ws,ds);plane(0,1,2,1,-1,d,w,h,d,ws,hs);plane(0,1,2,-1,-1,-d,w,h,-d,ws,hs);
  this.setAttribute('position',new BufferAttribute(new Float32Array(P),3));this.setAttribute('normal',new BufferAttribute(new Float32Array(N),3));this.setAttribute('uv',new BufferAttribute(new Float32Array(U),2));this.setIndex(I)}}
class PlaneGeometry extends BufferGeometry{constructor(w=1,h=1,ws=1,hs=1){super();const P=[],N=[],U=[],I=[];for(let iy=0;iy<=hs;iy++)for(let ix=0;ix<=ws;ix++){P.push(ix*w/ws-w/2,-(iy*h/hs-h/2),0);N.push(0,0,1);U.push(ix/ws,1-iy/hs)}
  for(let iy=0;iy<hs;iy++)for(let ix=0;ix<ws;ix++){const a=ix+(ws+1)*iy,b=ix+(ws+1)*(iy+1),c=ix+1+(ws+1)*(iy+1),d=ix+1+(ws+1)*iy;I.push(a,b,d,b,c,d)}
  this.setAttribute('position',new BufferAttribute(new Float32Array(P),3));this.setAttribute('normal',new BufferAttribute(new Float32Array(N),3));this.setAttribute('uv',new BufferAttribute(new Float32Array(U),2));this.setIndex(I)}}
class CircleGeometry extends BufferGeometry{constructor(r=1,n=8,ts=0,tl=PI*2){super();const P=[0,0,0],N=[0,0,1],U=[.5,.5],I=[];
  for(let i=0;i<=n;i++){const t=ts+i/n*tl,c=Math.cos(t),s=Math.sin(t);P.push(r*c,r*s,0);N.push(0,0,1);U.push(c*.5+.5,s*.5+.5)}for(let i=1;i<=n;i++)I.push(i,i+1,0);
  this.setAttribute('position',new BufferAttribute(new Float32Array(P),3));this.setAttribute('normal',new BufferAttribute(new Float32Array(N),3));this.setAttribute('uv',new BufferAttribute(new Float32Array(U),2));this.setIndex(I)}}
class CylinderGeometry extends BufferGeometry{constructor(rt=1,rb=1,h=1,rs=8,hs=1,open=false,ts=0,tl=PI*2){super();const P=[],N=[],U=[],I=[];let idx=0;const grid=[];
  const slope=(rb-rt)/h;for(let y=0;y<=hs;y++){const row=[],v=y/hs,r=v*(rb-rt)+rt;for(let x=0;x<=rs;x++){const u=x/rs,th=u*tl+ts,s=Math.sin(th),c=Math.cos(th);P.push(r*s,-v*h+h/2,r*c);const n=new Vector3(s,slope,c).normalize();N.push(n.x,n.y,n.z);U.push(u,1-v);row.push(idx++)}grid.push(row)}
  for(let x=0;x<rs;x++)for(let y=0;y<hs;y++){const a=grid[y][x],b=grid[y+1][x],c=grid[y+1][x+1],d=grid[y][x+1];if(rt>0||y!==0)I.push(a,b,d);if(rb>0||y!==hs-1)I.push(b,c,d)}
  if(!open)for(const top of[true,false]){const r=top?rt:rb;if(r<=0)continue;const sg=top?1:-1,cI=idx;for(let x=1;x<=rs;x++){P.push(0,sg*h/2,0);N.push(0,sg,0);U.push(.5,.5);idx++}const st=idx;for(let x=0;x<=rs;x++){const th=x/rs*tl+ts,c=Math.cos(th),s=Math.sin(th);P.push(r*s,sg*h/2,r*c);N.push(0,sg,0);U.push(c*.5+.5,s*.5*sg+.5);idx++}
   for(let x=0;x<rs;x++){const c=cI+x,i=st+x;if(top)I.push(i,i+1,c);else I.push(i+1,i,c)}}
  this.setAttribute('position',new BufferAttribute(new Float32Array(P),3));this.setAttribute('normal',new BufferAttribute(new Float32Array(N),3));this.setAttribute('uv',new BufferAttribute(new Float32Array(U),2));this.setIndex(I)}}
class ConeGeometry extends CylinderGeometry{constructor(r=1,h=1,rs=8,hs=1,o,ts,tl){super(0,r,h,rs,hs,o,ts,tl)}}
class SphereGeometry extends BufferGeometry{constructor(r=1,ws=8,hs=6){super();const P=[],N=[],U=[],I=[],g=[];let k=0;for(let y=0;y<=hs;y++){const row=[],v=y/hs;for(let x=0;x<=ws;x++){const u=x/ws,px=-r*Math.cos(u*PI*2)*Math.sin(v*PI),py=r*Math.cos(v*PI),pz=r*Math.sin(u*PI*2)*Math.sin(v*PI);P.push(px,py,pz);const n=new Vector3(px,py,pz).normalize();N.push(n.x,n.y,n.z);U.push(u,1-v);row.push(k++)}g.push(row)}
  for(let y=0;y<hs;y++)for(let x=0;x<ws;x++){const a=g[y][x+1],b=g[y][x],c=g[y+1][x],d=g[y+1][x+1];if(y!==0)I.push(a,b,d);if(y!==hs-1)I.push(b,c,d)}
  this.setAttribute('position',new BufferAttribute(new Float32Array(P),3));this.setAttribute('normal',new BufferAttribute(new Float32Array(N),3));this.setAttribute('uv',new BufferAttribute(new Float32Array(U),2));this.setIndex(I)}}
class IcosahedronGeometry extends BufferGeometry{constructor(r=1,detail=0){super();const t=(1+Math.sqrt(5))/2;let V=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(v=>new Vector3(...v).normalize());
  let F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  for(let d=0;d<detail;d++){const NF=[],mid=new Map(),gm=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(mid.has(k))return mid.get(k);const m=V[a].clone().add(V[b]).normalize();V.push(m);mid.set(k,V.length-1);return V.length-1};for(const[a,b,c]of F){const ab=gm(a,b),bc=gm(b,c),ca=gm(c,a);NF.push([a,ab,ca],[b,bc,ab],[c,ca,bc],[ab,bc,ca])}F=NF}
  const P=[],N=[],U=[];for(const f of F)for(const i of f){const v=V[i];P.push(v.x*r,v.y*r,v.z*r);N.push(v.x,v.y,v.z);U.push(Math.atan2(v.z,-v.x)/(2*PI)+.5,1-(Math.atan2(-v.y,Math.hypot(v.x,v.z))/PI+.5))}
  this.setAttribute('position',new BufferAttribute(new Float32Array(P),3));this.setAttribute('normal',new BufferAttribute(new Float32Array(N),3));this.setAttribute('uv',new BufferAttribute(new Float32Array(U),2))}}
// ---------- earcut (ear clipping with hole bridging)
function Nd(i,x,y){this.i=i;this.x=x;this.y=y;this.prev=null;this.next=null;this.steiner=false}
const area=(p,q,r)=>(q.y-p.y)*(r.x-q.x)-(q.x-p.x)*(r.y-q.y),eqs=(a,b)=>a.x===b.x&&a.y===b.y;
function insN(i,x,y,last){const p=new Nd(i,x,y);if(!last){p.prev=p;p.next=p}else{p.next=last.next;p.prev=last;last.next.prev=p;last.next=p}return p}
function remN(p){p.next.prev=p.prev;p.prev.next=p.next}
function sArea(d,s,e){let sum=0;for(let i=s,j=e-2;i<e;i+=2){sum+=(d[j]-d[i])*(d[i+1]+d[j+1]);j=i}return sum}
function linkL(d,s,e,cw){let last;if(cw===(sArea(d,s,e)>0)){for(let i=s;i<e;i+=2)last=insN(i,d[i],d[i+1],last)}else{for(let i=e-2;i>=s;i-=2)last=insN(i,d[i],d[i+1],last)}if(last&&eqs(last,last.next)){remN(last);last=last.next}return last}
function filt(start,end){if(!start)return start;if(!end)end=start;let p=start,again;do{again=false;if(!p.steiner&&(eqs(p,p.next)||area(p.prev,p,p.next)===0)){remN(p);p=end=p.prev;if(p===p.next)break;again=true}else p=p.next}while(again||p!==end);return end}
const pit=(ax,ay,bx,by,cx,cy,px,py)=>(cx-px)*(ay-py)-(ax-px)*(cy-py)>=0&&(ax-px)*(by-py)-(bx-px)*(ay-py)>=0&&(bx-px)*(cy-py)-(cx-px)*(by-py)>=0;
const sgn=n=>n>0?1:n<0?-1:0,onSeg=(p,q,r)=>q.x<=Math.max(p.x,r.x)&&q.x>=Math.min(p.x,r.x)&&q.y<=Math.max(p.y,r.y)&&q.y>=Math.min(p.y,r.y);
function ints(p1,q1,p2,q2){const o1=sgn(area(p1,q1,p2)),o2=sgn(area(p1,q1,q2)),o3=sgn(area(p2,q2,p1)),o4=sgn(area(p2,q2,q1));if(o1!==o2&&o3!==o4)return true;if(o1===0&&onSeg(p1,p2,q1))return true;if(o2===0&&onSeg(p1,q2,q1))return true;if(o3===0&&onSeg(p2,p1,q2))return true;if(o4===0&&onSeg(p2,q1,q2))return true;return false}
function locIn(a,b){return area(a.prev,a,a.next)<0?area(a,b,a.next)>=0&&area(a,a.prev,b)>=0:area(a,b,a.prev)<0||area(a,a.next,b)<0}
function midIn(a,b){let p=a,inside=false;const px=(a.x+b.x)/2,py=(a.y+b.y)/2;do{if(((p.y>py)!==(p.next.y>py))&&p.next.y!==p.y&&(px<(p.next.x-p.x)*(py-p.y)/(p.next.y-p.y)+p.x))inside=!inside;p=p.next}while(p!==a);return inside}
function intsPoly(a,b){let p=a;do{if(p.i!==a.i&&p.next.i!==a.i&&p.i!==b.i&&p.next.i!==b.i&&ints(p,p.next,a,b))return true;p=p.next}while(p!==a);return false}
function validDiag(a,b){return a.next.i!==b.i&&a.prev.i!==b.i&&!intsPoly(a,b)&&(locIn(a,b)&&locIn(b,a)&&midIn(a,b)&&(area(a.prev,a,b.prev)||area(a,b.prev,b))||eqs(a,b)&&area(a.prev,a,a.next)>0&&area(b.prev,b,b.next)>0)}
function splitP(a,b){const a2=new Nd(a.i,a.x,a.y),b2=new Nd(b.i,b.x,b.y),an=a.next,bp=b.prev;a.next=b;b.prev=a;a2.next=an;an.prev=a2;b2.next=a2;a2.prev=b2;bp.next=b2;b2.prev=bp;return b2}
function isEar(ear){const a=ear.prev,b=ear,c=ear.next;if(area(a,b,c)>=0)return false;let p=ear.next.next;while(p!==ear.prev){if(pit(a.x,a.y,b.x,b.y,c.x,c.y,p.x,p.y)&&area(p.prev,p,p.next)>=0)return false;p=p.next}return true}
function cure(start,tris){let p=start;do{const a=p.prev,b=p.next.next;if(!eqs(a,b)&&ints(a,p,p.next,b)&&locIn(a,b)&&locIn(b,a)){tris.push(a.i/2,p.i/2,b.i/2);remN(p);remN(p.next);p=start=b}p=p.next}while(p!==start);return filt(p)}
function splitE(start,tris){let a=start;do{let b=a.next.next;while(b!==a.prev){if(a.i!==b.i&&validDiag(a,b)){let c=splitP(a,b);a=filt(a,a.next);c=filt(c,c.next);earL(a,tris);earL(c,tris);return}b=b.next}a=a.next}while(a!==start)}
function earL(ear,tris,pass){if(!ear)return;let stop=ear,prev,next;while(ear.prev!==ear.next){prev=ear.prev;next=ear.next;if(isEar(ear)){tris.push(prev.i/2,ear.i/2,next.i/2);remN(ear);ear=next.next;stop=next.next;continue}ear=next;if(ear===stop){if(!pass)earL(filt(ear),tris,1);else if(pass===1){ear=cure(filt(ear),tris);earL(ear,tris,2)}else if(pass===2)splitE(ear,tris);break}}}
function holeBridge(hole,outer){let p=outer,hx=hole.x,hy=hole.y,qx=-Infinity,m;do{if(hy<=p.y&&hy>=p.next.y&&p.next.y!==p.y){const x=p.x+(hy-p.y)*(p.next.x-p.x)/(p.next.y-p.y);if(x<=hx&&x>qx){qx=x;if(x===hx){if(hy===p.y)return p;if(hy===p.next.y)return p.next}m=p.x<p.next.x?p:p.next}}p=p.next}while(p!==outer);
 if(!m)return null;if(hx===qx)return m;const stop=m,mx=m.x,my=m.y;let tanMin=Infinity,tan;p=m;do{if(hx>=p.x&&p.x>=mx&&hx!==p.x&&pit(hy<my?hx:qx,hy,mx,my,hy<my?qx:hx,hy,p.x,p.y)){tan=Math.abs(hy-p.y)/(hx-p.x);if(locIn(p,hole)&&(tan<tanMin||(tan===tanMin&&(p.x>m.x||(p.x===m.x&&area(m.prev,m,p.prev)<0&&area(p.next,m,m.next)<0))))){m=p;tanMin=tan}}p=p.next}while(p!==stop);return m}
function earcut(data,holeIdx){const hasH=holeIdx&&holeIdx.length,outerLen=hasH?holeIdx[0]*2:data.length;let outer=linkL(data,0,outerLen,true);const tris=[];if(!outer||outer.next===outer.prev)return tris;
 if(hasH){const q=[];for(let i=0;i<holeIdx.length;i++){const s=holeIdx[i]*2,e=i<holeIdx.length-1?holeIdx[i+1]*2:data.length,l=linkL(data,s,e,false);if(l===l.next)l.steiner=true;let p=l,lm=l;do{if(p.x<lm.x||(p.x===lm.x&&p.y<lm.y))lm=p;p=p.next}while(p!==l);q.push(lm)}
  q.sort((a,b)=>a.x-b.x);for(const h of q){const br=holeBridge(h,outer);if(br){const br2=splitP(br,h),fb=filt(br,br.next);filt(br2,br2.next);if(outer===br)outer=fb}outer=filt(outer,outer.next)}}
 earL(outer,tris);return tris}
T.__earcut=earcut;
class Path{constructor(pts){this.curves=[];this.points=[];this.holes=[];this.cur=null;if(pts&&pts.length){this.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++)this.lineTo(pts[i].x,pts[i].y)}}
 moveTo(x,y){this.points.push(new Vector2(x,y));return this}lineTo(x,y){this.points.push(new Vector2(x,y));return this}
 quadraticCurveTo(cx,cy,x,y){const p=this.points[this.points.length-1];for(let i=1;i<=6;i++){const t=i/6,u=1-t;this.points.push(new Vector2(u*u*p.x+2*u*t*cx+t*t*x,u*u*p.y+2*u*t*cy+t*t*y))}return this}getPoints(){return this.points}}
class Shape extends Path{constructor(p){super(p);this.holes=[]}extractPoints(){return{shape:this.points.map(p=>p.clone()),holes:this.holes.map(h=>h.points.map(p=>p.clone()))}}}
class ShapeGeometry extends BufferGeometry{constructor(shapes){super();const P=[],N=[],U=[],I=[];shapes=Array.isArray(shapes)?shapes:[shapes];
  for(const sh of shapes){const off=P.length/3,pt=sh.extractPoints();let sv=pt.shape;const hs=pt.holes;const dedup=a=>{if(a.length>1&&eqs(a[0],a[a.length-1]))a.pop()};dedup(sv);hs.forEach(dedup);
   const flat=[],hi=[];for(const v of sv)flat.push(v.x,v.y);let all=sv.slice();for(const h of hs){hi.push(flat.length/2);for(const v of h)flat.push(v.x,v.y);all=all.concat(h)}
   const tr=earcut(flat,hi);for(const v of all){P.push(v.x,v.y,0);N.push(0,0,1);U.push(v.x,v.y)}
   for(let i=0;i<tr.length;i+=3){let a=tr[i],b=tr[i+1],c=tr[i+2];const A=all[a],B=all[b],C=all[c],ar=(B.x-A.x)*(C.y-A.y)-(B.y-A.y)*(C.x-A.x);if(ar<0){const t=b;b=c;c=t}I.push(a+off,b+off,c+off)}}
  this.setAttribute('position',new BufferAttribute(new Float32Array(P),3));this.setAttribute('normal',new BufferAttribute(new Float32Array(N),3));this.setAttribute('uv',new BufferAttribute(new Float32Array(U),2));this.setIndex(I)}}

class LatheGeometry extends BufferGeometry{constructor(pts,seg=12){super();const P=[],N=[],U=[],I=[];for(let i=0;i<=seg;i++){const a=i/seg*PI*2,s=Math.sin(a),c=Math.cos(a);for(let j=0;j<pts.length;j++){const p=pts[j];P.push(p.x*s,p.y,p.x*c);N.push(s,0,c);U.push(i/seg,j/(pts.length-1))}}
  for(let i=0;i<seg;i++)for(let j=0;j<pts.length-1;j++){const a=i*pts.length+j,b=a+pts.length;I.push(a,b,a+1,b,b+1,a+1)}
  this.setAttribute('position',new BufferAttribute(new Float32Array(P),3));this.setAttribute('normal',new BufferAttribute(new Float32Array(N),3));this.setAttribute('uv',new BufferAttribute(new Float32Array(U),2));this.setIndex(I);this.computeVertexNormals()}}
class TorusGeometry extends BufferGeometry{constructor(R=1,r=.4,rs=8,ts=6,arc=PI*2){super();const P=[],N=[],U=[],I=[];for(let j=0;j<=rs;j++)for(let i=0;i<=ts;i++){const u=i/ts*arc,v=j/rs*PI*2,x=(R+r*Math.cos(v))*Math.cos(u),y=(R+r*Math.cos(v))*Math.sin(u),z=r*Math.sin(v);P.push(x,y,z);N.push(Math.cos(v)*Math.cos(u),Math.cos(v)*Math.sin(u),Math.sin(v));U.push(i/ts,j/rs)}
  for(let j=1;j<=rs;j++)for(let i=1;i<=ts;i++){const a=(ts+1)*j+i-1,b=(ts+1)*(j-1)+i-1,c=(ts+1)*(j-1)+i,d=(ts+1)*j+i;I.push(a,b,d,b,c,d)}
  this.setAttribute('position',new BufferAttribute(new Float32Array(P),3));this.setAttribute('normal',new BufferAttribute(new Float32Array(N),3));this.setAttribute('uv',new BufferAttribute(new Float32Array(U),2));this.setIndex(I)}}
class ExtrudeGeometry extends BufferGeometry{constructor(shape,o){super();o=o||{};const d=(o.depth||1)+2*(o.bevelEnabled?(o.bevelThickness||0):0),z0=o.bevelEnabled?-(o.bevelThickness||0):0,pts=shape.extractPoints().shape;if(pts.length>1&&eqs(pts[0],pts[pts.length-1]))pts.pop();
  const P=[],N=[],U=[],I=[],flat=[],hs=shape.extractPoints().holes.map(h=>{if(h.length>1&&eqs(h[0],h[h.length-1]))h.pop();return h}),hi=[];for(const v of pts)flat.push(v.x,v.y);
  let all=pts.slice();for(const h of hs){hi.push(flat.length/2);for(const v of h)flat.push(v.x,v.y);all=all.concat(h)}const tr=earcut(flat,hi);
  for(const [zz,nz] of [[z0,-1],[z0+d,1]]){const off=P.length/3;for(const v of all){P.push(v.x,v.y,zz);N.push(0,0,nz);U.push(v.x,v.y)}for(let i=0;i<tr.length;i+=3){const A=all[tr[i]],B=all[tr[i+1]],C=all[tr[i+2]],ar=(B.x-A.x)*(C.y-A.y)-(B.y-A.y)*(C.x-A.x);let a=tr[i],b=tr[i+1],c=tr[i+2];if((ar<0)!==(nz<0)){const t=b;b=c;c=t}I.push(a+off,b+off,c+off)}}
  for(const [ring,inner] of [[pts,0]].concat(hs.map(h=>[h,1]))){let sa=0;for(let i=0;i<ring.length;i++){const p=ring[i],q=ring[(i+1)%ring.length];sa+=p.x*q.y-q.x*p.y}if(inner)sa=-sa;
  for(let i=0;i<ring.length;i++){const p=ring[i],q=ring[(i+1)%ring.length],off=P.length/3;let nx=q.y-p.y,ny=-(q.x-p.x);const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;if(sa<0){nx=-nx;ny=-ny}
   P.push(p.x,p.y,z0,q.x,q.y,z0,q.x,q.y,z0+d,p.x,p.y,z0+d);for(let k=0;k<4;k++)N.push(nx,ny,0);U.push(0,0,1,0,1,1,0,1);if(sa>0)I.push(off,off+1,off+2,off,off+2,off+3);else I.push(off,off+2,off+1,off,off+3,off+2)}}
  this.setAttribute('position',new BufferAttribute(new Float32Array(P),3));this.setAttribute('normal',new BufferAttribute(new Float32Array(N),3));this.setAttribute('uv',new BufferAttribute(new Float32Array(U),2));this.setIndex(I)}}
// ---------- materials, textures
class Texture{constructor(img){this.image=img;this.wrapS=this.wrapT=1001;this.repeat=new Vector2(1,1);this.offset=new Vector2(0,0);this.anisotropy=1;this.flipY=true;this.version=0;this.minFilter=1008;this.magFilter=1006;this.isTexture=true;this.id=_id++}
 set needsUpdate(v){if(v)this.version++}clone(){const t=new Texture(this.image);t.wrapS=this.wrapS;t.wrapT=this.wrapT;t.repeat.copy(this.repeat);t.offset.copy(this.offset);t.anisotropy=this.anisotropy;t.version=1;return t}dispose(){}}
class CanvasTexture extends Texture{constructor(c){super(c);this.version=1}}
class Material{constructor(){this.isMaterial=true;this.side=0;this.transparent=false;this.opacity=1;this.depthWrite=true;this.depthTest=true;this.blending=1;this.fog=true;this.vertexColors=false;this.alphaTest=0;this.polygonOffset=false;this.polygonOffsetFactor=0;this.polygonOffsetUnits=0;this.visible=true;this.color=new Color(0xffffff);this.map=null;this.userData={};this.id=_id++}
 setValues(v){if(!v)return;for(const k in v){const c=this[k];if(c&&c.isColor)c.set(v[k]);else this[k]=v[k]}}dispose(){}clone(){const m=new this.constructor();for(const k in this){const v=this[k];m[k]=v&&v.isColor?v.clone():v}m.userData=Object.assign({},this.userData);return m}}
class MeshBasicMaterial extends Material{constructor(p){super();this.type='MeshBasicMaterial';this.setValues(p)}}
class MeshLambertMaterial extends Material{constructor(p){super();this.type='MeshLambertMaterial';this.emissive=new Color(0);this.emissiveIntensity=1;this.setValues(p)}}
class MeshPhongMaterial extends Material{constructor(p){super();this.type='MeshPhongMaterial';this.emissive=new Color(0);this.emissiveIntensity=1;this.specular=new Color(0x111111);this.shininess=30;this.bumpMap=null;this.bumpScale=1;this.normalMap=null;this.normalScale=new Vector2(1,1);this.setValues(p)}}
class PointsMaterial extends Material{constructor(p){super();this.type='PointsMaterial';this.size=1;this.sizeAttenuation=true;this.setValues(p)}}
class SpriteMaterial extends Material{constructor(p){super();this.type='SpriteMaterial';this.rotation=0;this.setValues(p)}}
class Vector4{constructor(x=0,y=0,z=0,w=1){this.x=x;this.y=y;this.z=z;this.w=w}set(x,y,z,w){this.x=x;this.y=y;this.z=z;this.w=w;return this}}
class ShaderMaterial extends Material{constructor(p){super();this.type='ShaderMaterial';this.isShaderMaterial=true;this.uniforms={};this.defines={};this.vertexShader='';this.fragmentShader='';this.setValues(p)}}
class DataTexture extends Texture{constructor(data,w,h,format,type){super({data,width:w,height:h});this.isDataTexture=true;this.format=format;this.type=type;this.flipY=false;this.generateMipmaps=false;this.version=1}}
class Mesh extends Object3D{constructor(g,m){super();this.type='Mesh';this.geometry=g||new BufferGeometry();this.material=m||new MeshBasicMaterial()}}
class InstancedMesh extends Mesh{constructor(g,m,n){super(g,m);this.type='InstancedMesh';this.count=n;this.instanceMatrix=new BufferAttribute(new Float32Array(n*16),16);this.instanceColor=null;const I=new Matrix4().elements;for(let i=0;i<n;i++)for(let k=0;k<16;k++)this.instanceMatrix.array[i*16+k]=I[k]}
 setMatrixAt(i,m){const a=this.instanceMatrix.array,o=i*16,e=m.elements;for(let k=0;k<16;k++)a[o+k]=e[k]}setColorAt(i,c){if(!this.instanceColor){this.instanceColor=new BufferAttribute(new Float32Array(this.count*3).fill(1),3)}const a=this.instanceColor.array;a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}}
class Points extends Object3D{constructor(g,m){super();this.type='Points';this.geometry=g||new BufferGeometry();this.material=m||new PointsMaterial()}}
class Sprite extends Object3D{constructor(m){super();this.type='Sprite';this.material=m||new SpriteMaterial()}}
Object.assign(T,{Vector4,ShaderMaterial,DataTexture,RGBAFormat:1023,FloatType:1015,UnsignedByteType:1009,NearestFilter:1003,LatheGeometry,TorusGeometry,ExtrudeGeometry,Object3D,Group,Scene,Fog,Light,AmbientLight,HemisphereLight,DirectionalLight,PointLight,PerspectiveCamera,BoxGeometry,PlaneGeometry,CircleGeometry,CylinderGeometry,ConeGeometry,SphereGeometry,IcosahedronGeometry,Path,Shape,ShapeGeometry,Texture,CanvasTexture,Material,MeshBasicMaterial,MeshLambertMaterial,MeshPhongMaterial,PointsMaterial,SpriteMaterial,Mesh,InstancedMesh,Points,Sprite});
})(window);
