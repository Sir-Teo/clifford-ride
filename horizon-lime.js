// The pale garden walk as seen from inside the Tianhu bend.
// See docs/horizon-lime.md for the visible extent and estimates.
import {branch,join,span,steps,sideRise,point as p,half,depth,rise,separation,postsAt} from './horizon-lime-plan.js';
import {cuiyiHydrant} from './cuiyi-east.js';
const up=[0,1,0],uv=[[0,0],[1,0],[1,1],[0,1]];
const rim=[.455,.399,.336],line=[.263,.221,.168],stone=[.748,.782,.784];
const tip=(ground,[x,z],h)=>[x,ground(x,z)+h,z];

function paving({ground,buf}){
  const tile=buf('pave',...p(0,11)),edge=buf('plain',...p(0,11));
  const pt=(u,d,h=0)=>tip(ground,p(u,d),rise(u,d)+h);
  const cols=[-half,-half+.186,-1.65,0,1.65,half-.186,half];
  const bars=[9.057,15.236,21.421,27.637];
  const stops=[2.256,postsAt,4.5,9.5,join-span,join+span,depth-7,depth-1.6,
    ...bars.flatMap(d=>[d,d+.131]),depth].sort((a,b)=>a-b);
  const skirt=(a,b)=>{
    const dx=b[0]-a[0],dz=b[2]-a[2],n=Math.hypot(dx,dz);
    const low=([x,y,z])=>[x,y-.394,z];
    edge.quad(a,b,low(b),low(a),[dz/n,0,-dx/n],uv,line);
  };
  // Reuse the surveyed cross-section at each shared row of pavers.
  let row=cols.map(u=>pt(u,stops[0]));
  for(let i=1;i<stops.length;i++){
    const a=stops[i-1],b=stops[i],n=Math.ceil((b-a)/.88);
    for(let j=0;j<n;j++){
      const d=a+(b-a)*j/n,D=a+(b-a)*(j+1)/n;
      const link=a>=join-span&&a<join+span,next=cols.map(u=>pt(u,D));
      for(let k=1;k<cols.length;k++){
        const l=cols[k-1],r=cols[k],q=[[l,d],[r,d],[r,D],[l,D]];
        const c=bars.includes(a)?line:k===1||k===6&&!link?rim:stone;
        tile.quad(row[k-1],row[k],next[k],next[k-1],up,q.map(([u,d])=>[(u+d)*.303,(d-u)*.303]),c);
        if(D===depth)skirt(next[k-1],next[k]);
      }
      skirt(row[0],next[0]);
      if(!link)skirt(next[6],row[6]);
      row=next;
    }
  }
  // The diagonal pavers continue through both square inspection covers.
  for(const m of [5.819,7.621]){
    const ring=w=>[-1,1].flatMap(i=>[pt(2.749-i*w,m+i*w,.012),pt(2.749+i*w,m+i*w,.012)]);
    const outer=ring(.48),inner=ring(.454);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      edge.quad(outer[j],outer[i],inner[i],inner[j],up,uv,line);
    }
  }
  const side=t=>[-span,.122-span,span-.122,span].map(l=>tip(ground,branch(t,l),sideRise(t)));
  row=side(0);
  for(let i=1;i<=steps;i++){
    const next=side(i/steps);
    for(let j=1;j<4;j++){
      const q=[row[j-1],next[j-1],next[j],row[j]];
      tile.quad(...q,up,q.map(([x,,z])=>[(x-1280)*.493,(z-384)*.493]),j===2?stone:rim);
    }
    skirt(next[0],row[0]);
    skirt(row[3],next[3]);
    row=next;
  }
}

function light({ground,beam,V,solid,cyl},u,d){
  const [x,z]=p(u,d),[X,Z]=p(u-.538,d),y=ground(x,z),black='#252b2a';
  solid(x,z,.124,.121);
  cyl('metal',x,y-.046,z,.049,3.236,black,8,.034);
  cyl('metal',x,y-.04,z,.077,.473,black,8,.068);
  cyl('metal',x,y+3.188,z,.067,.148,black,8,.016);
  const bend=(u0,h,u1,H)=>beam('metal',V(u0?X:x,y+h,u0?Z:z),V(u1?X:x,y+H,u1?Z:z),.033,.037,black);
  bend(0,3.057,1,3.057);
  bend(0,3.199,1,3.057);
  bend(1,3.057,1,2.829);
  cyl('metal',X,y+2.712,Z,.254,.14,black,10,.111);
  cyl('metal',X,y+2.667,Z,.281,.056,black,10,.262);
  cyl('shoreLens',X,y+2.419,Z,.113,.254,'#f8e7bb',10,.209);
  cyl('metal',X,y+2.371,Z,.053,.057,black,8,.117);
}

// Small red clusters hang on the lower limbs above the cord.
// Build the twigs back to the planted trunk, leaving the paving clear.
function flowers({ground,V,beam,buf},a,d){
  const [x,z]=p(a,d),base=ground(x,z),leaf=buf('metal',x,z);
  const trunk=V(x,base+1.94,z),tone='#71604a';
  const petal=(q,t,H,w,c)=>{
    const A=Math.cos(t),B=Math.sin(t);
    const v=(u,y,f)=>[q.x+w*u*A+f*B,q.y-H*y,q.z+w*u*B-f*A];
    leaf.quad(v(0,0,0),v(-1,.4,w),v(.05,1,w*1.63),v(1,.45,w),[-B,0,A],uv,c);
  };
  for(let j=0;j<4;j++){
    const [X,Z]=p(a-1.718+j*1.074,d-1.249-.487*Math.cos(j*2.37));
    const tip=V(X,base+3.37+.371*Math.sin(j*2.732),Z);
    const fork=trunk.clone().lerp(tip,.522);
    fork.y+=.334;
    beam('plain',trunk,fork,.071,.078,tone);
    beam('plain',fork,tip,.039,.046,tone);
    for(let i=0;i<3;i++){
      const v=V(X+.402*Math.cos(i*2.035),tip.y-.272-.171*i,Z+.371*Math.sin(i*2.035));
      beam('plain',tip,v,.019,.022,tone);
      for(let k=0;k<6;k++){
        const t=k*2.399+i;
        petal(tip.clone().lerp(v,.286+.084*k),t,.223,.094,k%2?[.13,.239,.053]:[.08,.218,.06]);
        petal(v,t,.164+k*.036,.055+k*.004,k%3?[.759,.091,.053]:[.971,.221,.052]);
      }
    }
  }
}

function beds(W){
  const {box,ground,cyl,beam,walls,V,solid}=W,items=[];
  const [x,z]=p(0,0),[X,Z]=p(1,0),yaw=Math.atan2(z-Z,X-x);
  const plant=(a,d,k,s,c)=>{
    const [x,z]=p(a,d);
    items.push({x,z,k,s,azimuth:a*d,c});
  };
  const hedge=(u,d,v,D,c,s=.741)=>{
    const n=Math.ceil(Math.hypot(v-u,D-d)/.563);
    for(let i=0;i<=n;i++)plant(u+(v-u)*i/n,d+(D-d)*i/n,2,s,c);
  };
  const lime=[3.45,2.72,.621],leaf=[.231,.443,.118];
  hedge(-8.282,4.486,-4.676,4.478,lime);
  hedge(-4.428,4.895,-4.681,11.331,lime);
  hedge(4.131,9.934,4.299,14.833,leaf);
  hedge(4.231,18.494,4.337,26.879,leaf);
  hedge(-4.53,13.07,-4.132,26.376,leaf);
  hedge(5.552,12.863,8.761,10.762,leaf);
  for(const [a,d,s] of [[-7.187,10.54,1.413],[-8.747,19.381,1.151],
    [5.047,12.432,.932],[5.278,18.514,1.087],[8.255,8.913,1.047]])plant(a,d,0,s);
  for(const [a,d,s]of [[-5.69,9.872,.532],[-6.068,13.836,.49],[7.77,10.041,.39]])plant(a,d,1,s);

  const put=(a,d,y,w,h,l,c,m='plain')=>{
    const [x,z]=p(a,d);
    box(m,x,y,z,w,h,l,c,yaw);
  };
  flowers(W,8.255,8.913);
  // A projecting cap and short return on either side of the distant gap.
  for(const s of [-1,1]){
    const a=s*4.136,d=31.776,[x,z]=p(a,d),y=ground(x,z);
    for(const [h,w,H,c] of [[-.21,.834,.874,'#c9c3b5'],[.662,.689,1.842,'#ebeae2'],
      [2.504,.833,.131,'#c5bfad'],[2.635,.887,.083,'#f7f3ec'],[2.717,.808,.081,'#dbd4c7']])
      put(a,d,y+h,w,H,w,c);
    put(a+1.455*s,d,y-.334,2.249,1.458,.266,'#d9d5cc');
    put(a+1.455*s,d,y+1.106,2.305,.091,.323,'#ecece3');
    solid(x,z,.86,.86,yaw);
    walls.push([...p(a,d),...p(a+2.58*s,d)]);
    hedge(a,30.433,a+s*2.432,30.415,leaf,.829);
  }
  // The cord follows the grass, leaving all four gaps between the
  // removable posts open. There are two black bags at the other edge.
  const rope=(d,y)=>{const [x,z]=p(3.739,d);return V(x,ground(x,z)+y,z)};
  for(const d of [4.468,8.71]){
    const {x,y,z}=rope(d,0);
    solid(x,z,.09,.09);
    cyl('plain',x,y-.09,z,.055,.682,'#775134',7,.041);
  }
  for(let j=0;j<6;j++){
    const t=i=>rope(4.468+i*.707,.427-.0172*i*(6-i));
    beam('metal',t(j),t(j+1),.017,.016,'#735640');
  }
  for(const [a,d]of [[-3.907,4.389],[-4.381,4.161]]){
    const [x,z]=p(a,d),y=ground(x,z);
    solid(x,z,.411,.438);
    cyl('plain',x,y-.03,z,.211,.315,'#242320',7,.265);
    cyl('plain',x,y+.284,z,.265,.191,'#2f302d',7,.084);
    cyl('plain',x,y+.475,z,.063,.064,'#231e22',6,.096);
  }
  const [a,b]=p(7.043,6.594),h=ground(a,b)+.014;
  cyl('plain',a,h,b,.385,.036,'#403931',16);
  cyl('metal',a,h+.035,b,.338,.012,'#625345',16);
  cuiyiHydrant(W,...p(11.592,6.845));
  light(W,4.171,6.396);
  light(W,4.227,22.492);
  return items;
}
export function limeGarden(W,post){
  paving(W);
  for(let j=-2;j<=2;j++){
    const u=j*separation,[x,z]=p(u,postsAt);
    post(W,x,W.ground(x,z)+rise(u,postsAt),z);
  }
  return beds(W);
}
