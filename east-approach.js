// Upper 倚湖街. Coordinates follow the two newer Esri flights.
// Keep the narrow woodland access and the flat teaching terrace separate.
const axis=x=>639+(x-687.4)*1.3/93.5;
const heading=Math.atan2(93.5,1.3);
export const upperCars=[739.97,745.82,751.81,757.89].map((x,i)=>({
  x,z:axis(x)-4.225,k:4,s:heading+(i%3?Math.PI:0),parkModel:i===1?1:0,
  c:[[.73,.716,.683],[.8,.78,.74],[.349,.319,.28],[.053,.047,.04]][i]
}));

// Stationary space against the uphill bank. These bounds leave the
// downhill kerb and its street blade clear and meet the old 9 m apron.
const plots=[
  [735.6,633.86,770,x=>axis(x)-2.69],
  [770,633.24,780.9,x=>axis(x)-2.69],
  [775,x=>axis(x)+2.67,780.9,643.4],
  [780.9,633.24,792.4,643.4],
  [775,643.4,778,650],[787,643.4,792.4,650]
];
const at=(x,a)=>typeof a==='number'?a:a(x);
export function upperApron(x,z){
  return x>=735&&x<=793&&z>=633&&z<=650&&
    plots.some(([a,b,c,d])=>x>=a&&x<=c&&z>=at(x,b)&&z<=at(x,d));
}
export const upperCut=(x,z,i)=>i===624&&(x>774.55||x>735.2&&z<axis(x));
export function upperClear({x,z,k}){
  if(k>2||x<689||x>862||z<603||z>651)return false;
  if(x>735&&x<795&&z>632.4&&z<638.12)return true;
  if(x>774&&x<794.35&&z>=638&&z<=651)return true;
  if(x>748&&x<860&&z<650&&z>Math.max(614,627-(x-748)*.42)&&
    z<Math.min(649,631+Math.max(0,x-791)*.61))return true;
  return x<774&&z>axis(x)+2.79&&z<axis(x)+4.82;
}

// Plan of the regular grid on the slopes. Each pair runs from the
// foot of the bank to the timber line. The upper edge stays inside
// the estate even where the tree cover obscures the end of the grid.
const rails=[
  [[762.8,623.92],[765.42,618.11]],[[780.66,624.45],[783.22,611.18]],
  [[792.06,624.77],[798.45,605.38]],[[820.75,644.13],[829.31,614.77]],
  [[857.8,644.45],[858.39,614.82]]
];
const mix=([x,z],[X,Z],t)=>[x+(X-x)*t,z+(Z-z)*t];

function meshBank({buf,ground}){
  // Slightly proud ribs follow the DEM. Cross members are interrupted
  // at the crest of the more oblique middle panel.
  const batch=buf('plain',798,626);
  const strip=(a,b,col,w)=>{
    const l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=(b[1]-a[1])/l,v=(a[0]-b[0])/l;
    const row=([x,z],side)=>{
      const X=x+side*u*w,Z=z+side*v*w;
      return [X,ground(X,Z)+(side?.047:.122),Z];
    };
    let p=[row(a,-1),row(a,0),row(a,1)];
    const n=Math.ceil(l/1.26);
    for(let i=1;i<=n;i++){
      const q=mix(a,b,i/n),r=[row(q,-1),row(q,0),row(q,1)];
      for(let k=0;k<2;k++){
        const d=k?-.37:.37;
        batch.quad(p[k],r[k],r[k+1],p[k+1],[-u*d,.93,-v*d],
          [[0,0],[1,0],[1,1],[0,1]],col);
      }
      p=r;
    }
  };
  const beige=[.427,.362,.253],pale=[.598,.552,.46];
  for(let i=1;i<rails.length;i++){
    const [a,b]=rails[i-1],[c,d]=rails[i],n=Math.round(Math.hypot(c[0]-a[0],c[1]-a[1])/3);
    const point=(u,v)=>mix(mix(a,c,u),mix(b,d,u),v);
    const rows=[0,3,4,7,8][i];
    for(let j=0;j<=rows;j++)strip(point(0,j/rows),point(1,j/rows),j?beige:pale,j?.105:.343);
    for(let j=1;j<=n;j++)strip(point(j/n,0),point(j/n,1),beige,.128);
  }
}

function guard({ground,walls,box,buf}){
  // The surface falls away by more than a storey directly behind
  // the downhill verge. Hold the shoulder at road level. The size
  // and design of the coping and rail are illustrative.
  const batch=buf('plain',735,644),up=[0,1,0];
  const UV=[[0,0],[1,0],[1,1],[0,1]],rail=[.064,.078,.061];
  const post=(x,h,d)=>[x,ground(x,axis(x)+3.234)+h,axis(x)+d];
  let last;
  for(let i=0;i<=44;i++){
    const x=690.12+1.84*i,z=axis(x)+3.387,y=ground(x,z);
    box('metal',x,y+.185,z,.073,1.016,.079,'#58665b');
    if(last){
      const v=(h,d)=>post(last,h,d),p=(h,d)=>post(x,h,d);
      const slab=(h,H,d,D,col)=>{
        batch.quad(v(h,d),v(H,d),p(H,d),p(h,d),[.014,0,-1],UV,col);
        batch.quad(v(H,D),v(h,D),p(h,D),p(H,D),[-.014,0,1],UV,col);
        batch.quad(v(H,d),v(H,D),p(H,D),p(H,d),up,UV,col);
      };
      slab(-.89,.211,3.205,3.76,[.483,.441,.368]);
      for(const h of [.45,.782,1.146])slab(h,h+.057,3.342,3.427,rail);
    }
    last=x;
  }
  const A=x=>[x,axis(x)+3.384];
  walls.push([...A(690.12),...A(last)]);
  const [x,z]=A(last),a=Math.atan2(774-x,649-z),d=Math.hypot(774-x,649-z);
  const y=ground(x,z);
  for(let i=1;i<=3;i++){
    const t=i/3;
    box('metal',x+t*(774-x),y+.185,z+t*(649-z),.075,1.016,.076,'#58665b');
  }
  for(const h of [.45,.782,1.146])box('metal',(x+774)/2,y+h,(z+649)/2,.086,.057,d,'#58665b',a);
  box('plain',(x+774)/2,y-.32,(z+649)/2,.505,.527,d,'#c8bba7',a);
  walls.push([x,z,774,649]);
}

// The yellow lattice is visible in two different Esri releases.
// There is a thin dark strip connecting the north kerb to its edge.
function markings({box,buf,ground}){
  const A=775.6,B=791.07,C=644.75,D=649.84,Y=59.54;
  const bar=(x,z,w,d)=>box('plain',x,Y,z,w,.009,d,'#f2c14a');
  for(const x of [A,B])bar(x,(C+D)/2,.094,D-C);
  for(const z of [C,D])bar((A+B)/2,z,B-A,.094);
  for(const sign of [-1,1])for(let u=A-(D-C);u<B;u+=2.57){
    const l=Math.max(A,u),r=Math.min(B,u+D-C);
    if(r-l<.02)continue;
    const centre=(l+r)/2,z=sign>0?C+centre-u:D-centre+u;
    box('plain',centre,Y+.002*sign,z,(r-l)*Math.SQRT2,.008,.095,'#eabd56',-sign*Math.PI/4);
  }
  const strip=buf('plain',781,638);
  for(let i=0;i<24;i++){
    const z=634.16+i*.428;
    const p=(u,v)=>[u,ground(u,v)+.143,v];
    strip.quad(p(781.117,z),p(781.117,z+.392),p(781.295,z+.392),p(781.295,z),
      [0,1,0],[[0,0],[1,0],[1,1],[0,1]],[.129,.109,.083]);
  }
}

export function makeUpperApproach(W){
  const {buf,ground}=W;
  for(const [a,b,c,d] of plots){
    const batch=buf('lane',a,639);
    const row=(x,t)=>{
      const z=at(x,b)+t*(at(x,d)-at(x,b));
      return [x,ground(x,z)+.116,z];
    };
    const n=Math.ceil((c-a)/1.45),m=Math.ceil((at(a,d)-at(a,b))/1.45);
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const x=a+(c-a)*i/n,X=a+(c-a)*(i+1)/n;
      const p=[row(x,j/m),row(x,(j+1)/m),row(X,(j+1)/m),row(X,j/m)];
      batch.quad(...p,[0,1,0],p.map(([u,,v])=>[u*.5,v*.5]),[.582,.527,.448]);
    }
  }
  markings(W);
  meshBank(W);
  guard(W);
  return upperCars.map(t=>({...t}));
}

// Two zebras bracket the lower turn off 环湖北路. Follow the street
// stations rather than the uphill grade. See docs/east-court.md.
export function eastCrossings(roads,crossings){
  const ring=roads[620],climb=roads[624],marks=crossings.get(ring);
  if(ring?.n!=='环湖北路'||ring.w!==9||ring.p.slice(7,10).join()!=='546,556,543.7,536.3,543.8,516.1'||
    climb?.n!=='倚湖街'||climb.p?.[0]?.join()!==ring.p[8].join()||!marks)return;
  crossings.set(ring,[...new Set([...marks,169.4,186.4])].sort((a,b)=>a-b));
}
