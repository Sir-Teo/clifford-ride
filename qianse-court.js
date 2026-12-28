// 千色园, May 2017. The seven shafts follow the west arc of the
// medallion. The stepped seats face them on the opposite side.
import {eastKerb} from './qianse-edge.js';
import {MeshStandardMaterial,DoubleSide} from './lib/three.module.min.js';

const X=120,Z=-256.8,R=12.25;
const position=(r,a)=>[X-r*Math.cos(a),Z+r*Math.sin(a)];
export const columns=Array.from({length:7},(_,i)=>position(R,(i-3)*.191));
const palms=[];
for(const s of [-1,1]){
  for(const [dx,dz,h] of [[0,8.3,.96],[.72,7.9,.72],[1.18,8.67,.84],[.41,9.42,.69]])
    palms.push({x:105.55+dx,z:Z+s*dz,k:1,s:h});
}

export function courtVerge(items){
  let trunk=0,shrub=0;
  for(const t of items){
    // The tiered east bank occupies what looked like free ground in
    // satellite imagery. Move those six plants behind the last row.
    if(t.k<=2&&t.x>126&&Math.abs(t.z-Z)<10&&Math.hypot(t.x-X,t.z-Z)<13.18){
      t.x=X+Math.sqrt(13.46**2-(t.z-Z)**2);
      continue;
    }
    if(t.k>2||t.z<Z-10.9||t.z>Z+10.9||t.x<103||t.x>109)continue;
    // Keep the two existing clusters beyond the sitting steps. Preserve
    // array order so seeded foliage elsewhere stays unchanged.
    if(t.k<2){
      const [x,z]=[[109.84,-271.1],[132.98,-249],[112,-243.3],[118,-245.2],
        [111,-270.3],[122,-246],[114,-243.3],[128,-268.5]][trunk++%8];
      t.x=x;t.z=z;t.s=1.37+.15*Math.sin(trunk);
    }else{
      const i=shrub++,s=i%2?1:-1;
      t.x=105.4+(Math.floor(i/2)%7)*.51;
      t.z=Z+s*(9.38+.55*Math.floor(i/14));
      t.s=.59+.11*Math.cos(i);
    }
  }
  items.push(...palms.map(t=>({...t})),
    {x:133.55,z:Z+.21,k:0,s:1.48,crown:1},
    {x:105.24,z:Z+5.83,k:5,s:1.74,c:[.23,.027,.021]},
    {x:105.23,z:Z+10.7,k:5,s:2.9,c:[.06,.16,.18]});
}

// Repeated light plaster with an uneven, rain-darkened drip edge.
function coping({mats,cv,tx,rng}){
  if(mats.courtRender)return;
  const [canvas,g]=cv(1024,128),r=rng(1609);
  g.fillStyle='#c5c2ba';g.fillRect(0,0,1024,128);
  for(let i=0;i<4500;i++){
    g.fillStyle='rgba(52,41,32,'+r()*.095+')';
    g.fillRect(r()*1024,r()*128,r()*5,1+r()*5);
  }
  for(let i=0;i<120;i++){
    const x=r()*1024,h=7+131*r()**3;
    for(let j=0;j<6;j++){
      const l=h*(.62+r()*.94);
      const grad=g.createLinearGradient(0,0,0,l);
      grad.addColorStop(0,'rgba(37,30,16,.24)');
      grad.addColorStop(1,'rgba(32,22,15,0)');
      g.fillStyle=grad;g.fillRect(x-3+r()*6,0,1+4*r(),l);
    }
  }
  mats.courtRender=new MeshStandardMaterial({map:tx(canvas),vertexColors:true,
    roughness:.96,side:DoubleSide});
}

function mural(g,w,h){
  // The visible motifs are a tree line, hills, water, figures and
  // flowers. Re-draw them as small brush marks at the far end of the court.
  g.save();g.scale(w/800,h/200);
  const dab=(x,y,u,v,c)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,u,v,0,0,Math.PI*2);g.fill();
  };
  const wave=(y,c,phase)=>{
    g.fillStyle=c;g.beginPath();g.moveTo(0,200);
    for(let x=0;x<=800;x+=4)g.lineTo(x,y+11*Math.sin(x*.021+phase)+7*Math.sin(x*.047+1.5*phase));
    g.lineTo(800,200);g.fill();
  };
  for(let i=0;i<31;i++)dab((i*113)%820,9+(i*37)%32,11+i%27,7,'#dce6d9');
  wave(57,'#60869c',0);wave(75,'#458372',2);wave(96,'#71a252',4);
  wave(131,'#7cb8cb',0);wave(161,'#759744',3);
  for(const x of [54,538,728]){
    g.fillStyle='#664533';g.fillRect(x,60,10,59);
    for(let i=0;i<11;i++)dab(x-23+i*5,54+8*Math.sin(i*.6+2),13,17,i%3?'#326436':'#4a772d');
  }
  for(let i=0;i<15;i++){
    const x=80+i*46,y=98+14*Math.sin(i);
    dab(x,y+5,7,12,['#b93023','#ffdd64','#ede3d3'][i%3]);dab(x,y-12,6,7,'#412b24');
  }
  for(let i=0;i<140;i++)dab(i*151%800,173+16*Math.sin(i*7),5,5,
    ['#f09674','#edca54','#e6514b','#f9f6dc','#3b662e'][i%5]);
  g.restore();
}

export function courtEntrance(W){
  const {box,ground,cyl,solid,buf,lin,sign,walls}=W;
  coping(W);
  courtApron(W);
  const Y=ground(X-R,Z)+.098,cream='#d8d3c5',ash='#b5aa97',edge='#9c9486';
  const pillar=(x,z)=>{
    const y=ground(x,z)+.095;
    const tier=(h,r,H,c,r1=r)=>cyl('plain',x,y+h,z,r,H,c,20,r1);
    tier(-.09,.461,.24,edge);tier(.15,.445,.13,ash,.392);tier(.28,.388,.071,cream);
    tier(.351,.32,.115,ash,.265);tier(.466,.28,.06,edge);
    tier(.526,.243,Y+3.16-y-.526,cream,.208);
    tier(Y+3.16-y,.26,.075,ash);tier(Y+3.235-y,.251,.105,cream,.35);
    box('plain',x,Y+3.34,z,.71,.089,.71,ash);
    solid(x,z,.804,.804);
  };
  columns.forEach(([x,z])=>pillar(x,z));

  // Curved frieze, coping, seats and risers. The rear wall is higher
  // than the pavement by the east edge. Keep every course horizontal.
  function course(inner,outer,a0,a1,bottom,top,c,paint=false,block=false){
    const n=Math.ceil((a1-a0)*21);
    const p=(a,r,h)=>{const [x,z]=position(r,a);return [x,Y+h,z]};
    for(let i=0;i<n;i++){
      const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n,u=(a+b)/2;
      const stone=buf('plain',X,Z),ink=lin(c);
      for(const [r,s] of [[outer,1],[inner,-1]]){
        const face=paint&&s===1;
        const l=face?i/n:a*3,d=face?(i+1)/n:b*3;
        (face?buf('courtRender',X,Z):stone).quad(
          p(a,r,bottom),p(b,r,bottom),p(b,r,top),p(a,r,top),
          [-s*Math.cos(u),0,s*Math.sin(u)],[[l,0],[d,0],[d,1],[l,1]],
          face?[1,1,1]:ink,undefined,[.77,.77,.91,.91]);
      }
      for(const [h,s] of [[bottom,-1],[top,1]])
        stone.quad(p(a,inner,h),p(b,inner,h),p(b,outer,h),p(a,outer,h),
          [0,s,0],[[a*3,0],[b*3,0],[b*3,.32],[a*3,.32]],ink);
      if(block)walls.push([...position(inner,a),...position(inner,b)]);
    }
    for(const [a,s] of [[a0,-1],[a1,1]])buf('plain',X,Z).quad(
      p(a,inner,bottom),p(a,outer,bottom),p(a,outer,top),p(a,inner,top),
      [s*Math.sin(a),0,s*Math.cos(a)],[[0,0],[.4,0],[.4,1],[0,1]],lin(c));
  }
  const arc=(w,h,H,c,paint)=>course(R-w,R+w,-.625,.625,h,H,c,paint);
  arc(.49,3.425,3.55,edge);arc(.424,3.55,4.48,cream,true);
  arc(.46,4.48,4.56,ash);arc(.527,4.56,4.685,edge);
  const pi=Math.PI;
  for(let i=0;i<5;i++){
    const r=9.66+i*.574,top=1.21+i*.36;
    course(r,r+.575,pi-1.01,pi+1.01,.06,top,ash,false,i===0);
    course(r-.027,r+.578,pi-1.01,pi+1.01,top,top+.094,cream);
  }
  // Set the panel into a straight backing wall between the curved tiers.
  course(12.55,12.94,pi-1.06,pi+1.06,.21,4.2,ash);
  course(12.52,12.98,pi-1.06,pi+1.06,4.2,4.33,cream);
  for(let j=-5;j<=5;j++){
    const a=pi+j*.18,[x,z]=position(12.58,a);
    box('hedge',x,Y+4.27,z,.61,.43+.11*Math.cos(j*7.4),2.31,[.78,.87,.69],a);
  }
  box('plain',132.06,Y+1.47,Z,.42,3.52,9.46,'#c8c3b6');
  box('plain',132.007,Y+4.99,Z,.59,.129,9.64,edge);
  sign('',131.832,Y+3.895,Z,-pi/2,9.18,2.118,{bg:'#80b0cd',glow:0,draw:mural});
  for(const s of [-1,1]){
    const z=Z+7.4*s;
    const base=ground(107,z);
    box('plain',107.92,base-.15,z,4.25,2.73,.36,cream);
    box('plain',106.95,base+2.58,z,2.26,.96,.36,cream);
    for(let i=0;i<2;i++){
      box('white',106.957+2.12*i,base+3.54-.96*i,z,2.29,.072,.42,ash);
      box('hedge',106.95+2.12*i,base+3.61-.96*i,z,2.07,.34,.46,[.84,1,.81]);
    }
    solid(107.92,z,4.25,.36);
    const u=105.97,v=Z+s*6.74,b=ground(u,v)+.1,colour=s>0?'#22504b':'#d69b24';
    cyl('white',u,b,v,.192,.61,colour);
    cyl('white',u,b+.61,v,.186,.14,'#262725');
    cyl('white',u,b+.75,v,.255,.167,colour,14,.104);
    solid(u,v,.4,.4);
  }
}

// Cross the narrow strip between the existing circular courses and
// the kerb. The outer edge of the court is a 64-sided polygon.
function courtApron({ground,buf,lin,box}){
  const p=buf('pave',105,Z);
  const a=14.65,b=Math.PI/32;
  for(let i=-4;i<=5;i++){
    const n=i*b,m=(i-1)*b;
    const az=Z+a*Math.sin(m),bz=Z+a*Math.sin(n);
    const edge=v=>[eastKerb(v)-1.34,v];
    const row=([x,z],h)=>[x,ground(x,z)+h,z];
    const u=row(edge(az),.198),v=row(edge(bz),.198);
    const q=[u,v,row(position(a-.07,n),.127),row(position(a-.07,m),.127)];
    const uv=q.map(([x,,z])=>[x*.66,z*.66]);
    p.quad(...q,[0,1,0],uv,[1,1.27,1.19],undefined,[.91,.91,1,1]);
    p.quad(u,v,row(edge(bz),.014),row(edge(az),.014),[-1,0,0],uv,[.95,.96,.87]);
  }
  const x=103.64,z=Z+3.19,y=ground(x,z)+.196;
  box('metal',x,y,z,.406,.015,.52,lin('#493e34'));
  for(let i=-4;i<=4;i++)box('white',x,y+.016,z+i*.051,.361,.005,.023,'#28231d');
}
