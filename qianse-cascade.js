// 千色园 at the crossing opposite 绿怡三街. See docs/qianse-cascade.md.
const y=26.64,foot=116.89,pitch=.347,rise=.175,top=foot+24*pitch,deck=y+24*rise;
const rail=t=>-6.47-1.61*t*t;
const apron=[[106.19,107.12,-14.85,-9.21],[107.12,112.6,-21.5,8.6],
  [112.6,foot,-6.47,4.7]];
// Keep the crossfall planar on each tile. The east slope ends on
// the second joint of the main apron, clear of both stair approaches.
const level=(x,z)=>y-Math.max(0,.22*(-15-z)/6.5,.115*(z-4.7)/3.9)-
  .215*Math.max(0,(109.86-x)/3.67);
export function cascadeFloor(x,z){
  if(x<106.19||x>128.55||z< -21.5||z>8.6)return;
  if(x>=top&&z>=-16.9&&z<=4.7)return deck;
  if(x>=foot&&z>=-8.08&&z<=4.7){
    const t=(x-foot)/pitch;
    if(z>=rail(t/24)&&z<=-3.78)return y+(1+Math.floor(t))*rise;
  }
  for(const [l,r,a,b] of apron)if(x>=l&&x<=r&&z>=a&&z<=b)return level(x,z);
}

const cream='#d8cbb5',ivory='#ebe3d2',iron='#333d39',ochre='#a67e55';
function approach({buf}){
  // Two dark outlines in the tile field, seen from road 580. Keep
  // the tile grid through their centres and follow the west crossfall.
  const joints=buf('plain',110,-12);
  for(const [x,z] of [[107.74,-13.28],[111.31,-12.45]]){
    const strip=(a,b,c,d)=>{
      const p=(u,v)=>[x+u,level(x+u,z+v)+.005,z+v];
      joints.quad(p(a,b),p(a,d),p(c,d),p(c,b),[0,1,0],
        [[0,0],[0,1],[1,1],[1,0]],[.105,.091,.074]);
    };
    for(const s of [-.406,.38]){
      strip(s,-.406,s+.026,.406);
      strip(-.38,s-.008,.38,s+.034);
    }
  }
  // Clip the long southern and northern returns where they meet the grass.
  const q=buf('pave',110,-12);
  for(const [x,X,z,Z] of apron){
    const n=Math.ceil((X-x)/1.7),corners=[z,...[-15,4.7].filter(v=>z<v&&v<Z),Z];
    for(let i=0;i<n;i++)for(let j=1;j<corners.length;j++){
      const x0=x+(X-x)*i/n,x1=x+(X-x)*(i+1)/n,a=corners[j-1],b=corners[j];
      const pts=[[x0,a],[x0,b],[x1,b],[x1,a]].map(([u,v])=>[u,level(u,v),v]);
      q.quad(...pts,[0,1,0],pts.map(([u,,v])=>[u*.54,v*.54]),[1.36,1.24,1.11]);
      for(const k of [0,1,2,3]){
        if(k===0&&i||k===2&&i<n-1||k===1&&j<corners.length-1||k===3&&j>1)continue;
        const A=pts[k],B=pts[(k+1)%4],drop=([u,h,v])=>[u,h-.62,v];
        q.quad(B,A,drop(A),drop(B),[[-1,0,0],[0,0,1],[1,0,0],[0,0,-1]][k],
          [[0,0],[1,0],[1,1],[0,1]],[.91,.83,.74]);
      }
    }
  }
}

function flights({box,buf,beam,V,walls}){
  const slab=(x,X,z,Z,h,m='pave',c=[1.24,1.11,.96])=>
    box(m,(x+X)/2,y-1,(z+Z)/2,X-x,1+h,Z-z,c);
  const railPoint=(i,h)=>V(foot+pitch*i,y+rise*(i+.5)+h,rail(i/24));
  // A fine metal handrail follows the curved cheek above the rocks.
  for(let i=0;i<24;i++){
    const x=foot+i*pitch,a=rail(i/24),b=rail((i+1)/24);
    slab(x,x+pitch,b,-3.78,(i+1)*rise);
    beam('plain',railPoint(i,.122),railPoint(i+1,.122),.186,.112,ivory);
    beam('plain',railPoint(i,-.02),railPoint(i+1,-.02),.162,.232,cream);
    walls.push([x,a,x+pitch,b]);
    if(i%3===0){
      for(const h of [.36,.64,.94])beam('metal',railPoint(i,h),railPoint(i+3,h),.04,.039,iron);
      beam('metal',railPoint(i,.13),railPoint(i,.96),.045,.044,iron);
    }
  }
  beam('metal',railPoint(24,.12),railPoint(24,.96),.042,.045,iron);
  // The centre courses are much deeper than the left stair. Their
  // exact count is inferred from the side views and upper rail.
  for(let i=0;i<8;i++){
    const x=foot+3*i*pitch,h=(i+1)*rise*3;
    slab(x,x+3*pitch,-3.78,4.7,h,'plain',cream);
    const face=buf('parkTiles',x,0),P=(v,t)=>[x-.003,y+h+t,v];
    face.quad(P(-3.78,-.527),P(4.7,-.527),P(4.7,0),P(-3.78,0),[-1,0,0],
      [[0,0],[3.18,0],[3.18,.384],[0,.384]],[1.06,1,.91],undefined,[.66,.67,.93,.93]);
    box('plain',x+.039,y+h-.017,.46,.118,.039,8.48,'#c6b89f');
    if(i%2===0){
      const X=x+6*pitch;
      beam('metal',V(x,y+h,4.68),V(x,y+h+1,4.68),.044,.044,iron);
      for(const H of [.38,.65,.98])beam('metal',V(x,y+h+H,4.68),V(X,y+h+H+6*rise,4.68),.035,.033,iron);
    }
  }
  slab(top,128.55,-16.9,4.7,24*rise);
  box('plain',125.42,deck,.46,.41,.83,8.48,cream);
  // Enclose the narrow return behind the panel on the high landing.
  for(const z of [-16.83,4.64]){
    for(const x of [top,126.77,128.37])box('metal',x,deck,z,.046,1.04,.046,iron);
    for(const h of [.37,.69,1.01])box('metal',126.794,deck+h,z,3.17,.038,.034,iron);
  }
  box('hedge',125.36,deck,-14.76,.43,1.08,4.28,[.83,.94,.69]);
  box('hedge',125.52,deck+.78,.46,.845,.53,8.51,[.84,.98,.74]);
  box('hedge',128.32,deck-.02,-6.1,.57,1.12,21.6,[.93,1,.78]);
  // The rear is obscured by trees in the photos. Finish the raised
  // edge against the existing hillside with two planted returns.
  for(let i=0;i<2;i++){
    const x=128.55+i*.79,h=2.68-i*1.81;
    slab(x,x+.79,-16.9,4.7,h,'plain',i?'#a28f72':'#aa997c');
    box('hedge',x+.392,y+h-.035,-6.1,.816,.714,21.61,[.91,1,.86]);
  }
  for(const [a,b,c,d] of [[foot,-3.78,top,-3.78],[top,-3.78,top,4.7],[foot,-3.78,foot,4.7],
    [foot,4.7,128.55,4.7],[128.55,4.7,130.13,4.7],[130.13,4.7,130.13,-16.9],[130.13,-16.9,top,-16.9],
    [128.04,4.7,128.04,-16.9],
    [top,-8.08,top,-16.9]])walls.push([a,b,c,d]);
}

// A dry, green-lined series of basins. Close a shallow ring of uneven
// facets around each warm stone instead of using smooth rounded spheres.
function rocks({buf,rng,lin}){
  const q=buf('plain',117,-11),random=rng(4182);
  return (x,h,z,r)=>{
    const tint=lin([ochre,'#ae6538','#bd9359','#9e512f','#925836','#b17b47'][Math.floor(random()*6)]);
    const base=q.nv,angle=random(),ry=.51+random()*.39;
    for(let i=0;i<7;i++){
      const t=angle+i*Math.PI*2/7,s=Math.sin(t),c=Math.cos(t);
      for(const j of [0,1,2]){
        const d=r*(j===0?.94:j===1?1:.63)*(.78+random()*.41);
        const H=(j===0?-.33:j===1?.36:.82)+random()*.22;
        const l=Math.hypot(1,H);
        const shade=j===0?.52:j===1?.89:1;
        q.v(x+s*d,y+h+H*r*ry,z+c*d*.84,s/l,H/l,c/l,0,0,
          tint[0]*shade,tint[1]*shade,tint[2]*shade);
      }
    }
    for(let i=0;i<7;i++){
      const a=base+3*i,b=base+3*((i+1)%7);
      for(let j=0;j<2;j++)q.tri(a+j,b+j,b+j+1,a+j,b+j+1,a+j+1);
      if(i>0&&i<6)q.tri(base+2,a+2,b+2);
    }
  };
}

function rockery(W){
  const {box,walls,solid,beam,V}=W;
  const stone=rocks(W);
  const block=(x,X,z,Z,h,c)=>box('plain',(x+X)/2,y-.81,(z+Z)/2,X-x,h+.81,Z-z,c);
  block(112.6,foot,-16.9,-6.47,.032,'#738672');
  const pond=W.buf('plain',117,-7),green=W.lin('#6f796a');
  for(let i=0;i<24;i++){
    const A=foot+i*pitch,B=A+pitch;
    const h=y+.165+.008*i;
    const a=rail(i/24),b=rail((i+1)/24);
    pond.quad([A,h,-14.2],[A,h,a],[B,h+.008,b],[B,h+.008,-14.2],[0,1,0],
      [[0,0],[0,1],[1,1],[1,0]],green);
    // Retaining cheek under the sloped cap, sealed down to the liner.
    const H=y+i*rise;
    pond.quad([A,y-.03,a-.035],[A,H+.21,a-.035],[B,H+rise+.21,b-.035],[B,y-.03,b-.035],
      [0,0,-1],[[0,0],[0,1],[1,1],[1,0]],W.lin('#ad9a7e'));
  }
  block(foot,top,-16.9,-13.91,.38,'#667e71');
  // Parallel masonry courses on the north return, behind the dark pools.
  for(let i=0;i<7;i++){
    const h=(i+1)*.49;
    const z=-14.05-i*.196;
    box('plain',120,y+(i?i*.49:-.81),(-16.9+z)/2,10.46,i?.49:1.3,z+16.9,
      i%2?'#ac9678':'#bca689');
    box('plain',119.96,y+h-.043,-14.05-i*.196,10.43,.056,.117,'#756956');
  }
  box('hedge',120,y+3.42,-15.99,10.48,.97,1.38,[.9,1,.84]);
  box('hedge',113.77,y-.31,-17.16,2.46,.83,.68,[.8,.98,.81]);
  // Narrow offset falls on both sides of a broader centre shelf.
  // Each irregular course runs back to the next so there is no air
  // under a stone when looking from the steps.
  const rng=W.rng(183),pools=[-14.2,-12.37,-10.64,-9.24,-8.33];
  for(let i=0;i<4;i++){
    const z=pools[i],Z=pools[i+1],first=[114.31,115.49,114.72,114.88][i];
    // A shelf can stand several metres above its neighbour. Keep the
    // open bottom ring inside the shelf, including the narrow last row.
    const place=(x,h,v,r)=>{
      r=Math.min(r,(Z-z)*.49);
      stone(x,h,Math.max(z+r,Math.min(Z-r,v)),r);
    };
    for(let j=0;j<6;j++){
      const dx=(top-first)/6,x=first+j*dx;
      const h=.45+j*.62+.36*rng();
      block(x,x+dx,z,Z,h,(i+j)%2?'#606e60':'#596259');
      box('plain',x+.057,y+h-.024,(z+Z)*.5,.125,.049,Z-z,'#858875');
      const t=z+(Z-z)*(.28+.42*rng());
      if(rng()<.8)place(x+.57,h,t,.27+.27*rng());
      if(rng()<.77)place(x+.96,h,t+.31,.16+.16*rng());
      if(rng()<.51)place(x+.7,h,t-.46,.13+.14*rng());
    }
  }
  for(let i=0;i<13;i++){
    const t=(i+.75)/13,x=foot+t*(top-foot),r=.22+rng()*.31;
    stone(x,.157+.192*t,rail(t)-r*1.12,r);
  }
  for(const [x,z,r] of [[113.82,-7.33,.45],[114.21,-7.22,.52],[114.68,-7.36,.34],
    [114.04,-10.16,.57],[113.79,-11.39,.24],[113.88,-13.73,.34],[113.66,-14.17,.44],
    [114.37,-14.49,.28],[114.1,-14.86,.16],[113.71,-16.19,.21]])stone(x,.032,z,r);
  // Keep the reflective panel empty. Sightlines through the foliage
  // do not resolve a title, relief or text.
  const X=125.68,Z=-10.47;
  block(X-.35,X+.4,Z-2.17,Z+2.17,6.72,'#726e61');
  box('foyer',X-.381,y+4.27,Z,.084,2.19,3.77,'#536769');
  for(let i=0;i<12;i++)box('metal',X-.429,y+4.271,Z-1.88+i*.321,.017,2.19,.016,'#6a7771');
  box('plain',X,y+6.63,Z,.98,.22,4.56,'#544e43');
  solid(X,Z,.95,4.45);
  const posts=[[113,-16.9],[112.86,-15.3],[112.77,-13.59],[112.73,-11.83],
    [112.77,-10.19],[113,-8.67],[113.71,-7.51]];
  // The chain enters the dark band below the short, flat-topped cap.
  // Each band meets the next on one ring. Only the crown needs a lid.
  const tan=W.lin('#c39868'),cap=W.lin('#d5b685'),dark=W.lin('#594733');
  for(const [i,[x,z]] of posts.entries()){
    const stone=W.details?.batch('plain',x,z,W.Buf)??W.buf('plain',x,z);
    const metal=W.details?.batch('metal',x,z,W.Buf,false)??W.buf('metal',x,z);
    let r=.117,h=.024;
    function band(q,R,H,c){
      const start=q.nv,slope=(r-R)/(H-h),k=1/Math.hypot(1,slope);
      for(let j=0;j<8;j++){
        const X=Math.cos(j*Math.PI/4),Z=Math.sin(j*Math.PI/4);
        const a=start+2*j,b=start+2*((j+1)%8);
        q.v(x+r*X,y+h,z+r*Z,k*X,k*slope,k*Z,0,0,...c);
        q.v(x+R*X,y+H,z+R*Z,k*X,k*slope,k*Z,0,1,...c);
        q.tri(a,a+1,b+1,a,b+1,b);
      }
      r=R;h=H;
    }
    band(stone,.104,.072,tan);
    band(stone,.098,.29,tan);
    band(metal,.103,.33,dark);
    band(stone,.101,.397,cap);
    band(stone,.079,.421,cap);
    const start=stone.nv;
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4;
      stone.v(x+r*Math.cos(a),y+h,z+r*Math.sin(a),0,1,0,0,0,...cap);
      if(j>=2)stone.tri(start,start+j,start+j-1);
    }
    if(!i)continue;
    const [u,v]=posts[i-1],length=Math.hypot(x-u,z-v);
    // Measure sag across the exposed span, burying both tips in the bands.
    const p=j=>{
      const t=j/6,f=t+.09*(1-2*t)/length;
      return V(u+f*(x-u),y+.31-.30*(length-.18)*t*(1-t),v+f*(z-v));
    };
    for(let j=0;j<6;j++)beam('metal',p(j),p(j+1),.018,.017,'#846a4e');
    walls.push([u,v,x,z]);
  }
  walls.push([113,-16.9,top,-16.9],[113.71,-7.51,foot,-6.47]);
}

function furniture({box,cyl,solid,beam,V,ground}){
  for(const [x,z,r] of [[109.39,-6.86,.978],[116.08,2.64,.62]]){
    cyl('plain',x,y-.03,z,r,.096,cream,16);
    cyl('hedge',x,y+.066,z,r-.117,.165,[.88,1,.82],16);
    solid(x,z,1.46*r,1.46*r);
  }
  // Two green panels. Both have a tall yellow pictogram area.
  const z=-6.37;
  for(const x of [113.61,114.28])cyl('metal',x,y,z,.022,1.63,'#949784',7);
  for(const h of [.87,1.23]){
    box('metal',113.945,y+h,z,.665,.343,.034,'#226957');
    box('metal',114.16,y+h+.023,z+.022,.176,.239,.016,'#dabb5a');
    for(let i=0;i<2;i++)box('metal',113.85,y+h-.067+i*.092,z+.023,.303-i*.057,.022,.016,ivory);
  }
  solid(113.945,z,.716,.094);
  // A shorter framed bin and a three-lantern pole on the island.
  box('plain',108.38,ground(108.38,-6.3),-6.3,.571,.89,.498,'#283e36');
  cyl('metal',108.38,y+.525,-6.3,.395,.24,iron,8,.094);
  solid(108.38,-6.3,.591,.552);
  const x=109.46,Z=-2.83;
  cyl('metal',x,y-.11,Z,.071,2.717,iron,10,.054);
  cyl('metal',x,y-.02,Z,.146,.272,iron,10,.085);
  for(const s of [-1,0,1]){
    const X=x+s*.538,h=y+2.48+(s?0:.27);
    if(s)beam('metal',V(x,h-.32,Z),V(X,h,Z),.052,.047,iron);
    cyl('metal',X,h-.17,Z,.044,.216,iron,8);
    cyl('martPearl',X,h,Z,.075,.421,'#f0e7cd',6,.194);
    cyl('metal',X,h+.42,Z,.238,.094,iron,6,.046);
    for(const d of [-1,1])beam('metal',V(X+.084*d,h,Z),V(X+.189*d,h+.43,Z),.026,.031,iron);
  }
  box('hedge',109.49,y-.04,Z+1.52,1.84,.45,4.33,[.88,1,.83]);
  solid(109.49,Z+1.52,1.84,4.33);
}

export function cascadeGarden(W){
  approach(W);flights(W);rockery(W);furniture(W);
  return [[107.19,-17.02,1,1.58],[109.39,-6.86,0,1.56],[113.36,-19.26,0,1.44],
    [117.36,-16,0,1.31,y+3.33],[124.18,-15.92,0,1.61,y+3.33],
    [118.7,5.45,0,1.73],[126.53,5.27,0,1.59],[130.57,-11.23,0,1.67],
    [130.78,-3.12,0,1.48],[116.08,2.64,1,1.13],[110.04,-1.77,1,1.12]]
    .map(([x,z,k,s,h])=>({x,z,k,s,y:h??W.ground(x,z)}));
}

export function cascadeVerge(items){
  // Keep each existing plant's seed but remove foliage from the risers.
  for(const t of items){
    const {x,z,k}=t;
    if(x<107||x>128.9||k>2||z< -17.4||z>5.2)continue;
    if(z< -12){t.z=-17.65-Math.abs(z+12)*.67;continue}
    if(k===2){t.x=129.22;t.y=y+2.68;t.z=-14.6+1.03*(z+12)}
    else t.z=5.93;
  }
}
