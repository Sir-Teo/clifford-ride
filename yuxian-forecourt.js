// The trees stand in separate white boxes on the track side of the doors.
// The estimated tree and platform positions follow the Xuetx field view.
export const courtTrees=[[1078.8,240.53,4.69],[1060,240.7,4.41],[1051.56,240.82,4.06],[1044.76,240.91,4.54]];
const tau=Math.PI*2;
const uv=[[0,0],[1,0],[1,1],[0,1]];
function planter({box,solid,buf,cyl,lin},x,z,h,y,seed){
  box('plain',x,y-.092,z,2.13,.575,1.8,'#c6c9c4');
  box('white',x,y+.467,z,2.22,.11,1.91,'#e4e3da');
  box('plain',x,y+.574,z,1.93,.011,1.59,'#564d3a');
  solid(x,z,2.19,1.87);
  cyl('plain',x,y+.52,z,.119,h-.69,'#695b4e',8,.069);
  const core=buf('hedge',x,z),sprays=buf('dquFoliage',x,z);
  const center=y+h,s=h*.36;
  for(let k=0;k<5;k++){
    const a=seed+k*2.4,c=Math.cos(a),r=Math.sin(a);
    const X=x+c*(k?s*.55:0),Z=z+r*(k?s*.55:0),Y=center+(k?.37*Math.sin(7*a):.85);
    const ring=(j,t)=>{
      const b=j*tau/9,rad=(1+.155*Math.sin(3*b+seed))*s*(k?.61:.71)*Math.cos(t);
      return [X+rad*Math.cos(b),Y+s*.63*Math.sin(t),Z+rad*Math.sin(b)];
    };
    for(let j=0;j<9;j++){
      const b=(j+.5)*tau/9;
      for(let i=0;i<4;i++){
        const t=i*Math.PI/4-Math.PI/2+.004,T=t+.782;
        const m=(t+T)/2;
        core.quad(ring(j,t),ring(j,T),ring(j+1,T),ring(j+1,t),
          [Math.cos(b)*Math.cos(m),Math.sin(m),Math.sin(b)*Math.cos(m)],uv,
          lin(k%2?'#a9c685':'#b4c795'),undefined,[.56+.098*i,.7+.09*i,.7+.09*i,.56+.098*i]);
      }
    }
    for(let j=0;j<26;j++){
      const b=a+j*2.4,B=Math.cos(b),R=Math.sin(b);
      const t=.72*Math.sin(j*5.7),D=s*(.71+.16*Math.cos(4*b)),tile=j%4;
      const P=(w,v)=>[X+B*D*(1-.26*v)-R*w,Y+t+s*(v-.55)*.52,Z+R*D*(1-.26*v)+B*w];
      sprays.quad(P(-.39,0),P(.39,0),P(.39,1),P(-.39,1),[B*.96,.28,R*.96],
        uv.map(([p,q])=>[(tile%4+.016+.968*p)/4,.009+.483*q]),[.61,.81,.51]);
    }
  }
}

export function yuxianForecourt(env,y){
  const {box,cyl,solid,patch,buf,lin}=env;
  patch(996,225,1080,243.02,10,(g,w,h)=>{
    g.fillStyle='#9b493d';g.fillRect(0,0,w,h);
    g.fillStyle='#bea994';g.fillRect(26,4,w-26,h-4);
    g.fillStyle='#c4b9a6';g.fillRect(29,5,w-29,h-5);
    for(let j=6;j<h;j+=1.2)for(let i=29;i<w;i+=2.4){
      g.fillStyle=(i*j%4)<2?'#dbd0be':'#ccc2ad';
      g.fillRect(i,j,2.366,1.155);
    }
    for(const [x,z] of courtTrees){
      g.fillStyle='#38342312';
      for(let i=0;i<7;i++){
        g.beginPath();g.arc(x-996,z-225,1+i*.26,0,tau);g.fill();
      }
    }
    // A narrow shade at the base of the long plinth.
    for(let i=0;i<7;i++){
      g.fillStyle='#443a3112';
      g.fillRect(29,h-1.5+i*.18,w-29,1.5);
    }
  },.075);
  for(const [i,p] of courtTrees.entries())planter(env,...p,y,29+i);

  // Low red treads, open balusters, a central pole and a folded flag.
  const x=1030.33,z=239.97;
  const part=(u,h,v,w,H,d,C,m='plain')=>box(m,x+u,y+h,z+v,w,H,d,C);
  part(0,-.06,0,6.1,.58,2.83,'#e0dfd7');
  for(let i=0;i<3;i++)part(0,i*.169,-1.9+i*.27,5.91,.181,.79,'#994e3e');
  for(const u of [-3.02,3.02]){
    part(u,.43,-.36,.183,.72,3.53,'#e7e4d8');
    for(const v of [-1.97,1.19])part(u,.57,v,.288,.84,.307,'#fbf9ec');
  }
  part(0,1.175,1.25,6.08,.115,.18,'#f7f7f1');
  part(0,.52,1.25,6,.24,.186,'#dfddd2');
  for(let i=-9;i<=9;i++)part(i*.3,.726,1.26,.116,.51,.13,'#efefe9');
  solid(x,z-.42,6.28,3.88);
  cyl('metal',x,y+.5,z,.099,10.96,'#abbaab',10,.062);
  cyl('white',x,y+.5,z,.204,.91,'#d7d4c8',9,.115);
  const flag=buf('white',x,z);
  const edge=(t,h)=>[x-.87*t,y+11.38-1.29*t+h*(1.46-.31*t),z+.099*Math.sin(t*9)+.22*t];
  for(let i=0;i<6;i++){
    const t=i/6,T=t+1/6;
    flag.quad(edge(t,-1),edge(t,0),edge(T,0),edge(T,-1),[0,0,-1],uv,
      lin(i%3?'#ae1b19':'#99161c'));
  }
}
