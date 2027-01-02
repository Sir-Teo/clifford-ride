// "Clifford Lake Directory". The school's 2024 banner film (0:07) passes the
// board close enough to read its English title: two rough logs, crossed bars
// running past them, a black inner frame, and a white picket fence behind.
// The same timber plan stands by the north entrance in the 2017 street view.
const tau=Math.PI*2,bark=['#5a4d3f','#4a3f34','#665848','#42382e'];
export const directoryAt=[410.46,380.18];

// An irregular log between two points, ridged along its length.
function log({buf,lin},a,b,r,seed){
  const mesh=buf('plain',a[0],a[2]),n=11,m=5,first=mesh.nv;
  const d=b.map((v,i)=>v-a[i]),L=Math.hypot(...d),t=d.map(v=>v/L);
  const s=Math.abs(t[1])>.5?[1,0,0]:[0,1,0];
  const u=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]];
  const v=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]];
  for(let j=0;j<=m;j++)for(let i=0;i<n;i++){
    const k=i*tau/n,c=Math.cos(k),e=Math.sin(k),ridge=i%2?1.07:.9;
    const R=r*ridge*(1+.06*Math.sin(j*2.1+i*1.7+seed));
    const q=a.map((w,h)=>w+d[h]*j/m+R*(u[h]*c+v[h]*e));
    const f=(i%2?1.16:.72)*(.94+.1*Math.sin(j*1.9+i+seed));
    mesh.v(...q,...[0,1,2].map(h=>u[h]*c+v[h]*e),i*.17,j*L/m*1.4,...lin(bark[(i+j*3+seed)%4]).map(w=>w*f));
  }
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const p=first+j*n+i,q=first+j*n+(i+1)%n;
    mesh.tri(p,q,q+n,p,q+n,p+n);
  }
  // Pale sawn ends.
  for(const [j,w] of [[0,-1],[m,1]]){
    const e=mesh.nv;
    for(let i=0;i<n;i++)mesh.v(...mesh.P.subarray((first+j*n+i)*3,(first+j*n+i)*3+3),...t.map(k=>k*w),0,0,...lin('#9a8465'));
    for(let i=1;i<n-1;i++)mesh.tri(e,e+i,e+i+1);
  }
}

const shore=[[14,3],[78,5],[93,14],[95,38],[88,54],[97,70],[99,84],[88,95],[30,97],[9,94],[4,76],[7,40],[3,20]];
const isle=[[36,27],[62,20],[72,31],[62,45],[72,52],[66,66],[44,80],[27,76],[24,58],[30,44]];
// The film resolves the title, the red numbered discs and the map colours.
// The names beside the discs are not legible, so they stay as short strokes.
function plan(g,w,h){
  const s=w/120;
  g.save();g.scale(s,h/106);
  g.fillStyle='#e9ece9';g.fillRect(0,0,120,106);
  g.fillStyle='#26323a';g.textAlign='center';g.textBaseline='middle';
  g.font='600 7px "Noto Sans SC","PingFang SC",sans-serif';
  g.fillText('祈福湖导览图',27,10);
  g.font='600 6.3px Arial,sans-serif';g.fillText('Clifford Lake Directory',79,10.4);
  g.fillStyle='#9fb0ae';g.fillRect(6,16,108,.7);
  const loop=(p,c)=>{
    g.beginPath();
    p.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](12+x*.5,22+y*.75));
    g.closePath();g.fillStyle=c;g.fill();
  };
  g.fillStyle='#5d9a58';g.fillRect(8,19,58,81);
  g.strokeStyle='#d8d2b2';g.lineWidth=1.3;g.strokeRect(10,21,54,77);
  for(let i=0;i<70;i++){
    g.fillStyle=i%3?'#478447':'#7bb169';
    g.beginPath();g.arc(9+(i*37%56),20+(i*53%79),.9+(i%3)*.35,0,tau);g.fill();
  }
  loop(shore,'#3f9ecb');loop(isle,'#5f9f55');
  const dot=(x,y,r)=>{g.fillStyle='#c5342f';g.beginPath();g.arc(x,y,r,0,tau);g.fill()};
  for(const [x,y] of [[18,24],[36,22],[52,22],[61,35],[60,52],[62,70],[56,88],[44,96],[30,95],[18,94],[11,80],[11,60],[12,42],[34,45]])dot(x,y,1.35);
  for(let i=0;i<19;i++){
    const y=22+i*4.15;
    if(i<15)dot(74,y,1.35);
    else{g.fillStyle='#3e4a52';g.fillRect(72.7,y-1.2,2.6,2.4)}
    g.fillStyle='#2e3a41';g.fillRect(78.5,y-1.5,7+(i*5%9),1.25);
    g.fillStyle='#7f8a8d';g.fillRect(78.5,y+.45,12+(i*7%17),.75);
  }
  g.restore();
}

export function lakeDirectory(site){
  const {ground,box,walls,sign,compact}=site,[x,z]=directoryAt,y=ground(x,z);
  for(const s of [-1,1])log(site,[x+s*.79,y-.16,z],[x+s*.8,y+2.52+.05*s,z+.01],.108,s+4);
  log(site,[x-1.05,y+2.31,z-.02],[x+1.06,y+2.29,z-.02],.078,2);
  log(site,[x-1.03,y+.87,z-.02],[x+1.02,y+.89,z-.02],.074,7);
  box('plain',x,y+.96,z,1.4,1.26,.07,'#17191b');
  // The print faces the road and the entrance walk.
  sign?.('',x,y+1.59,z-.039,Math.PI,1.3,1.15,{draw:plan,glow:.04,day:.03,pixelsPerMetre:compact?118:260});
  walls.push([x-.92,z,x+.92,z]);
  picketFence(site);
}

// The fence passes behind the board with the planting beyond it. Its two ends
// stop clear of the entrance walk. Length and height are estimates.
export const picketRuns=[[[402.9,381.72],[411.1,381.72]],[[416.35,379.3],[422.4,379.3]]];
function picketFence({ground,box,beam,V,walls}){
  const white='#e4e4da';
  for(const [a,b] of picketRuns){
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(L/.155);
    const at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
    walls.push([...a,...b]);
    for(let i=0;i<=n;i++){
      const [x,z]=at(i/n),post=i%10===0||i===n,y=ground(x,z);
      box('white',x,y-.07,z-.014,post?.085:.062,(post?.93:.83)+.012*Math.sin(i*2.9),post?.085:.019,
        ['#e4e4da','#d6d7cc','#ebebe3'][i*7%3],0,0,.013*Math.sin(i*4.1));
    }
    const m=Math.ceil(L/1.55);
    for(let i=0;i<m;i++)for(const h of [.24,.61]){
      const [x,z]=at(i/m),[X,Z]=at((i+1)/m);
      beam('white',V(x,ground(x,z)+h,z+.012),V(X,ground(X,Z)+h,Z+.012),.028,.07,white);
    }
  }
}
