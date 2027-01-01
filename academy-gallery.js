import {clippedHedge} from './street-hedge.js';
import {hydrant} from './lakeview-verges.js';

import {X,Z,hi,endX,start,angle,position,galleryPair,tileEdge} from './academy-entrance-plan.js';
export {galleryPair};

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
    const [x,z]=tileEdge(s,i,d,south);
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

function southFittings({box,ground,buf,lin},top){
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
  // CA 01:49–01:52 and the 2025 Open Day view. Centre the tapered
  // fittings on the straight beams, not on the arc outside each chord.
  const rim=lin('#625d55'),face=lin('#f8eccf'),uv=[[0,0],[1,0],[1,1],[0,1]];
  for(let i=1;i<6;i++){
    const [[a,b]]=galleryPair(-1,i,true),[[c,d]]=galleryPair(-1,i+1,true);
    const x=(a+c)/2,z=(b+d)/2,B=buf('white',x,z);
    const p=(j,r=.047,h=-.089)=>[x+r*Math.cos(j*Math.PI/3),top+h,z+r*Math.sin(j*Math.PI/3)];
    for(let j=0;j<6;j++){
      const t=(j+.5)*Math.PI/3;
      B.quad(p(j,.078,0),p(j+1,.078,0),p(j+1),p(j),
        [.957*Math.cos(t),-.289,.957*Math.sin(t)],uv,rim);
    }
    for(const j of [1,4])B.quad(p(j-1),p(j),p(j+1),p(j+2),[0,-1,0],uv,face);
  }
}

// Rednote lawn photograph, looking toward the three-storey block.
// Keep the middle of the walk open between the two rows of posts.
export function lawnArcade(W,top,creeper){
  const rnd=W.rng(136),uv=[[0,0],[1,0],[1,1],[0,1]];
  const bark=W.lin('#67553e'),wire=W.lin('#524d47'),green=[.76,.93,.68];
  const runner=(j,h)=>{
    const [x,z]=position(1,j,-.19,true);
    return [x,top+h,z];
  };
  for(let i=0;i<6;i++){
    const [[a,b]]=galleryPair(1,i,true),[[c,d]]=galleryPair(1,i+1,true);
    const [x,z]=position(1,i+.5,2.66,true),y=W.ground(x,z)+.224;
    W.cyl('plain',x,y,z,.142,.344,'#9e4232',8,.204);
    W.cyl('plain',x,y+.322,z,.217,.054,'#b95740',8);
    W.solid(x,z,.42,.42);
    creeper(W,x,y+.339,z,.311,.637+rnd()*.19,.31,rnd);
    const u=(a+c)/2,v=(b+d)/2,r=Math.atan2(b-d,c-a);
    const nx=Math.sin(r),nz=Math.cos(r),normal=[nx,0,nz];
    const B=W.buf('white',u,v),leaves=W.mats?.academyVine&&W.buf('academyVine',u,v);
    // One fine line dips just below the beam. A second, woody runner
    // follows the coping, with short leafy drops over the lawn face.
    const edge=(t,h,depth)=>[a+(c-a)*t+depth*nx,top+h,b+(d-b)*t+depth*nz];
    const cable=(t,h)=>edge(t,.045-.43*t*(1-t)+h,.178);
    for(let j=0;j<4;j++){
      const l=j/4,k=(j+1)/4;
      B.quad(cable(l,0),cable(k,0),cable(k,.019),cable(l,.019),normal,uv,wire);
    }
    B.quad(runner(i,.338),runner(i+1,.338),runner(i+1,.38),runner(i,.38),normal,uv,bark);
    if(i%2===1){
      W.box('white',u,top+.145,v,.254,.319,.461,'#e8e3d9',r);
      W.box('metal',u,top+.219,v,.146,.129,.474,'#77756c',r);
      // Grow a narrow spiral from the tiled foot, staying just outside
      // the 231 mm radius shaft. Reverse the winding at the middle pier.
      const y0=W.ground(a,b)+.224,turn=i===3?-1:1;
      const stem=(j,w)=>{
        if(j===10){
          const [x,h,z]=runner(i,.36);
          return [x+.24*w*nz,h,z-.24*w*nx];
        }
        const angle=r+turn*(j-10)*.56+w;
        return [a+.243*Math.sin(angle),y0+(top+.36-y0)*j/10,b+.243*Math.cos(angle)];
      };
      for(let j=0;j<10;j++){
        const angle=r+turn*(j-9.5)*.56;
        B.quad(stem(j,-.065),stem(j,.065),stem(j+1,.065),stem(j+1,-.065),
          [Math.sin(angle),0,Math.cos(angle)],uv,bark);
      }
      if(leaves)for(const j of [3,8]){
        const [x,h,z]=stem(j,0),dx=(x-a)/.243,dz=(z-b)/.243;
        const tip=(w,y)=>[x+dz*w,h+y,z-dx*w];
        leaves.quad(tip(-.11,-.39),tip(.13,-.39),tip(.09,.15),tip(-.11,.15),
          [dx,0,dz],uv,green);
      }
    }
    if(!leaves)continue;
    for(const t of i%2?[.14,.64,.83]:[.15,.29,.74]){
      const H=.46+rnd()*.68,h=.36+.27*H;
      const leaf=(w,h)=>edge(t+w,h,.206);
      leaves.quad(leaf(-.044,h-H),leaf(.05,h-H),leaf(.044,h),leaf(-.05,h),
        normal,uv,green);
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
