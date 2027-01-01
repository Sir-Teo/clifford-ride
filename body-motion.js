// Moves one 22-joint Rocketbox body: standing, walking, running, jumping
// and getting into cars. Walking and standing start from the packed motion
// clips. Everything else is worked out from the speed and the ground.
// Axes: +x the person's left, +y up, +z ahead. Metres of the bind mesh.
import {walkProfile,walkFrame} from './walk.js';

export const boneCount=22;
// Biped hangs the collar bones on the neck and the thighs on the waist.
export const parents=[-1,0,1,2,3,4,4,6,7,8,4,10,11,12,1,14,15,16,1,18,19,20];
const sin=Math.sin,cos=Math.cos,tau=2*Math.PI,hypot=Math.hypot,sqrt=Math.sqrt;
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const near=(rate,dt)=>1-Math.exp(-rate*dt);
const wrap=a=>a-tau*Math.round(a/tau);

// Joint centres in the bind pose, solved from the packed clips: the point
// of each joint that its two bones agree on in all 190 frames.
// tests/body-motion.test.mjs repeats the fit.
const man=[[0,.895,0],[0,1.0154,0],[0,1.1686,-.0089],[0,1.3217,-.0203],[0,1.5209,-.0123],[0,1.5872,.0082],
  [.0727,1.4595,-.0236],[.2104,1.4281,-.0254],[.4156,1.2293,-.0193],[.5877,1.0454,.0809],
  [.0883,.8952,0],[.1115,.4971,.0158],[.117,.1016,-.0145],[.1518,.0027,.1192]];
const woman=[[0,.9233,0],[0,1.0436,-.0016],[0,1.1678,-.0045],[0,1.2889,-.018],[0,1.4538,-.0717],[0,1.5223,-.0562],
  [.0765,1.4028,-.0562],[.1721,1.38,-.0605],[.3581,1.209,-.0627],[.5244,1.0631,.0307],
  [.0883,.9233,0],[.1015,.4986,-.0314],[.1184,.0999,-.0625],[.1516,.0024,.0688]];
function joints(list,k=1){
  const J=new Float64Array(boneCount*3),put=(j,[x,y,z],s)=>{J[j*3]=x*s*k;J[j*3+1]=y*k;J[j*3+2]=z*k};
  list.forEach((p,i)=>{
    if(i<6)return put(i,p,1);
    const arm=i<10;
    put(arm?i:i+4,p,1);put(arm?i+4:i+8,p,-1);
  });
  return J;
}
export const builds={man:joints(man),woman:joints(woman),child:joints(man,.79)};

// ---------- quaternions, kept in flat arrays so a frame allocates nothing
const E=new Float64Array(4);
function mul(o,i,a,j,b,k){
  const ax=a[j],ay=a[j+1],az=a[j+2],aw=a[j+3],bx=b[k],by=b[k+1],bz=b[k+2],bw=b[k+3];
  o[i]=aw*bx+ax*bw+ay*bz-az*by;o[i+1]=aw*by-ax*bz+ay*bw+az*bx;
  o[i+2]=aw*bz+ax*by-ay*bx+az*bw;o[i+3]=aw*bw-ax*bx-ay*by-az*bz;
}
function turn(o,i,q,j,x,y,z){
  const a=q[j],b=q[j+1],c=q[j+2],w=q[j+3];
  const X=2*(b*z-c*y),Y=2*(c*x-a*z),Z=2*(a*y-b*x);
  o[i]=x+w*X+b*Z-c*Y;o[i+1]=y+w*Y+c*X-a*Z;o[i+2]=z+w*Z+a*Y-b*X;
}
// Yaw about y, then pitch about x, then roll about z.
function euler(o,i,pitch,yaw,roll){
  const a=sin(pitch/2),A=cos(pitch/2),b=sin(yaw/2),B=cos(yaw/2),c=sin(roll/2),C=cos(roll/2);
  o[i]=B*a*C+b*A*c;o[i+1]=b*A*C-B*a*c;o[i+2]=B*A*c-b*a*C;o[i+3]=B*A*C+b*a*c;
}
function blendQ(o,i,b,k,w){
  const d=o[i]*b[k]+o[i+1]*b[k+1]+o[i+2]*b[k+2]+o[i+3]*b[k+3],s=d<0?-w:w,r=1-w;
  const x=o[i]*r+b[k]*s,y=o[i+1]*r+b[k+1]*s,z=o[i+2]*r+b[k+2]*s,q=o[i+3]*r+b[k+3]*s,n=1/hypot(x,y,z,q);
  o[i]=x*n;o[i+1]=y*n;o[i+2]=z*n;o[i+3]=q*n;
}
function fromMatrix(o,i,m,k){
  const a=m[k],b=m[k+1],c=m[k+2],d=m[k+4],e=m[k+5],f=m[k+6],g=m[k+8],h=m[k+9],l=m[k+10],t=a+e+l;
  let x,y,z,w;
  if(t>0){w=1+t;x=h-f;y=c-g;z=d-b}
  else if(a>e&&a>l){x=1+a-e-l;w=h-f;y=b+d;z=c+g}
  else if(e>l){y=1+e-a-l;w=c-g;x=b+d;z=f+h}
  else{z=1+l-a-e;w=d-b;x=c+g;y=f+h}
  const n=1/hypot(x,y,z,w);
  o[i]=x*n;o[i+1]=y*n;o[i+2]=z*n;o[i+3]=w*n;
}

// A pose: hip position, local turns of the 14 upper joints, and for each
// leg the ankle, the foot's turn, the toe bend and the way the knee points.
const upper=14,LEG=11,size=3+upper*4+2*LEG,legAt=3+upper*4;
function blend(o,b,w,at=0){
  if(w<=0)return;
  for(let i=0;i<3;i++)o[i]+=(b[at+i]-o[i])*w;
  for(let j=0;j<upper;j++)blendQ(o,3+j*4,b,at+3+j*4,w);
  blendLegs(o,b,w,at);
}
function blendLegs(o,b,w,at=0){
  for(let s=0;s<2;s++){
    const i=legAt+s*LEG;
    for(const k of leg3)o[i+k]+=(b[at+i+k]-o[i+k])*w;
    blendQ(o,i+3,b,at+i+3,w);
  }
}
const leg3=[0,1,2,7,8,9,10];

// Turn one packed clip into poses. Read once when a resident is chosen.
function readClip(pose,start,frames,J){
  const out=new Float64Array((frames+1)*size),W=new Float64Array(boneCount*4),c=new Float64Array(4),v=new Float64Array(3);
  for(let f=0;f<=frames;f++){
    const at=f*size,base=(start+f)*boneCount*12;
    for(let j=0;j<boneCount;j++)fromMatrix(W,j*4,pose,base+j*12);
    const point=(o,i,j,k)=>{for(let r=0;r<3;r++){const m=base+j*12+r*4;
      o[i+r]=pose[m]*J[k*3]+pose[m+1]*J[k*3+1]+pose[m+2]*J[k*3+2]+pose[m+3]}};
    point(out,at,0,0);
    for(let j=0;j<upper;j++){
      const p=parents[j];
      if(p<0){for(let k=0;k<4;k++)out[at+3+k]=W[k];continue}
      for(let k=0;k<4;k++)c[k]=k<3?-W[p*4+k]:W[p*4+3];
      mul(out,at+3+j*4,c,0,W,j*4);
    }
    for(let s=0;s<2;s++){
      const i=at+legAt+s*LEG,a=14+4*s;
      point(out,i,a+2,a+2);
      for(let k=0;k<4;k++){out[i+3+k]=W[(a+2)*4+k];c[k]=k<3?-W[(a+2)*4+k]:W[(a+2)*4+3]}
      mul(E,0,c,0,W,(a+3)*4);
      out[i+7]=2*Math.atan2(E[0],E[3]);
      turn(v,0,W,a*4,0,0,1);
      for(let k=0;k<3;k++)out[i+8+k]=v[k];
    }
  }
  return {out,frames};
}
function sampleClip(o,clip,a,b,t){
  const A=a*size,src=clip.out;
  for(let i=0;i<size;i++)o[i]=src[A+i];
  if(t>0)blend(o,src,t,b*size);
}

// ---------- running
// Swing of one leg as hip and knee angles in degrees, and how far the toes
// point beyond the shin. A jog on the left, a full sprint on the right.
const swing=[
  [.14,-14,60,24, -12,84,28],[.34,9,91,10, 20,121,8],[.5,31,94,2, 47,113,-3],
  [.67,43,73,-3, 62,76,-8],[.85,40,46,-4, 47,40,-6]
].map(r=>r.map((v,i)=>i?v*Math.PI/180:v));
// The little steps of a child: less lift in front, heels kicked up behind.
const kid=[
  [.14,-16,64,26, -13,88,30],[.34,3,92,14, 12,118,12],[.5,25,94,5, 35,104,2],
  [.67,38,79,0, 47,70,-4],[.85,37,55,-3, 40,41,-5]
].map(r=>r.map((v,i)=>i?v*Math.PI/180:v));
const keys=new Float64Array(7*4),slope=new Float64Array(7*4),spot=new Float64Array(3);

export function bodyMotion(J,style={}){
  const S=new Float64Array(size),B=new Float64Array(size),W=new Float64Array(boneCount*4),O=new Float64Array(boneCount*3);
  const {stoop=0,loose=0,narrow=0,spring=1,child=false,tempo=1}=style;
  const L1=hypot(J[45]-J[42],J[46]-J[43],J[47]-J[44]),L2=hypot(J[48]-J[45],J[49]-J[46],J[50]-J[47]);
  const reach=.9985*(L1+L2),shape=reach/.793,hipHeight=J[1];
  // Heel, ball and sole relative to the ankle.
  const ankle=J[49],ball=J[53]-J[50],heel=-.078*shape,out=J[51]-J[48];
  const arm1=hypot(J[24]-J[21],J[25]-J[22],J[26]-J[23]),arm2=hypot(J[27]-J[24],J[28]-J[25],J[29]-J[26]);
  const hang=Math.PI/2+Math.atan2(J[25]-J[22],J[24]-J[21]);
  // Bind axes of thighs and shins: along the bone, then ahead.
  const axes=[14,15,18,19,7,8,11,12].map(j=>basis(new Float64Array(9),J[j*3+3]-J[j*3],J[j*3+4]-J[j*3+1],J[j*3+5]-J[j*3+2],0,0,1));
  let clips=null;
  const pose=new Float64Array(16*boneCount);

  function basis(o,x,y,z,px,py,pz){
    let n=1/(hypot(x,y,z)||1);x*=n;y*=n;z*=n;
    const d=px*x+py*y+pz*z;px-=d*x;py-=d*y;pz-=d*z;
    n=1/(hypot(px,py,pz)||1);px*=n;py*=n;pz*=n;
    o[0]=x;o[1]=y;o[2]=z;o[3]=px;o[4]=py;o[5]=pz;
    o[6]=y*pz-z*py;o[7]=z*px-x*pz;o[8]=x*py-y*px;
    return o;
  }
  const B1=new Float64Array(9);
  // Turn bone j so its bind axes lie along the new bone and bend plane.
  function aim(j,a,ox,oy,oz,x,y,z,px,py,pz){
    basis(B1,x,y,z,px,py,pz);
    const m=j*16,bx=J[j*3],by=J[j*3+1],bz=J[j*3+2];
    for(let r=0;r<3;r++)for(let c=0;c<3;c++)
      pose[m+c*4+r]=B1[r]*a[c]+B1[3+r]*a[3+c]+B1[6+r]*a[6+c];
    for(let r=0;r<3;r++)pose[m+12+r]=(r?r>1?oz:oy:ox)-pose[m+r]*bx-pose[m+4+r]*by-pose[m+8+r]*bz;
    pose[m+15]=1;
  }
  function rigid(j,q,i,ox,oy,oz){
    const x=q[i],y=q[i+1],z=q[i+2],w=q[i+3],m=j*16,bx=J[j*3],by=J[j*3+1],bz=J[j*3+2];
    pose[m]=1-2*(y*y+z*z);pose[m+1]=2*(x*y+w*z);pose[m+2]=2*(x*z-w*y);
    pose[m+4]=2*(x*y-w*z);pose[m+5]=1-2*(x*x+z*z);pose[m+6]=2*(y*z+w*x);
    pose[m+8]=2*(x*z+w*y);pose[m+9]=2*(y*z-w*x);pose[m+10]=1-2*(x*x+y*y);
    pose[m+12]=ox-pose[m]*bx-pose[m+4]*by-pose[m+8]*bz;
    pose[m+13]=oy-pose[m+1]*bx-pose[m+5]*by-pose[m+9]*bz;
    pose[m+14]=oz-pose[m+2]*bx-pose[m+6]*by-pose[m+10]*bz;
    pose[m+15]=1;
  }

  const q4=new Float64Array(4),r4=new Float64Array(4),H=[new Float64Array(4),new Float64Array(4)],C=[new Float64Array(4),new Float64Array(4)];
  for(const s of [0,1]){euler(H[s],0,0,0,(s?1:-1)*hang);euler(C[s],0,0,0,(s?-1:1)*hang)}
  // One arm: forward swing, distance from the side, elbow, inward turn.
  function arm(o,s,f,away,bend,inward,collar=0){
    const k=s?-1:1,a=s?11:7;
    euler(o,3+(a-1)*4,0,-k*collar,0);
    euler(q4,0,-f,0,0);euler(r4,0,0,0,k*away);mul(q4,0,q4,0,r4,0);
    euler(r4,0,0,-k*inward,0);mul(q4,0,q4,0,r4,0);
    mul(o,3+a*4,q4,0,H[s],0);
    euler(q4,0,-bend,0,0);mul(q4,0,C[s],0,q4,0);mul(o,3+(a+1)*4,q4,0,H[s],0);
    const h=3+(a+2)*4;o[h]=o[h+1]=o[h+2]=0;o[h+3]=1;
  }
  // Roll the shoe about its heel or the ball of the foot.
  // The toes stay flat behind a rising heel.
  function plant(o,s,x,z,pitch,yaw,lift=0){
    const i=legAt+s*LEG,k=s?-1:1,edge=pitch>0?ball:heel;
    const dz=edge-edge*cos(pitch)+ankle*sin(pitch),dy=ankle*cos(pitch)+edge*sin(pitch);
    foot(o,s,x,dy+lift,z+dz,pitch,yaw);
    o[i+7]=-clamp(pitch,0,.8);
    return k;
  }
  function foot(o,s,x,y,z,pitch,yaw){
    const i=legAt+s*LEG,k=s?-1:1;
    o[i]=x*k;o[i+1]=y;o[i+2]=z;
    euler(o,i+3,pitch,k*yaw,0);
    o[i+7]=0;o[i+8]=k*(.06+sin(yaw)*.6);o[i+9]=0;o[i+10]=1;
  }
  // Ankle below a hip from hip and knee angles.
  function dangle(o,s,hx,hy,hz,thigh,knee,point,x){
    const shin=thigh-knee;
    foot(o,s,x,hy-L1*cos(thigh)-L2*cos(shin),hz+L1*sin(thigh)+L2*sin(shin),knee-thigh+point,.07);
    o[legAt+s*LEG+7]=-clamp(point*.35,0,.3);
  }

  // Gait numbers for a speed in m/s and the drawn scale.
  const gait={run:0,stride:1,stance:.3,walk:1.2};
  function pace(speed,scale){
    const leg=(reach*scale/.745)**.7/tempo;
    gait.walk=(.6+.46*clamp(speed,0,2.3))*leg;
    gait.sprint=clamp((speed-3.9)/3.2);
    gait.jog=(1.24+.368*clamp(speed,1.9,8.2))*leg;
    const length=(.69+.09*gait.sprint)*shape;
    gait.step=gait.jog/scale;
    gait.stance=clamp(length/gait.step,.16,.42);
    gait.front=(.335-.01*gait.sprint)*shape;
    return gait;
  }
  const at=[0,0,0];
  function stance(u,g){
    const s=u/g.stance,w=g.sprint,fore=child?.35+.65*w:w;
    const heelUp=Math.pow(ease((s-.42)/.58*.94),1.1)*(.98+.1*w);
    const pitch=(1-ease(s/.2))*(-.17+.27*fore)+heelUp;
    at[0]=g.front-g.step*u;at[1]=pitch;
  }
  function runLeg(o,s,u,g){
    const x=(.048-.022*g.sprint)*shape*(1-narrow*.4)+(child?.012:0),yaw=.06;
    if(u<g.stance){stance(u,g);plant(o,s,x,at[0]-ball,at[1],yaw);return}
    // Carry the foot through on a smooth path that leaves and meets the
    // ground at the speed of the ground.
    const t=(u-g.stance)/(1-g.stance),d=1e-4,list=child?kid:swing,w=g.sprint,span=1-g.stance;
    const read=(k,u)=>{
      stance(u,g);plant(o,s,x,at[0]-ball,at[1],yaw);
      const i=legAt+s*LEG;keys[k+1]=o[i+2];keys[k+2]=o[i+1];keys[k+3]=at[1];
    };
    read(0,g.stance-d);slope[1]=-keys[1];slope[2]=-keys[2];slope[3]=-keys[3];
    read(0,g.stance);keys[0]=0;
    for(let k=1;k<4;k++)slope[k]=(slope[k]+keys[k])/d*span;
    read(24,d);slope[25]=keys[25];slope[26]=keys[26];slope[27]=keys[27];
    read(24,0);keys[24]=1;
    for(let k=1;k<4;k++)slope[24+k]=(slope[24+k]-keys[24+k])/d*span;
    slope[26]=-.55*shape;
    const hy=hipHeight-.045*shape;
    for(let n=0;n<5;n++){
      const r=list[n],k=4+n*4,a=r[1]+(r[4]-r[1])*w,b=r[2]+(r[5]-r[2])*w,c=r[3]+(r[6]-r[3])*w;
      keys[k]=r[0];keys[k+1]=L1*sin(a)+L2*sin(a-b);keys[k+2]=hy-L1*cos(a)-L2*cos(a-b);keys[k+3]=b-a+c;
    }
    for(let k=4;k<24;k+=4)for(let c=1;c<4;c++){
      const h0=keys[k]-keys[k-4],h1=keys[k+4]-keys[k];
      slope[k+c]=((keys[k+c]-keys[k-4+c])/h0*h1+(keys[k+4+c]-keys[k+c])/h1*h0)/(h0+h1);
    }
    let k=0;while(k<20&&keys[k+4]<t)k+=4;
    const h=keys[k+4]-keys[k],f=(t-keys[k])/h,f2=f*f,f3=f2*f;
    for(let c=1;c<4;c++)spot[c-1]=(2*f3-3*f2+1)*keys[k+c]+(f3-2*f2+f)*h*slope[k+c]+
      (3*f2-2*f3)*keys[k+4+c]+(f3-f2)*h*slope[k+4+c];
    foot(o,s,x,spot[1],spot[0],spot[2],yaw);
    o[legAt+s*LEG+7]=-.8*(1-ease(t/.16))+.16*ease((t-.6)/.3);
  }
  function runPose(o,phase,g){
    const w=g.sprint,a=tau*phase,mid=tau*(phase-g.stance/2);
    const bob=(.036-.006*w)*spring*shape;
    o[0]=.014*shape*cos(mid);
    o[1]=hipHeight-(.052+.012*w)*shape-bob*cos(2*mid);
    o[2]=.012*cos(2*mid+.5);
    const twist=-(.1+.05*w)*cos(a+.15),list=.075*cos(mid-.25),lean=.1+.11*w+stoop*.5;
    const nod=.018*cos(2*mid-.4);
    euler(o,3,lean*.55+nod,twist,list);
    euler(o,7,lean*.1,-twist*.35,-list*.35);
    euler(o,11,lean*.25-nod,-twist*.95,-list*.55);
    euler(o,15,lean*.2,-twist*.95,-list*.4);
    euler(o,19,-lean*.3,twist*.55,list*.15);
    euler(o,23,-lean*.72-nod*.5-stoop*.1,twist*.66,list*.08);
    for(const s of [0,1]){
      // Each arm answers the opposite leg.
      const c=cos(a+(s?Math.PI:0)-tau*.3),e=cos(a+(s?Math.PI:0)-tau*.3-.35);
      const fore=(c>0?.42+.2*w:.6+.36*w)*c;
      arm(o,s,-.12+.05*w+fore*(1-narrow*.15),.17+.07*loose+.05*(1-c)*.5,
        1.34+.16*w+e*(.2+.2*w),.3+.12*ease(c*.5+.5)-.22*w,.1*c);
    }
    runLeg(o,0,phase,g);runLeg(o,1,(phase+.5)%1,g);
  }

  // ---------- standing, and carrying on standing when the clip is missing
  const idle=new Float64Array(size);
  function standPose(o){
    o[0]=0;o[1]=hipHeight-.012;o[2]=0;
    for(let j=0;j<6;j++)euler(o,3+j*4,0,0,0);
    arm(o,0,.05,.1,.12,.25);arm(o,1,.05,.1,.12,.25);
    plant(o,0,J[48]*.96,J[50],0,.02);plant(o,1,J[48]*.96,J[50],0,.02);
  }
  function walkFallback(o,phase){
    // Used for the offline figure, whose mesh has no packed clips.
    const g={sprint:0,stance:.62,step:1.25*shape,front:.43*shape};
    const a=tau*phase,mid=tau*(phase-.31);
    standPose(o);
    o[0]=.018*cos(mid);o[1]=hipHeight-.032*shape-.014*cos(2*mid);
    euler(o,3,.02,-.09*cos(a),.04*cos(mid));euler(o,11,.02,.1*cos(a),-.03*cos(mid));euler(o,15,0,.1*cos(a),0);euler(o,23,-.02,-.1*cos(a),0);
    for(const s of [0,1]){const c=cos(a+(s?Math.PI:0)-tau*.48);arm(o,s,.02+.36*c,.09,.28+.16*c,.25)}
    for(const s of [0,1]){
      const u=(phase+s*.5)%1,x=.07*shape;
      if(u<g.stance){
        const q=u/g.stance;
        plant(o,s,x,g.front-g.step*u-ball,-.27*(1-ease(q/.2))+.7*ease((q-.66)/.34*.9),.1);
      }else{
        const q=(u-g.stance)/(1-g.stance),e=ease(q),p=.58*(1-ease(q/.55))-.27*ease((q-.5)/.5);
        plant(o,s,x,g.front-ball-g.step*g.stance*(1-e),p,.1,.045*sin(Math.PI*q));
      }
    }
  }
  standPose(idle);

  // ---------- state carried from frame to frame
  let phase=.1,clock=0,moving=0,running=0,sprint=0,air=0,airTime=0,dip=0,dipV=0,lean=0,breath=0,settle=0;
  let speed=0,lastYaw=null,spin=0,lastX,lastZ,lead=0,leap=0,wasAir=false,steps=0,rise=0,jumpRun=0,acting=0;
  const shift=[new Float64Array(3),new Float64Array(3)],old=new Float64Array(8),step=[1,1],from=[new Float64Array(3),new Float64Array(3)];
  const hold=[0,0],ahead=[0,0];let known=false,stride=1,drop=0;
  const v3=new Float64Array(3),w3=new Float64Array(3);
  const face=new Float64Array(4);
  function resetFeet(){known=false;for(const s of [0,1]){shift[s].fill(0);step[s]=1}}
  function reset(){moving=running=sprint=air=dip=dipV=lean=spin=breath=settle=drop=0;lastYaw=null;resetFeet()}

  // Poses for the time in the air, from the push off to reaching for the
  // ground. v runs from 1 at take-off through 0 at the top to -1.
  function airPose(o,v,run){
    const up=ease(v),down=ease(-v*1.15),top=1-up-down;
    const k=Math.PI/180;
    o[0]=0;o[1]=hipHeight-.01;o[2]=0;
    const pitch=(.02*up+.17*top+.2*down)*(1-run)+(.16*up+.2*top+.14*down)*run;
    euler(o,3,pitch*.6,run*.16*(lead?-1:1),0);
    euler(o,7,pitch*.2,0,0);euler(o,11,pitch*.3,-run*.14*(lead?-1:1),0);euler(o,15,pitch*.2,-run*.12*(lead?-1:1),0);
    euler(o,19,-pitch*.2,run*.05*(lead?-1:1),0);euler(o,23,-pitch*.7-.12*up+.2*down*(1-run),run*.05*(lead?-1:1),0);
    for(const s of [0,1]){
      const first=s===lead,K=child?1.12:1;
      // standing jump: push straight, draw the knees up, reach down
      let thigh=up*(first?6:-4)+top*(first?46:34)*K+down*(first?24:17);
      let knee=up*(first?16:7)+top*(first?74:66)*K+down*(first?33:29),point=up*38+top*22+down*9;
      // running jump: one knee drives up while the other leg trails
      const t2=first?up*58+top*55+down*27:up*-23+top*-10+down*15;
      const n2=first?up*82+top*66+down*26:up*24+top*68+down*46;
      const p2=first?up*6+top*10+down*3:up*44+top*34+down*12;
      thigh=(thigh+(t2-thigh)*run)*k;knee=(knee+(n2-knee)*run)*k;point=(point+(p2-point)*run)*k;
      hipAt(o,s);
      dangle(o,s,v3[0],v3[1],v3[2],thigh,knee,point,(.085+.02*(1-run))*shape);
      // Both arms lift a standing jump. In a running one they keep the
      // opposite rhythm, then open out for balance on the way down.
      const a1=up*1.1+top*.62+down*.2,b1=up*.24+top*.42+down*.62,e1=up*.7+top*.85+down*.75;
      const a2=first?up*-.72+top*-.35+down*-.05:up*.92+top*.62+down*.3,b2=up*.26+top*.5+down*.58,e2=up*1.35+top*1.15+down*.85;
      arm(o,s,a1+(a2-a1)*run,b1+(b2-b1)*run+loose*.12,e1+(e2-e1)*run,.3,.05);
    }
  }
  function hipAt(o,s){
    const k=s?18:14;
    turn(v3,0,o,3,J[3]-J[0],J[4]-J[1],J[5]-J[2]);
    for(let i=0;i<3;i++)w3[i]=o[i]+v3[i];
    mul(q4,0,o,3,o,7);
    turn(v3,0,q4,0,J[k*3]-J[3],J[k*3+1]-J[4],J[k*3+2]-J[5]);
    for(let i=0;i<3;i++)v3[i]+=w3[i];
  }

  // Keep a shoe where it landed while it bears weight. Follow the same
  // point of the sole between frames, cancel whatever it slid and let the
  // correction go while the foot is in the air.
  function lockFeet(dt,x,z,yaw,scale,loosen){
    const c=cos(yaw),s=sin(yaw),first=!known;
    const turned=lastYaw==null?0:wrap(yaw-lastYaw);
    for(const k of [0,1]){
      const i=legAt+k*LEG,off=shift[k],low=[];
      turn(v3,0,S,i+3,0,-ankle,heel);turn(w3,0,S,i+3,0,-ankle,ball);
      const hy=S[i+1]+v3[1],by=S[i+1]+w3[1],e=clamp(.5+(hy-by)/.03);
      const px=S[i]+v3[0]+(w3[0]-v3[0])*e,pz=S[i+2]+v3[2]+(w3[2]-v3[2])*e,h=Math.min(hy,by);
      // world position of this point with the previous and current root
      const X=x+scale*(px*c+pz*s),Z=z+scale*(pz*c-px*s),n=k*4;
      let grip=(1-ease((h-.008)/.022))*(1-loosen);
      if(running>0){
        // A running foot skims low before it lands. Only the planned
        // contact holds it.
        const u=((phase+(clips?clips.sync:0)+1+k*.5)%1)/gait.stance;
        grip*=1-running+running*ease(u*9)*(1-ease((u-.93)*14));
      }
      if(step[k]<1)grip=0;
      if(!first){
        // The same spot on the shoe a moment ago.
        const E=old[n+2],ox=old[n],oz=old[n+1];
        const slideX=X-ox-(e-E)*scale*((w3[0]-v3[0])*c+(w3[2]-v3[2])*s);
        const slideZ=Z-oz-(e-E)*scale*((w3[2]-v3[2])*c-(w3[0]-v3[0])*s);
        off[0]-=slideX*grip;off[1]-=slideZ*grip;off[2]-=turned*grip;
        if(step[k]>=1){
          const d=Math.exp(-dt*(1-grip)*17);
          off[0]*=d;off[1]*=d;off[2]*=d;
        }
        const far=hypot(off[0],off[1]),most=.3*scale*shape;
        if(far>most){off[0]*=most/far;off[1]*=most/far}
        off[2]=clamp(off[2],-.75,.75);
      }
      // Learn how far this foot gets left behind in a stance and set it
      // down that much further ahead, half before and half after the hip.
      if(moving>.5&&running<.5&&grip>.5){
        const behind=(off[0]*s+off[1]*c)/scale;
        ahead[k]=clamp(ahead[k]+(-behind*.55-ahead[k])*near(2.5,dt),-.09*shape,.09*shape);
      }else if(moving<.1)ahead[k]*=1-near(3,dt);
      old[n]=X;old[n+1]=Z;old[n+2]=e;hold[k]=grip;
    }
    known=true;
    // Standing: shuffle a foot home when it was left behind, one at a time.
    const still=moving<.12&&loosen<.05;
    for(const k of [0,1])if(step[k]<1){
      step[k]=Math.min(1,step[k]+dt/(still?.3:.12));
      const f=1-ease(step[k]);
      for(let j=0;j<3;j++)shift[k][j]=from[k][j]*f;
    }
    if(still&&step[0]>=1&&step[1]>=1){
      const need=k=>hypot(shift[k][0],shift[k][1])/(.07*scale)+Math.abs(shift[k][2])/.32;
      const k=need(0)>=need(1)?0:1;
      if(need(k)>1||settle>.9&&need(k)>.25){step[k]=0;from[k].set(shift[k])}
    }
    for(const k of [0,1]){
      const i=legAt+k*LEG,off=shift[k],X=off[0]/scale,Z=off[1]/scale;
      if(step[k]<1&&still)S[i+1]+=.055*shape*sin(Math.PI*step[k])*clamp(hypot(from[k][0],from[k][1])*9+Math.abs(from[k][2])*1.6,.25,1);
      S[i]+=X*c-Z*s;S[i+2]+=X*s+Z*c;
      euler(face,0,0,off[2],0);mul(S,i+3,face,0,S,i+3);
      turn(v3,0,face,0,S[i+8],S[i+9],S[i+10]);
      S[i+8]=v3[0];S[i+9]=v3[1];S[i+10]=v3[2];
    }
  }

  function solve(hands){
    // Spine, head and arms.
    for(let j=0;j<upper;j++){
      const p=parents[j];
      if(p<0){for(let k=0;k<4;k++)W[k]=S[3+k];O[0]=S[0];O[1]=S[1];O[2]=S[2]}
      else{
        mul(W,j*4,W,p*4,S,3+j*4);
        turn(O,j*3,W,p*4,J[j*3]-J[p*3],J[j*3+1]-J[p*3+1],J[j*3+2]-J[p*3+2]);
        for(let k=0;k<3;k++)O[j*3+k]+=O[p*3+k];
      }
      rigid(j,W,j*4,O[j*3],O[j*3+1],O[j*3+2]);
    }
    if(hands)for(const s of [0,1])if(hands[s*4+3]>.001)grasp(s,hands,s*4);
    for(const s of [0,1]){
      const a=14+s*4,i=legAt+s*LEG;
      turn(O,a*3,W,4,J[a*3]-J[3],J[a*3+1]-J[4],J[a*3+2]-J[5]);
      for(let k=0;k<3;k++)O[a*3+k]+=O[3+k];
      const hx=O[a*3],hy=O[a*3+1],hz=O[a*3+2];
      let dx=S[i]-hx,dy=S[i+1]-hy,dz=S[i+2]-hz,d=hypot(dx,dy,dz);
      // Out of reach the foot comes off its mark, the leg never stretches.
      const far=clamp(d,.36*reach,reach);
      if(far!==d){dx*=far/d;dy*=far/d;dz*=far/d;d=far}
      const ax=hx+dx,ay=hy+dy,az=hz+dz,nx=dx/d,ny=dy/d,nz=dz/d;
      let px=S[i+8],py=S[i+9],pz=S[i+10],dot=px*nx+py*ny+pz*nz;
      px-=dot*nx;py-=dot*ny;pz-=dot*nz;
      const n=1/(hypot(px,py,pz)||1);px*=n;py*=n;pz*=n;
      const along=(d*d+L1*L1-L2*L2)/(2*d),side=sqrt(Math.max(0,L1*L1-along*along));
      const kx=hx+nx*along+px*side,ky=hy+ny*along+py*side,kz=hz+nz*along+pz*side;
      aim(a,axes[s*2],hx,hy,hz,kx-hx,ky-hy,kz-hz,px,py,pz);
      aim(a+1,axes[s*2+1],kx,ky,kz,ax-kx,ay-ky,az-kz,px,py,pz);
      rigid(a+2,S,i+3,ax,ay,az);
      const b=a+3;
      turn(v3,0,S,i+3,J[b*3]-J[b*3-3],J[b*3+1]-J[b*3-2],J[b*3+2]-J[b*3-1]);
      euler(q4,0,S[i+7],0,0);mul(q4,0,S,i+3,q4,0);
      rigid(b,q4,0,ax+v3[0],ay+v3[1],az+v3[2]);
      O[a*3+3]=kx;O[a*3+4]=ky;O[a*3+5]=kz;O[a*3+6]=ax;O[a*3+7]=ay;O[a*3+8]=az;
    }
  }
  // Bring a wrist to a handle or the wheel with the elbow low.
  function grasp(s,goal,i){
    const a=s?11:7,w=ease(goal[i+3]),k=s?-1:1;
    const sx=O[a*3],sy=O[a*3+1],sz=O[a*3+2];
    let dx=O[a*3+6]+(goal[i]-O[a*3+6])*w-sx,dy=O[a*3+7]+(goal[i+1]-O[a*3+7])*w-sy,dz=O[a*3+8]+(goal[i+2]-O[a*3+8])*w-sz;
    let d=hypot(dx,dy,dz);const far=clamp(d,.3*(arm1+arm2),.985*(arm1+arm2));
    dx*=far/d;dy*=far/d;dz*=far/d;d=far;
    const nx=dx/d,ny=dy/d,nz=dz/d;
    // Blend the elbow from where it hangs towards down and out.
    let px=(O[a*3+3]-sx)*(1-w)+w*k*.16,py=(O[a*3+4]-sy)*(1-w)-w*.3,pz=(O[a*3+5]-sz)*(1-w)-w*.06;
    const dot=px*nx+py*ny+pz*nz;px-=dot*nx;py-=dot*ny;pz-=dot*nz;
    const n=1/(hypot(px,py,pz)||1);px*=n;py*=n;pz*=n;
    const along=(d*d+arm1*arm1-arm2*arm2)/(2*d),side=sqrt(Math.max(0,arm1*arm1-along*along));
    const ex=sx+nx*along+px*side,ey=sy+ny*along+py*side,ez=sz+nz*along+pz*side;
    // Swing the existing upper arm and forearm onto the new bones, which
    // keeps the twist of the sleeve.
    swingTo(a,O[a*3+3]-sx,O[a*3+4]-sy,O[a*3+5]-sz,ex-sx,ey-sy,ez-sz,sx,sy,sz);
    swingTo(a+1,O[a*3+6]-O[a*3+3],O[a*3+7]-O[a*3+4],O[a*3+8]-O[a*3+5],sx+dx-ex,sy+dy-ey,sz+dz-ez,ex,ey,ez);
    for(let c=0;c<4;c++)W[(a+2)*4+c]=W[(a+1)*4+c];
    rigid(a+2,W,(a+2)*4,sx+dx,sy+dy,sz+dz);
    O[a*3+3]=ex;O[a*3+4]=ey;O[a*3+5]=ez;O[a*3+6]=sx+dx;O[a*3+7]=sy+dy;O[a*3+8]=sz+dz;
  }
  function swingTo(j,ax,ay,az,bx,by,bz,ox,oy,oz){
    const n=hypot(ax,ay,az)*hypot(bx,by,bz);
    let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,w=n+ax*bx+ay*by+az*bz;
    const m=hypot(x,y,z,w);
    if(m>1e-9){q4[0]=x/m;q4[1]=y/m;q4[2]=z/m;q4[3]=w/m;mul(W,j*4,q4,0,W,j*4)}
    rigid(j,W,j*4,ox,oy,oz);
  }

  // distance is the ground covered this frame in world metres.
  // m is the mover's own state and may be missing. act is a boarding pose.
  function update(dt,{x=0,z=0,yaw=0,distance=0,scale=1,motion:m,act,slopeX=0,slopeZ=0,gaze=0}){
    clock+=dt;
    const now=dt>0?Math.abs(distance)/dt:0,flying=!!m?.air;
    speed+=(now-speed)*near(now<speed?20:26,dt);
    if(now<.02&&speed<.06)speed=0;
    // Walking takes over from standing early and hands over to a run
    // between a brisk walk and a jog.
    moving+=(ease(speed/.55)-moving)*near(speed?16:11,dt);
    running+=(ease((speed-2.15)/1.05)-running)*near(10,dt);
    if(moving<.001)moving=0;
    if(running<.001)running=0;else if(running>.999)running=1;
    sprint+=(clamp((speed-3.9)/3.2)-sprint)*near(7,dt);
    settle=speed?0:settle+dt;
    const g=pace(speed,scale);g.sprint=sprint;
    stride=g.walk+(g.jog-g.walk)*running;
    stride=Math.max(.22,stride);
    if(!flying){
      const before=phase;
      phase=(phase+Math.abs(distance)/stride)%1;
      if((before<.5)!==(phase<.5))steps++;
    }
    // The body banks into a turn and the head gets there first.
    const turned=lastYaw==null||!dt?0:wrap(yaw-lastYaw)/dt;
    spin+=(clamp(turned,-4,4)-spin)*near(9,dt);
    const bank=m?.lean!=null?-m.lean:clamp(-spin*.03,-.16,.16)*clamp(speed/7.1);
    lean+=(bank-lean)*near(12,dt);

    // ---- base pose
    if(moving<1||!clips){
      if(clips){
        const c=clips.idle,f=clock/clips.seconds%1*c.frames,i=Math.floor(f);
        sampleClip(S,c,i,i+1,f-i);
      }else S.set(idle);
      stand(1-moving);
    }
    if(moving>0&&running<1){
      const o=moving<1?B:S;
      if(clips){
        const [a,b,t,sole]=walkFrame(clips.gait,phase,0);
        sampleClip(o,clips.walk,a,b,t);
        o[1]-=sole;
        // Lengthen or shorten the recorded stride at the feet and share a
        // little of the change with the arms.
        const k=g.walk/scale/clips.gait.stride;
        for(const s of [0,1]){
          const i=legAt+s*LEG;
          o[i+1]-=sole;o[i+2]=(o[i+2]-clips.mean)*k+clips.mean+ahead[s];
        }
        // Reaching further costs height and tips the trunk forward.
        o[1]-=Math.max(0,k-1)*.06*shape;
        const f=(o[legAt+LEG+2]-o[legAt+2])/(.6*shape)*(.1+.45*clamp(k-.9,0,.5))*(1-narrow*.3);
        euler(q4,0,-f,0,0);mul(o,31,q4,0,o,31);euler(q4,0,f,0,0);mul(o,47,q4,0,o,47);
        if(stoop){euler(q4,0,stoop*.35,0,0);mul(o,11,o,11,q4,0);euler(q4,0,stoop*.5,0,0);mul(o,15,o,15,q4,0);euler(q4,0,-stoop*.7,0,0);mul(o,23,o,23,q4,0)}
      }else walkFallback(o,phase);
      if(moving<1)blend(S,B,moving);
    }
    if(running>0){
      runPose(B,(phase+(clips?clips.sync:0)+1)%1,g);
      blend(S,B,running);
    }

    // ---- breath, in the chest and shoulders
    const spent=m?.wind!=null?1-m.wind:0;
    breath+=dt*(1.5+spent*3.4+running*2.4);
    const chest=(.008+.028*spent*(1-running*.7))*sin(breath);
    tilt(1,chest*.5,0,0);tilt(3,-chest,0,0);
    if(spent>.35&&running<1){const s=(spent-.35)*.42*(1-running);tilt(2,s,0,0);tilt(5,-s*.8,0,0)}
    // ---- into the turn
    const look=clamp(clamp(spin*.13,-.42,.42)*(1-.4*running)+gaze,-1.1,1.1);
    tilt(3,0,look*.25,0);tilt(5,0,look*.6,0);

    // ---- off the ground
    if(flying&&!wasAir){
      airTime=0;leap=Math.max(m.vy,0);jumpRun=ease((speed-1.3)/2.4);
      // The leg that is already swinging forward leads.
      lead=phase>.5?0:1;
    }
    // Come down on the leg that was reaching forward.
    if(!flying&&wasAir)phase=lead?.52:.02;
    if(flying)airTime+=dt;
    wasAir=flying;
    const fly=flying?ease(airTime/(leap>2?.1:.2)):0;
    air+=(fly-air)*near(flying?34:30,dt);
    if(air<.002)air=0;
    if(air>0){
      if(flying)rise+=(clamp(m.vy/5.35,-1,1)-rise)*near(leap>2?40:22,dt);
      airPose(B,rise,jumpRun);
      blend(S,B,air);
    }else rise=leap>2?1:0;

    // ---- landing: knees and hips take it up, then push back
    const hit=m?.landed||0;
    dipV+=((hit-dip)*(hit>dip?900:190)-dipV*(hit>dip?52:25))*dt;
    dip=clamp(dip+dipV*dt,-.06,1.1);
    if(Math.abs(dip)+Math.abs(dipV)<1e-4)dip=dipV=0;
    if(dip){
      const k=dip*(1-.45*running)*(1-air);
      S[1]-=.36*shape*k;S[2]-=.05*k;
      tilt(0,.42*k,0,0);tilt(2,.3*k,0,0);tilt(5,-.45*k,0,0);
      const b=B;b.set(S);
      arm(b,0,-.35,.5+.2*loose,.75,.2);arm(b,1,-.3,.52+.2*loose,.7,.2);
      for(let j=6;j<14;j++)blendQ(S,3+j*4,b,3+j*4,clamp(k*.9)*(1-running*.6));
    }

    // ---- boarding, in the same frame as the walker
    acting=act?ease(act.weight):0;
    if(acting>0){actPose(B,act);blend(S,B,acting)}

    if(slopeX||slopeZ)slope2(slopeX*(1-air)*(1-acting),slopeZ*(1-air)*(1-acting));
    lockFeet(dt,x,z,yaw,scale,Math.max(air,acting));
    if(!act)lowerHips(dt);
    lastYaw=yaw;lastX=x;lastZ=z;
    solve(acting>0?act.hands:null);
    if(Math.abs(lean)>1e-4)bankAll(lean*(1-acting));
    return pose;
  }
  function tilt(j,a,b,c){if(a||b||c){euler(q4,0,a,b,c);mul(S,3+j*4,S,3+j*4,q4,0)}}

  // Weight goes from one leg to the other every few seconds. The hips
  // move over the standing leg, the free knee softens, the shoulders
  // and the head stay level. Feet are already planted.
  function stand(w){
    const t=clock*(child?1.5:1),u=Math.tanh(2.4*sin(t*.41+.9*sin(t*.173))),k=w;
    const glance=ease(sin(t*.37+1.3)*3-1.7)*.34-ease(sin(t*.29+4)*3-1.9)*.3;
    S[0]+=.043*shape*u*k;S[1]-=.011*Math.abs(u)*k;
    tilt(0,0,.06*u*k,-.075*u*k);tilt(2,stoop*.35*k,-.04*u*k,.065*u*k);tilt(3,stoop*.5*k,0,.02*u*k);
    tilt(4,0,glance*.3*k,0);tilt(5,-stoop*.7*k+.02*sin(t*.7)*k,glance*k,-.02*u*k);
    if(child){tilt(0,0,.06*sin(t*.9)*k,0);tilt(3,0,-.05*sin(t*.9-.4)*k,0)}
  }
  function slope2(sx,sz){
    for(const s of [0,1]){
      const i=legAt+s*LEG,grounded=1-ease((S[i+1]-ankle*1.3)/.15);
      S[i+1]+=S[i]*sx+S[i+2]*sz;
      euler(q4,0,-Math.atan(sz)*grounded,0,Math.atan(sx)*grounded);mul(S,i+3,q4,0,S,i+3);
    }
  }
  // A planted foot must stay within reach of its hip.
  function lowerHips(dt){
    let need=0;
    for(const s of [0,1]){
      hipAt(S,s);
      const i=legAt+s*LEG,dx=S[i]-v3[0],dz=S[i+2]-v3[2],r=.994*reach;
      const top=S[i+1]+sqrt(Math.max(.2,r*r-dx*dx-dz*dz));
      need=Math.max(need,(v3[1]-top)*hold[s]);
    }
    drop+=(need-drop)*near(need>drop?38:14,dt);
    S[1]-=drop;
  }
  function bankAll(a){
    const c=cos(a),s=sin(a);
    for(let j=0;j<boneCount;j++)for(let k=0;k<4;k++){
      const i=j*16+k*4,x=pose[i],y=pose[i+1];
      pose[i]=x*c-y*s;pose[i+1]=x*s+y*c;
    }
  }
  // Hips, trunk, head, ankles and hands given directly, see boarding.js.
  // body: hip x,y,z, pitch, yaw, roll, curl, head pitch, head yaw.
  // Everything is in body metres and in the walker's own frame.
  function actPose(o,{body:b,feet:f}){
    o[0]=b[0];o[1]=b[1];o[2]=b[2];
    euler(o,3,b[3],b[4],b[5]);euler(o,7,b[6]*.25,0,0);euler(o,11,b[6]*.35,0,0);euler(o,15,b[6]*.4,0,0);
    euler(o,19,b[7]*.3,b[8]*.35,0);euler(o,23,b[7]*.7,b[8]*.65,-b[5]*.6);
    arm(o,0,.25,.16,.5,.25);arm(o,1,.25,.16,.5,.25);
    for(const s of [0,1]){
      const i=legAt+s*LEG,k=s*5;
      o[i]=f[k];o[i+1]=f[k+1];o[i+2]=f[k+2];
      euler(o,i+3,f[k+3],f[k+4],0);o[i+7]=0;
      const open=(s?-1:1)*.18,y=b[4];
      o[i+8]=sin(y+open);o[i+9]=.25;o[i+10]=cos(y+open);
    }
  }

  function load({pose:source,walk,idle:rest,seconds,step:length}){
    const profile=walkProfile(length,walk[1]);
    if(!profile)throw Error('Unknown walking cycle');
    const w=readClip(source,walk[0],walk[1],J),i=readClip(source,rest[0],rest[1],J);
    let mean=0;
    for(let f=0;f<w.frames;f++)mean+=(w.out[f*size+legAt+2]+w.out[f*size+legAt+LEG+2])/(2*w.frames);
    clips={walk:w,idle:i,gait:profile,seconds,mean,sync:0};
    // Line up the middle of the left foot's contact in both gaits.
    let best=0,low=Infinity;
    for(let n=0;n<96;n++){
      const [a,b,t]=walkFrame(profile,n/96,0);
      sampleClip(B,w,a,b,t);
      const d=Math.abs(B[legAt+2]-clips.mean)+(B[legAt+1]>ankle*1.35+.05?1:0);
      if(d<low){low=d;best=n/96}
    }
    clips.sync=.14-best;
  }
  return {pose,update,load,reset,J,
    joint:(j,o)=>{o[0]=O[j*3];o[1]=O[j*3+1];o[2]=O[j*3+2];return o},
    get stride(){return stride},get steps(){return steps},get phase(){return phase},
    get moving(){return moving},get running(){return running},get grip(){return hold},get shifts(){return shift},
    get air(){return air},get shape(){return shape}};
}
