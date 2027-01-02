import {gardenRowRoof} from './garden-row-roof.js';
import {wallSeed} from './architecture.js';

const solid=[[.15,.15],[.15,.15],[.15,.15],[.15,.15]];

// Detached houses between 十九街 and 九街. Keep the survey's rounded
// height, the full villa's L and the compact sheets for all three storeys.
export function compactGardenVilla(v,t,home,roof,{ground,lin}){
  const {x,z,front,seed,width,depth,rowPlan:p}=v;
  const P=(u,h,d)=>[x-u,h,z+front*d],N=(u,h,d)=>[-u,h,front*d];
  const a=width/2,b=depth/2,k=p.jamb,f=b-2.2,eave=t.top-p.rise;
  const closed=p.rail==='closed',tile=p.cover==='clay',edge=b-.415;
  const deck=t.lo+6.32+(closed||v.row===17?0:.72),cream=lin(p.finish),trim=lin('#f6f4ea');
  const red=lin('#be6248').map((c,i)=>c*p.red[i]/[.46,.52,1.08][i]);
  const rim=gardenRowRoof({a:a-.12,b:b-.12,k,high:eave-.097,P,N,tile:roof,red,rowPlan:p});
  const shade=lin(tile?'#b56249':p.cover==='glass'?'#85a5ac':'#f5f2df');
  // A thin soffit has the same boundary as the tiles. Fill the
  // two arms separately so the inside corner stays open in both hands.
  const start=roof.nv;
  for(const [i,[u,h,d]] of rim.entries()){
    const tint=i>=4&&p.cover!=='open'?shade:trim;
    roof.v(...P(u,h,d),0,-1,0,.15,.15,...tint);
  }
  roof.tri(start,start+1,start+4,start,start+4,start+5,
    start+1,start+2,start+3,start+1,start+3,start+4);

  const base=Math.min(t.lo,...t.p.map(q=>ground(...q)))-.18;
  let index=0;
  function wall(u,d,U,D,lo,hi,col,count=1){
    const L=Math.hypot(U-u,D-d),n=N((d-D)/L,0,(U-u)/L);
    const inset=.002*Math.sign(count);
    // Blank render towards 学院路. Its openings come from villa-gables.js.
    if(v.road&&u===-a&&U===-a){
      roof.quad(P(u,lo,d),P(U,lo,D),P(U,hi,D),P(u,hi,d),n,solid,cream,undefined,[.64,.64,1,1]);
      return;
    }
    const s=col/4+inset,S=(col+count)/4-inset,y=lo===deck?.377:.002,Y=hi===deck?.373:.56;
    home.quad(P(u,lo,d),P(U,lo,D),P(U,hi,D),P(u,hi,d),n,
      [[s,y],[S,y],[S,Y],[s,Y]],cream,wallSeed(seed,index++),lo===deck?[.91,.91,.95,.95]:[.64,.64,1,1]);
  }
  wall(-a,-b,-a,.4,base,eave,2,2);
  wall(-a,.4,-a,f,base,deck,2);
  // The longest wall looks west down the gap between villas. Move the
  // door to the garden wall opposite its gate.
  wall(-a,f,k,f,base,deck,3,-1.82);
  if(closed){
    // The five deep pale additions have a window wall on both exposed
    // sides. Crop the four-light casement on the sheet above the door
    // row, clear of the top-floor arch. Keep a single room ID round the
    // corner so the two windows light together after sunset.
    const uv=[[.533,.199],[.717,.199],[.717,.346],[.533,.346]],id=wallSeed(seed,index++);
    const glass=(u,d,U,D,n)=>home.quad(P(u,deck,d),P(U,deck,D),P(U,eave,D),P(u,eave,d),
      n,uv,cream,id,[.98,.98,.8,.8]);
    glass(-a,.4,-a,edge,N(-1,0,0));
    glass(-a,edge,k,edge,N(0,0,1));
    // Face the blank jamb outwards. The other side of this atlas cell
    // has a condenser that would stick halfway through the sunroom.
    wall(k,f,k,b,base,eave,4,-1);
  }else{
    wall(-a,.4,k,.4,deck,eave,1,2);
    wall(k,.4,k,b,base,eave,2,2);
  }
  wall(k,b,a,b,base,eave,2);
  wall(a,b,a,-b,base,eave,2,3);
  wall(a,-b,-a,-b,base,eave,2,3);
  // A single capped surface combines the low parapet and terrace floor.
  // 九街 has separate ironwork and a projecting deck at floor height.
  // A closed room needs only the exposed underside over the lower wall.
  const near=closed?edge:.4;
  roof.quad(P(-a,deck,near),P(k,deck,near),P(k,deck,f),P(-a,deck,f),[0,closed?-1:1,0],
    solid,closed?trim:lin('#dabfa0'),undefined,[.66,.66,.97,.97]);
  if(p.cover==='open')return;
  const pitch=tile?.183:.061;
  const far=closed?6.25:({white:4.58,glass:4.05,clay:2.86})[p.cover]+.188*(p.variant%4);
  // The top seam of the light shade meets the eastern soffit edge.
  // Share both vertices with it, keeping the underside normals on this
  // double-sided sheet. The outer corners follow the full shade depth.
  const end=closed?eave:eave-.412-pitch*(far-.415),l=closed?-a-.065:-a+.241;
  const slope=(eave-end)/(far-rim[4][2]);
  const n=N(0,-1,-slope).map(c=>c/Math.hypot(1,slope));
  const j=roof.nv;
  for(const u of [l,closed?rim[4][0]:k])roof.v(...P(u,end,far),...n,.15,.15,...shade);
  roof.tri(start+5,start+4,j+1,start+5,j+1,j);
}
