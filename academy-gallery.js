import {clippedHedge} from './street-hedge.js';
import {hydrant} from './lakeview-verges.js';

// The Lower Elementary front is closer to the lawn. Its two walks
// return into the side bays, leaving the middle approach at grade.
const X=307.65,Z=-152.45,hi=1.205;
const lo=(s,south)=>south?.44:s<0?.4:.422;
const endX=south=>south?7.26:7.92;
const start=south=>south?19.55:21.14;
const angle=(s,i,south)=>lo(s,south)+(hi-lo(s,south))*i/6;
const position=(s,i,d,south)=>{
  const a=angle(s,i,south);
  return [X+s*(23.81+d)*Math.cos(a),Z+(south?20.96+d:-23.42-d)*Math.sin(a)];
};
export const galleryPair=(s,i,south)=>[0,2.7].map(d=>position(s,i,d,south));

// Smooth the step over a single stride. On the last metre, join the
// elliptical run to the same 36 tile courses that cross the porch.
export function galleryLift(dx,v,south){
  const u=Math.abs(dx);
  if(v<8||v>26||u>26||south&&u<endX(south)-.2)return;
  const R=south?20.96:23.42;
  const a=Math.min(hi,Math.atan2(v*25.16,u*(R+1.35))),c=Math.cos(a),s=Math.sin(a);
  const d=(u-23.81*c)*c+(v-R*s)*s;
  // Each edge meets the rectangular entrance at a different angle.
  const join=(offset,lip,sign)=>{
    const end=(23.81+offset)*Math.cos(hi);
    if(u>=end)return sign*(d-offset);
    const t=Math.min(1,(end-u)/(end-endX(south)));
    return sign*(v-((R+offset)*Math.sin(hi)*(1-t)+lip*t));
  };
  const front=angle(dx,-.125,south),p=Math.cos(front),q=Math.sin(front);
  const gap=Math.min(join(-.41,start(south),1),join(3.11,start(south)+3.96,-1),
    v*p-u*q+(23.81-R)*p*q,south?u-endX(south):Infinity);
  if(gap>-.2)return .116+.108*Math.min(1,.5+gap/.4);
}

export function galleryTiles(W,s,south){
  const B=W.buf(W.mats?.northTile?'northTile':'plain',X,Z);
  const tint=W.lin('#f8efe3'),up=[0,1,0];
  const widths=[-.41,0,.49,1.35,2.21,2.7,3.11];
  const sections=[-.125];
  for(let i=0;i<6;i++){
    sections.push(i,i+.158);
    if(!south)sections.push(i+.5);
    sections.push(i+.842);
  }
  sections.push(6,7);
  const point=(i,d)=>{
    const [x,z]=i===7?[X+s*endX(south),Z+(south?1:-1)*(start(south)+(d+.41)*1.125)]
      :position(s,i,d,south);
    return [x,W.ground(x,z)+.224,z];
  };
  const light=(i,j)=>{
    const edge=Math.abs(j-3),post=i%1===0&&i!==7;
    if(post&&edge>=2)return edge===2?.19:.63;
    return (edge===3?.98:edge===2?.71:.82)*(post?.78:1);
  };
  function lip(a,b,side){
    const dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz);
    const drop=([x,y,z])=>[x,y-.128,z];
    const t=l/.66;
    B.quad(a,b,drop(b),drop(a),[-side*dz/l,0,side*dx/l],
      [[0,1/6],[t,1/6],[t,0],[0,0]],tint,undefined,[.9,.9,.32,.32]);
  }
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1],b=sections[i];
    for(let j=1;j<widths.length;j++){
      const p=point(a,widths[j-1]),q=point(b,widths[j-1]),r=point(b,widths[j]),t=point(a,widths[j]);
      const uv=[p,q,r,t].map(([x,,z])=>[(x-X)/.66,(z+173.59)/.66]);
      B.quad(p,q,r,t,up,uv,tint,undefined,[light(a,j-1),light(b,j-1),light(b,j),light(a,j)]);
      const side=south?s:-s;
      if(i===1)lip(t,p,side);
      if(j===1)lip(p,q,side);
      if(j===widths.length-1)lip(r,t,side);
      if(south&&b===7)lip(q,r,side);
    }
  }
}

// The pass along the west arc shows a stepped end beam, a dark fitting
// on top and a pale hanging unit farther along the row (00:08.97–10.54).
export function galleryFittings(W,top){
  southFittings(W,top);
  const {box}=W;
  const [a,b]=galleryPair(-1,0),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
  const cream='#f2ede0',iron='#34343a';
  const end=(u,h,v,w,H,d,c,tilt=0,turn=0)=>
    box('white',x+u*Math.cos(.4)-v*Math.sin(.4),top+h,z+u*Math.sin(.4)+v*Math.cos(.4),
      w,H,d,c,turn-.4,tilt);
  end(0,-.019,.156,3.25,.296,.26,cream);
  end(0,.277,.146,3.29,.046,.17,'#aca896');
  end(0,.323,.127,3.344,.139,.47,cream);
  end(0,.067,.303,.269,.124,.058,'#928c7f');
  end(0,.082,.348,.213,.082,.049,'#f9e8be',-.27);
  end(1.34,.462,.125,.271,.035,.24,iron);
  for(const s of [-1,1])end(1.34+s*.139,.482,.111,.027,.263,.064,iron);
  end(1.34,.539,.154,.35,.316,.16,iron,.53,-.29);
  end(1.367,.584,.078,.279,.246,.018,'#b3b7af',.53,-.29);
  for(let i=0;i<4;i++)end(1.254+i*.048,.568,.217+i*.014,.026,.229,.035,'#16181f',.53,-.29);

  const [[X,Z]]=galleryPair(-1,4),r=Math.PI/2-angle(-1,4);
  const fixture=(u,h,v,w,H,d,c,roll=0)=>
    box('white',X+u*Math.cos(r)+v*Math.sin(r),top+h,Z-u*Math.sin(r)+v*Math.cos(r),
      w,H,d,c,r,0,roll);
  fixture(0,-1.014,.226,.127,.672,.064,'#afa490');
  fixture(0,-1.023,.326,.26,.628,.153,cream);
  fixture(0,-.985,.406,.202,.544,.013,'#ccc4b4');
  for(let i=0;i<11;i++)fixture(0,-.969+i*.049,.416,.174,.012,.006,'#908977');
  fixture(.061,-.407,.258,.018,.411,.017,'#786e65');
  for(const s of [-1,1])fixture(s*.053,-1.153,.305,.015,.14,.014,iron,-.28*s);
  fixture(0,-1.158,.305,.079,.016,.014,iron);
}

function southFittings({box,ground},top){
  // A narrow return beneath the Elementary roof picks up each outer
  // rail. The inner rails already meet the square piers at the front.
  const cap=ground(X,-132.36)+.13+4.49;
  for(const s of [-1,1]){
    const [,[,z]]=galleryPair(s,6,true);
    box('white',X+s*7.79,top+.016,z,.43,cap-top,.47,'#ded8c9');
  }
  // CA 01:44.60. A projecting upper course and a small fitting sit on
  // the exposed end beam in front of the first palm.
  const [[x,z],[u,v]]=galleryPair(-1,0,true);
  const front=(h,d,w,H,D,c)=>box('white',(x+u)/2-d*Math.sin(.44),top+h,
    (z+v)/2-d*Math.cos(.44),w,H,D,c,.44);
  front(.022,.089,3.23,.288,.258,'#efe9dd');
  front(.31,.081,3.26,.045,.271,'#98917f');
  front(.355,.068,3.33,.105,.384,'#eee7d7');
  front(.061,.265,.25,.164,.102,'#898578');
  front(.085,.327,.21,.109,.033,'#f5e6cc');
  // The low reverse view also shows dark points under the west beam.
  for(let i=1;i<6;i++){
    const [[x,z]]=galleryPair(-1,i+.53,true);
    box('white',x,top-.064,z,.125,.082,.125,'#544e42');
    box('white',x,top-.089,z,.086,.027,.086,'#f8eccf');
  }
}

// Rednote lawn photograph, looking toward the three-storey block.
// Keep the middle of the walk open between the two rows of posts.
export function lawnArcade(W,top,creeper){
  const rnd=W.rng(136);
  for(let i=0;i<6;i++){
    const [[a,b]]=galleryPair(1,i,true),[[c,d]]=galleryPair(1,i+1,true);
    const [x,z]=position(1,i+.5,2.66,true),y=W.ground(x,z)+.224;
    W.cyl('plain',x,y,z,.142,.344,'#9e4232',8,.204);
    W.cyl('plain',x,y+.322,z,.217,.054,'#b95740',8);
    W.solid(x,z,.42,.42);
    creeper(W,x,y+.339,z,.311,.637+rnd()*.19,.31,rnd);
    const u=(a+c)/2,v=(b+d)/2,r=Math.atan2(b-d,c-a);
    if(i%2===1){
      W.box('white',u,top+.054,v,.254,.259,.419,'#e8e3d9',r);
      W.box('metal',u,top+.105,v,.146,.129,.432,'#77756c',r);
    }
    // The beam itself is visible between isolated trailing stems.
    if(!W.mats?.academyVine)continue;
    const B=W.buf('academyVine',u,v);
    for(const t of [.15,.29,.74]){
      const p=a+(c-a)*t,q=b+(d-b)*t,h=top+.43,H=h-.49-rnd()*.66;
      const leaf=(w,Y)=>[p+w*Math.cos(r)+.206*Math.sin(r),Y,q-w*Math.sin(r)+.206*Math.cos(r)];
      B.quad(leaf(-.125,H),leaf(.147,H),leaf(.125,h),leaf(-.147,h),
        [Math.sin(r),0,Math.cos(r)],[[0,0],[1,0],[1,1],[0,1]],[.76,.93,.68]);
    }
  }
  hydrant(W,325.72,-133.39,.116);
  // Low return round the exposed roots, inside the rotated turf bed.
  const rim=x=>-130.53-.33*(x-328.45)**2;
  clippedHedge(W,rim,326.6,329.96,.57,.565,[.88,1.12,.53],.13,true);
  for(let i=0;i<3;i++){
    const x=326.6+i*1.12,dz=rim(x+1.12)-rim(x);
    W.solid(x+.56,rim(x)+dz*.5,Math.hypot(1.12,dz),.51,Math.atan2(-dz,1.12));
  }
}
