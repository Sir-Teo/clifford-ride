import {gardenStones} from './qingyi-garden-bed.js';
// A small play tower in the walled lawn between 青怡六街 and 七街.
// The five camera rays and the obstructed areas are in docs/qingyi-play.md.
const X=-184.53,Z=-288.16,red='#b3302e',blue='#2182be',yellow='#ffc13b',iron='#323534';
const up=[0,1,0],uv=[[0,0],[0,1],[1,1],[1,0]];
const pad=.071;

export function gardenPlayLift(x,z){
  if(x< -200)return gardenStones(x,z);
  const a=Math.abs(x-X),b=Math.abs(z-Z+.35);
  return a<=4.02&&b<=5.12&&a+b<=8.17?pad:0;
}

function matting({ground,buf,lin}){
  // Clip the corners of the rubber edge and follow the existing east
  // slope of the lawn. Keep the same outline under the rider.
  const stone=lin('#d2c5a9'),tiles=['#b0b17a','#adac74','#c1bd92','#bcb88e'].map(lin);
  const p=(a,b,h=pad)=>[X+a,ground(X+a,Z+b-.35)+h,Z+b-.35];
  const batch=buf('pave',X,Z);
  const emit=(points,col,normal=up)=>batch.quad(...points,normal,points.map(([x,,z])=>[x*.61,z*.61]),col);
  for(let j=0;j<10;j++){
    const a=(j-5)*.97,b=a+.97;
    const half=t=>3.75-.76*Math.max(0,(Math.abs(t)-3.88)/.97);
    const u=half(a),v=half(b);
    for(let k=0;k<8;k++){
      const s=(k-4)*.25,t=s+.25;
      emit([p(s*u,a),p(s*v,b),p(t*v,b),p(t*u,a)],tiles[((j+k)%2)+(j<2||j>7||k<2||k>5?2:0)]);
    }
  }
  const outline=(w,d,r)=>{
    const h=d-.97;
    return [[-w+r,-d],[w-r,-d],[w,-h],[w,h],[w-r,d],[-w+r,d],[-w,h],[-w,-h]];
  };
  const outer=outline(4.02,5.12,.97),inner=outline(3.75,4.85,.76);
  for(let i=0;i<outer.length;i++){
    const j=(i+1)%outer.length,a=outer[i],b=outer[j],u=inner[i],v=inner[j];
    const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);
    const n=Math.ceil(L/.81);
    const between=([x,z],[A,B],t)=>[x+(A-x)*t,z+(B-z)*t];
    for(let k=0;k<n;k++){
      const c=between(a,b,k/n),e=between(a,b,(k+1)/n);
      const l=between(u,v,k/n),r=between(u,v,(k+1)/n);
      emit([p(...c),p(...e),p(...r),p(...l)],stone);
      emit([p(...c),p(...e),p(...e,-.044),p(...c,-.044)],stone,[dz/L,0,-dx/L]);
    }
  }
}

function canopy({cyl,ball,buf,lin},h){
  // Eight radial ribs under a curved yellow cap. The short return at
  // the eave is visible from the street below the crown.
  const batch=buf('metal',X,Z),skin=['#ed9d20','#f9b92c',yellow,'#ffd555'].map(lin);
  const edges=[[1.025,2.53],[1.04,2.614],[.928,2.764],[.65,2.97],[.312,3.106],[.076,3.16]];
  const p=([r,y],a)=>[X+r*Math.cos(a),h+y,Z+r*Math.sin(a)];
  for(let j=0;j<24;j++){
    const a=j*Math.PI/12,b=a+Math.PI/12,t=(a+b)/2;
    for(let i=1;i<edges.length;i++){
      const s=edges[i-1],e=edges[i],dr=s[0]-e[0],dy=e[1]-s[1],l=Math.hypot(dr,dy);
      const n=[dy*Math.cos(t)/l,dr/l,dy*Math.sin(t)/l];
      batch.quad(p(s,a),p(e,a),p(e,b),p(s,b),n,uv,skin[i===1?0:j%3===0?1:i===5?3:2]);
    }
    // Two sectors share a centre vertex. Close the underside so the
    // bright inside of the yellow cap cannot show through the hub.
    if(j%2===0)batch.quad([X,h+2.53,Z],p(edges[0],a),p(edges[0],b),
      p(edges[0],a+Math.PI/6),[0,-1,0],uv,skin[0]);
  }
  cyl('metal',X,h+3.131,Z,.087,.077,'#e29921',12);
  ball('metal',X,h+3.207,Z,.086,yellow,.76);
}

function chute(W,h){
  const {ground,box,buf,lin,solid}=W;
  // A single bent shell. Adjacent sections share the same edge even
  // where the top lip curls down at the foot of the chute.
  const steps=[.588,.851,1.147,1.609,2.18,2.62,2.933,3.192,3.481];
  const heights=[1.252,1.226,1.108,.841,.534,.331,.235,.198,.185];
  const lift=ground(X,Z-3.481)+pad-h;
  const mesh=buf('metal',X,Z),bed=lin(blue),rim=lin('#329ace'),edge=lin('#1a6faa');
  function section(i){
    const y=h+heights[i]+lift*i/8,z=Z-steps[i];
    const lip=.268-.087*Math.max(0,(i-5)/3);
    const side=s=>[[.312,.044],[.321,lip-.025],[.338,lip],[.369,lip],
      [.383,lip-.017],[.383,-.014],[.352,-.044]].map(([x,d])=>[X+s*x,y+d,z]);
    return [...side(-1).reverse(),...side(1)];
  }
  let prev=section(0);
  for(let i=1;i<steps.length;i++){
    const row=section(i);
    for(let j=0;j<row.length;j++){
      const k=(j+1)%row.length,a=prev[j],b=prev[k];
      const dx=b[0]-a[0],dy=b[1]-a[1],dz=steps[i]-steps[i-1];
      const slope=(row[j][1]+row[k][1]-a[1]-b[1])/(2*dz);
      const l=Math.hypot(dy,dx,dx*slope),t=Math.abs(j-6);
      mesh.quad(a,b,row[k],row[j],[-dy/l,dx/l,dx*slope/l],uv,t===0?bed:t<5?rim:edge);
    }
    if(i===1||i===8){
      const face=i===1?prev:row,n=[0,0,i===1?1:-1];
      // Reverse the lower cap and mirror the two sides so the outside
      // of each end has outward-facing normals.
      const pt=j=>face[i===1?j:13-j];
      mesh.quad(pt(0),pt(13),pt(7),pt(6),n,uv,edge);
      for(const side of [[0,1,2,3,4,5,6],[13,12,11,10,9,8,7]]){
        const cap=(...indices)=>{
          if(side[0])indices.reverse();
          return indices.map(j=>pt(side[j]));
        };
        mesh.quad(...cap(0,6,5,1),n,uv,edge);
        mesh.quad(...cap(1,5,4,2),n,uv,edge);
        mesh.tri(...cap(2,4,3).map(p=>mesh.v(...p,...n,0,0,...rim)));
      }
    }
    prev=row;
  }
  for(const s of [-1,1])box('metal',X+s*.283,h-.022,Z-2.912,.063,.249,.082,iron);
  solid(X,Z-2.04,.776,2.901);
}

function playTower(W){
  const {box,cyl,beam,V,solid,ground}=W;
  const h=ground(X,Z)+pad;
  const p=(x,y,z)=>V(X+x,h+y,Z+z);
  const post=(x,y,z,r,l,c)=>cyl('metal',X+x,h+y,Z+z,r,l,c,r<.03?6:8);
  box('metal',X,h+1.13,Z,1.212,.133,1.22,'#395b69');
  for(const side of [-1,1]){
    for(const x of [-.551,.551]){
      const z=side*.548;
      post(x,-.08,z,.055,2.671,red);
      for(const y of [.053,1.091,1.978,2.435])post(x,y,z,.068,.062,'#982f28');
    }
    const x=.553*side,rail=side<0?yellow:red;
    box('metal',X+x,h+1.241,Z,.067,.79,.889,side>0?'#37984c':'#efa524');
    box('metal',X+x,h+1.994,Z,.083,.07,.957,side>0?'#52aa56':red);
    for(let j=-2;j<=2;j++){
      const z=Z+j*.15;
      box('metal',X+x+side*.037,h+1.363,z,.023,.526,.061,side>0?'#63b446':yellow);
    }
    // Rail returns above the two open sides of the landing.
    for(const z of [-.55,.55]){
      beam('metal',p(x,1.963,z),p(x*.693,1.874,z),.053,.05,red);
      post(x*.693,1.226,z,.023,.65,red);
    }
    // Short feet close the gap on the low end of the sloping lawn.
    post(side*.413,-.098,2.253,.042,.293,iron);
    beam('metal',p(side*.413,1.116,.55),p(side*.413,.12,2.341),.071,.114,red);
    beam('metal',p(side*.413,1.926,.6),p(side*.413,.951,2.302),.058,.061,rail);
    for(let j=0;j<7;j++)post(side*.413,1.108-j*.155,.628+j*.274,.024,.829,rail);
  }
  for(let j=1;j<=6;j++)box('metal',X,h+1.195-j*.168,Z+.466+j*.282,.792,.095,.308,'#b98040');
  solid(X,Z+.864,1.217,2.962);
  canopy(W,h);
  chute(W,h);
}

export function qingyiPlay(W){
  if(!W.D.avenuePalms||!W.D.qingyiBays)return;
  enclosure(W);
  matting(W);
  playTower(W);
}

// A low white wall with flared post caps and a dark iron infill. The
// bow at the entrance is built from short spans following the turn.
function enclosure({box,ground,solid,beam,V,buf,lin}){
  const tint=lin(iron);
  const cream='#e6e4d9',cap='#c4bfad',posts=[[-170.62,-293.2]];
  function row(x,z,n){
    const [a,b]=posts.at(-1);
    for(let j=1;j<=n;j++)posts.push([a+(x-a)*j/n,b+(z-b)*j/n]);
  }
  row(-171.12,-289.87,1);
  row(-171.08,-273.82,4);
  row(-171.28,-269.49,1);
  row(-171.99,-266.24,1);
  row(-173.62,-263.79,1);
  row(-176.53,-261.63,1);
  row(-176.53,-255.62,2);
  for(let i=1;i<posts.length;i++){
    const [a,b]=posts[i-1],[x,z]=posts[i],dx=x-a,dz=z-b;
    const d=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz),n=Math.round(d/.194);
    const g=ground(x,z);
    if(i<posts.length-1){
      box('plain',x,g-.073,z,.321,1.99,.324,cream,yaw);
      for(const [h,w,l,c] of [[1.845,.353,.068,cap],[1.91,.401,.084,cream],[1.994,.445,.077,cap],[2.071,.414,.034,cream]])
        box('plain',x,g+h,z,w,l,w,c,yaw);
    }
    const pt=(t,h)=>{
      const X=a+dx*t,Z=b+dz*t;
      return V(X,ground(X,Z)+h,Z);
    };
    for(const [h,w,l,c] of [[.16,.241,.484,cream],[.411,.273,.072,cap],[.527,.053,.046,iron],
      [1.496,.046,.04,iron],[1.722,.042,.043,iron]])
      beam(c===iron?'metal':'plain',pt(0,h),pt(1,h),w,l,c);
    for(let j=1;j<n;j++){
      const o=pt(j/n,.431);
      // Crossed ribbons keep the thin uprights readable along the
      // fence and across the garden, with no enclosed ends or backs.
      const face=(u,v,r)=>{
        const p=(s,h)=>[o.x+s*r*u,o.y+h,o.z+s*r*v];
        buf('metal',o.x,o.z).quad(p(-1,0),p(-1,1.389),p(1,1.389),p(1,0),[v,0,-u],uv,tint);
      };
      face(dx/d,dz/d,.013);
      face(dz/d,-dx/d,.0115);
    }
    solid((a+x)/2,(b+z)/2,.322,d,yaw);
  }
}

// Fitted foliage along the inside of the ironwork, behind the two cars.
// Fixed tints and angles leave the rest of the estate's seed unchanged.
export function playTrees(){
  const trees=[[-172.43,-274.86,1.09],[-175.69,-269.95,.95],[-174.52,-280.87,1.24],
    [-175.96,-292.75,1.04],[-187.55,-281.81,.89],[-190.93,-290.56,1.15]];
  const palms=[[-175.65,-264.96],[-174.37,-266.34],[-172.86,-269.45],[-174.41,-273.21]];
  return [...trees,...palms].map(([x,z,s],i)=>({
    x,z,s:s??(.724+.083*Math.sin(i)),k:s?0:1,azimuth:1.186*i,stretch:1.08+.18*Math.cos(i*3),
    c:[[.71,.839,.624],[.771,.894,.722],[.847,.931,.71]][i%3]
  }));
}
