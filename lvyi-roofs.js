// 绿怡居 · twenty rows of shallow, mirrored roof plans. See docs/lvyi-roofs.md.
import {ShapeUtils,Vector2} from './lib/three.module.min.js';

// Group by centreline before sorting west to east. The grade below these
// blocks can change by 76 cm between two halves of one roof. Vary the
// short wall above the fourth storey, leaving all door and sill levels alone.
export function levelLvyiRoofs(rows,buildings){
  const compact=[],bands=[];
  buildings.forEach((b,id)=>{
    const s=rows.get(b);
    if(s)compact.push({s,id});
  });
  for(const {s,id} of compact.sort((a,b)=>a.s.cz-b.s.cz)){
    if(!bands.length||s.cz-bands.at(-1)[0].s.cz>3)bands.push([]);
    bands.at(-1).push({s,id});
  }
  for(const [band,line] of bands.entries()){
    line.sort((a,b)=>a.s.cx-b.s.cx);
    for(let i=0;i+1<line.length;i+=2){
      const a=line[i],b=line[i+1],u=a.s,v=b.s;
      if(Math.abs(v.cx-u.cx-(u.span+v.span)/2)>.2||Math.abs(u.span-v.span)>.25)continue;
      const level=1+(u.base+v.base)*.5;
      u.par=level-u.base;v.par=level-v.base;
      u.roof={side:1,mate:b.id,band};
      v.roof={side:-1,mate:a.id,band};
    }
  }
  return rows;
}

// On stepped frontages the projecting wings terminate in square cornices.
// Only the sunken middle section takes a continuous strip of clay.
export function lvyiEave(p,i){
  const [x,z]=p[i],[u,v]=p[(i+1)%p.length];
  if(Math.abs(z-v)>.35)return false;
  const width=Math.abs(x-u);
  if(p.length===8)return width>3&&width<3.6||width>5.6&&width<6.3;
  return width>6.7&&width<7.3&&p.some(([,Z])=>Z>z+.9)&&p.some(([,Z])=>Z<z-.9);
}

// Matching runs of pale and blue sheet in both overheads. Other patches
// stay flush with the roof, including uncertain changes between dates.
const shades=new Map();
for(const [colour,ids] of [
  ['#6a9cb3',[799]],['#41679b',[474]],['#9fb8c0',[466,470]],
  ['#c6ccc6',[801,728,693,643,589,495,496]],
  ['#d4cebb',[754,757,733,711,714,628,615,557,576,552,525,520,528,500]]
])for(const id of ids)shades.set(id,colour);
const light=new Set([
  780,777,753,762,758,749,752,726,736,731,718,705,712,699,692,688,691,
  667,669,663,649,641,623,626,596,601,547,563,574,561,558,551,565,571,556,
  537,508,532,543,544,529,476,498,499,473,467,488,492,460,487
]);
const dark=new Set([755,722,687,676,655,560,540,541,531,526,527,472,484,490,491,483,489,494]);
// The pale square falls on the common centreline. Index the western half
// once per pair and leave it out where glare or new work obscures the deck.
const caps=new Set([
  785,772,778,768,783,788,794,796,792,802,807,805,760,746,741,747,758,
  739,734,725,743,748,738,706,713,690,694,703,708,698,671,674,680,666,673,
  663,668,659,650,654,645,658,634,637,638,621,629,622,582,578,580,617,609,
  614,611,590,587,604,598,602,593,603,564,554,545,534,539,533,518,461,484
]);

const uv=(w,h)=>[[0,0],[w,0],[w,h],[0,h]],up=[0,1,0];
const pale=[.68,.64,.56],edge=[.42,.39,.34],iron=[.21,.24,.23];
const tint=(c,v)=>c.map(k=>k*v);
const at=([x,z],h)=>[x,h,z];
const unit=(a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],r=Math.hypot(x,z);return [x/r,z/r]};

function slab(Q,x,z,w,d,y,Y,c,underSlope=0,covered=false){
  const h=Y-y,X=x+w,Z=z+d,H=Y-underSlope*d;
  Q.quad([x,y,Z],[X,y,Z],[X,H,Z],[x,H,Z],[0,0,1],uv(w,h),c);
  Q.quad([X,y,z],[x,y,z],[x,Y,z],[X,Y,z],[0,0,-1],uv(w,h),c);
  Q.quad([x,y,z],[x,y,Z],[x,H,Z],[x,Y,z],[-1,0,0],uv(d,h),c);
  Q.quad([X,y,Z],[X,y,z],[X,Y,z],[X,H,Z],[1,0,0],uv(d,h),c);
  if(!underSlope&&!covered)Q.quad([x,Y,Z],[X,Y,Z],[X,Y,z],[x,Y,z],up,uv(w,d),c);
}

// A central sloping hood on the two plans with a straight outer wall.
// The other two plans use the recessed bay handled in qingluTrim.
function hood({Q,buf,cx,cz,compact,lin},a,b,y,side,recess=false){
  const [ux,uz]=unit(a,b),L=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const width=recess?L:L>8?6.78:2.5,first=side*ux>0?L-width:0,last=first+width;
  const P=(s,h,d)=>[a[0]+ux*s-uz*d,y+h,a[1]+uz*s+ux*d];
  const slope=Math.hypot(1.1,.665);
  const k=Q.nv,sheet=compact?Q:buf('tile',cx,cz);
  sheet.quad(P(first,-.035,.1),P(last,-.035,.1),P(last,.63,-1),P(first,.63,-1),
    [-uz*.665/slope,1.1/slope,ux*.665/slope],uv(width/2.18,.68),compact?lin('#d77955'):[.41,.38,.37]);
  if(compact){
    // Use the plaster texel behind the tile. Close both ends with the
    // existing corners, insetting the feet to separate opposing cheeks.
    Q.quad(P(last-.016,0,-1),P(first+.016,0,-1),P(first,.63,-1),P(last,.63,-1),
      [uz,0,-ux],[[.15,.15],[.15,.15],[.15,.15],[.15,.15]],pale);
    Q.tri(k,k+6,k+5,k+1,k+4,k+7);
    return;
  }
  Q.quad(P(last,0,-1),P(first,0,-1),P(first,.63,-1),P(last,.63,-1),
    [uz,0,-ux],uv(width/3,.22),edge);
  for(const sign of [-1,1]){
    const s=sign<0?first:last,k=Q.nv;
    for(const [d,h] of [[.1,-.035],[-1,-.035],[-1,.63]]){
      const u=d<0&&h<0?s-sign*.016:s;
      Q.v(...P(u,h,d),ux*sign,0,uz*sign,-d/3,h/3,...pale);
    }
    if(sign<0)Q.tri(k,k+2,k+1);else Q.tri(k,k+1,k+2);
  }
}

// On an L-shaped plan the sheet ends just short of the return.
// Fold down the exposed edges. The support rails follow the pitch.
function shade(Q,p,y,south,c,hatchSide,compact){
  const xs=p.map(a=>a[0]),zs=p.map(a=>a[1]);
  let l=Math.min(...xs),r=Math.max(...xs);
  const corner=p.length===6&&r-l>10&&r-l<12;
  if(corner){
    l=Math.max(...xs.filter(x=>x<l+1.5));
    r=Math.min(...xs.filter(x=>x>r-1.5));
  }
  l+=hatchSide<0?.73:.3;r-=hatchSide>0?.73:.3;
  const m=(Math.min(...zs)+Math.max(...zs))*.5;
  const a=(corner?Math.min(...zs):Math.max(...zs.filter(z=>z<m)))+.28;
  const b=(corner?Math.max(...zs):Math.min(...zs.filter(z=>z>m)))-.28;
  const slope=.062,h=z=>y+.94+(b-z)*slope;
  const n=[0,1/Math.hypot(1,slope),slope/Math.hypot(1,slope)];
  const P=(x,z,o=0)=>[x,h(z)+o,z];
  if(compact){
    Q.quad(P(l,b),P(r,b),P(r,a),P(l,a),n,uv(r-l,b-a),c);
    for(const x of [l,r])for(const z of [a,b]){
      Q.quad([x-.072,y,z],[x+.072,y,z],P(x+.072,z),P(x-.072,z),[0,0,1],uv(.14,1),iron);
    }
    return;
  }
  const count=Math.ceil((r-l)/1.28),w=(r-l)/count;
  for(let i=0;i<count;i++){
    const x=l+w*i;
    Q.quad(P(x,b),P(x+w,b),P(x+w,a),P(x,a),n,uv(w,b-a),tint(c,1-(i%3)*.04));
    if(i>0)Q.quad(P(x-.05,b,.047),P(x,b),P(x,a),P(x-.05,a,.047),
      [.684,.728,.045],uv(.07,b-a),edge);
  }
  for(const x of [l,r]){
    const dir=x===l?-1:1,u=dir<0?a:b,v=dir<0?b:a;
    Q.quad(P(x,u,-.1),P(x,v,-.1),P(x,v),P(x,u),[dir,0,0],uv(b-a,.1),iron);
  }
  for(const z of [a,b]){
    const dir=z===a?-1:1,u=dir<0?r:l,v=dir<0?l:r;
    Q.quad(P(u,z,-.1),P(v,z,-.1),P(v,z),P(u,z),[0,0,dir],uv(r-l,.1),iron);
    const t=z-dir*(south===(dir>0)?.94:.16),tie=h(t)-.07;
    slab(Q,l+.08,t-.07,r-l-.16,.14,tie,h(t-.07),iron,slope);
    const bays=Math.ceil((r-l)/3.65);
    for(let i=0;i<=bays;i++)
      slab(Q,l+.14+i*(r-l-.38)/bays,t-.05,.1,.1,y,tie,edge,0,true);
  }
}

export function lvyiRoof(detail){
  const {p,site,Q,bi,top,par,lin,compact}=detail;
  if(!site?.roof)return false;
  const {band,side,mate}=site.roof,y=top+par,south=band%2===1;
  const seamX=site.cx+side*site.span/2;
  const k=Q.nv,base=light.has(bi)?'#b1a597':dark.has(bi)?'#636159':
    band>=12?'#8c8278':'#736f65';
  const colour=lin(base),tone=.55+(bi*59%23)*.012;
  const v=p.map(([x,z],i)=>{
    const factor=.76+((bi+i*13)%17)*.029;
    Q.v(x,y,z,...up,compact?256:x/3,compact?0:z/3,...tint(colour,tone*factor));
    return new Vector2(x,z);
  });
  for(const [a,b,c] of ShapeUtils.triangulateShape(v,[]))Q.tri(k+a,k+c,k+b);

  // Mitre the cream coping around each return. No wall splits the
  // centre of the terrace. The slab meets its partner at the same level.
  const n=p.length,dirs=p.map((a,i)=>unit(a,p[(i+1)%n]));
  const seam=p.findIndex(([x],i)=>Math.abs(x-seamX)<.18&&Math.abs(dirs[i][1])>.94);
  const inner=p.map(([x,z],i)=>{
    const j=(i+n-1)%n,[u,w]=dirs[j],[s,t]=dirs[i];
    const d=j===seam?0:.205,e=i===seam?0:.205;
    const det=u*t-s*w;
    return [x-(d*s-e*u)/det,z-(d*t-e*w)/det];
  });
  const Y=y+.118,rim=compact?[]:null;
  // Reuse both mitre vertices. No strip reaches the point where the
  // clay meets the centre seam, so leave those corners out entirely.
  function corner(i){
    if(rim[i]!==undefined)return rim[i];
    const k=Q.nv;
    for(const [x,z] of [p[i],inner[i]])Q.v(x,y+.018,z,0,1,0,.15,.15,...pale);
    rim[i]=k;
    return k;
  }
  for(let i=0;i<n;i++){
    const j=(i+1)%n,a=p[i],b=p[j],A=inner[i],B=inner[j],[u,w]=dirs[i];
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(i===seam){
      if(caps.has(bi)){
        const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2+(south?-.18:.18);
        if(compact){
          slab(Q,x-.62,z-.62,1.24,1.24,y,y+.31,pale);
          continue;
        }
        slab(Q,x-.55,z-.56,1.1,1.12,y,y+.24,edge,0,true);
        slab(Q,x-.65,z-.65,1.3,1.3,y+.24,y+.34,pale);
      }
      continue;
    }
    const partial=n===6&&site.span<12&&L>6&&u*(south?1:-1)>.95;
    if(compact){
      // The full renderer supplies recessed tiles with the elevation.
      // In compact mode the tile replaces the coping across that recess.
      const recess=lvyiEave(p,i);
      if(recess||partial)hood(detail,a,b,y,side,recess);
      if(recess)continue;
      const l=corner(i),r=corner(j);
      Q.tri(l,r,r+1,l,r+1,l+1);
      continue;
    }
    Q.quad(at(a,y),at(b,y),at(b,Y),at(a,Y),[-w,0,u],uv(L/3,.05),edge);
    Q.quad(at(B,y),at(A,y),at(A,Y),at(B,Y),[w,0,-u],uv(L/3,.05),edge);
    Q.quad(at(a,Y),at(b,Y),at(B,Y),at(A,Y),up,uv(L/3,.08),pale);
    if(partial)hood(detail,a,b,y,side);
  }
  if(shades.has(bi))shade(Q,p,y,south,lin(shades.get(bi)),caps.has(mate)?side:0,compact);
  return true;
}
