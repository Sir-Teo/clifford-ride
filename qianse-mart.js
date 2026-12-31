import {carrier} from './garden-scooter.js';
import {martFinish} from './qianse-shopfront.js';
import {martFurniture} from './qianse-stoop.js';

// 绿怡东路. Distances along the front start at the north end. X is
// constrained by the mapped kerb, Z by the junction south of the shop.
const X=106.74,Z=-291.85,L=7.56,D=6.03;
export const martSite={x:X,z:Z,length:L,depth:D};

// The opening north of the shop is 1.70 m wide. Carry the street
// pavement into the grove to meet the western edge of the park walk.
const kerb=104.72,join=119.24,north=Z-1.7;
export const onMartLink=(x,z)=>x>=kerb&&x<=join&&z>=north&&z<Z;
const passage=(x,z,ground)=>ground(x,z)+.097+.14*Math.max(0,1-(x-kerb)/2.8);
const landingY=ground=>ground(X,Z)+.43;
const run=.315,rise=.158,toe=X-1.65-run-.175;
export function martFloor(x,z,ground){
  if(onMartLink(x,z))return passage(x,z,ground);
  if(x<toe||x>X||z<Z||z>Z+L)return;
  return landingY(ground)-rise*(x<toe+run?2:x<X-1.51?1:0);
}

function martPassage({buf,lin,ground,box,solid}){
  const batch=buf('pave',X,Z),up=[0,1,0];
  const edge=(x,z)=>[x,passage(x,z,ground),z];
  const strip=(x,a,b,c,tint)=>{
    const q=[edge(x,a),edge(x,b),edge(c,b),edge(c,a)];
    batch.quad(...q,up,q.map(([u,,v])=>[u*.71,v*.71]),lin(tint));
  };
  for(let i=0;i<16;i++){
    const x=kerb+i*(join-kerb)/16,c=kerb+(i+1)*(join-kerb)/16;
    strip(x,north,north+.098,c,'#978978');
    strip(x,north+.098,Z-.098,c,i%2?'#c2b29d':'#bdad99');
    strip(x,Z-.098,Z,c,'#978978');
  }
  // Four pale uprights and a dark open slatted top show over the
  // planter wall in both north views. Keep the bay open below.
  const x=109.54,z=-297.16,y=ground(x,z),stone='#c7c3b2';
  for(const s of [-1,1]){
    const a=x+s*1.19;
    for(const t of [-1,1]){
      const b=z+t*1.49;
      box('plain',a,y-.22,b,.239,2.62,.239,stone);
      solid(a,b,.239,.239);
    }
    box('plain',a,y+2.396,z,.28,.244,3.53,stone);
    box('plain',x,y+2.396,z+s*1.49,2.14,.244,.265,stone);
  }
  for(let i=-6;i<=6;i++)
    box('plain',x,y+2.64,z+.261*i,2.98,.116,.104,'#674d3f');
}

// Preserve the five bikes at the kerb. The photographed angle put
// the rear boxes in passing buses, so keep them almost parallel.
const scooters=[[.025,.031,.046],[.04,.21,.33],[.025,.156,.32],
  [.87,.64,.047],[.42,.036,.034]].map((c,i)=>({
    x:102.766+.009*Math.sin(i),z:Z+.43+i*1.99,k:5,s:.034+.025*Math.cos(i*2.53),c
  }));

export function martVerge(items){
  let stem=0,hedge=0;
  // Keep the original array order for the estate's seeded planting.
  for(const t of items){
    // One trunk straddled the planter wall. Keep the seeded trees
    // behind the tiles and the path clear of the rear condensers.
    if(t.k<=2&&t.x>105&&t.x<119&&t.z>=north-.76&&t.z<Z-.26){
      t.x=Math.max(106.59,t.x);
      t.z=Math.min(t.z,north-1.15-.11*Math.cos(t.x));
      continue;
    }
    if(t.k<=2&&Math.abs(t.x-109.54)<1.95&&Math.abs(t.z+297.16)<2.05){
      t.x=111.82;
      continue;
    }
    if(t.x<103.2||t.x>113.8||t.z<Z-1.25||t.z>Z+14.2||t.k>3)continue;
    if(t.k===2){
      const i=hedge++;
      t.x=108.1+1.23*(i%5);
      t.z=Z+9.8+Math.floor(i/5)*1.14;
    }else if(t.k===3){
      t.x=104.56;t.z=Z+14.74;
    }else{
      const poses=[[106.96,-282.78],[111.4,-282.3],[107.14,-300.31],
        [114.2,-287],[114.55,-294.83],[107.1,-276.5]];
      [t.x,t.z]=poses[stem++%poses.length];
      t.s=1.13+.17*Math.sin(stem);t.crown=stem%2;
    }
  }
  items.push(...scooters.map(t=>({...t})));
}

export function qianseMart(env){
  const {box,solid,ground,tops}=env;
  martPassage(env);
  const y=landingY(ground);
  const print=martFinish(env,X,y,Z);
  const block=(u,h,v,w,b,d,c,m='white')=>box(m,X-v,y+h,Z+u,d,b,w,c);
  const front=(u,h,w,b,v,d,c='#d6d2c6')=>{
    block(u+w/2,h,v-d/2,w,b,d,c);
    // Thin grout lines wrapping the jambs and the eaves.
    for(let a=0;a<w;a+=1.68){
      const l=Math.min(w-a,1.68);
      print(u+a,h,v+.003,l,0,b,[603,526,l*239,Math.min(481,b*180)],c);
    }
  };
  const dark='#242724';
  // The pavement falls to the south. The two risers and the shop floor
  // remain level. A narrow slot stays open down the north side.
  block(L/2,-1,-D/2+.75,L,.954,D+1.5,'#b0a18a','plain');
  // The north view shows the tile joints turning down the two steps.
  // Lay strips on the exposed faces only, aligned with the landing.
  const relief=env.buf('white',X,Z),ink=env.lin('#75604e');
  const seam=(a,b,v,h,V,H)=>relief.quad(
    [X-v,y+h,Z+a],[X-v,y+h,Z+b],[X-V,y+H,Z+b],[X-V,y+H,Z+a],
    h===H?[0,1,0]:[-1,0,0],[[0,0],[1,0],[1,1],[0,1]],ink);
  for(let i=0;i<2;i++){
    const v=1.65+i*run,H=-rise*(1+i);
    block(L/2,-1,v,L,.99+H,.318,'#94816f','plain');
    block(L/2,H-.032,v+.013,L,.032,.35,'#b7a695');
    for(let u=run;u<L-.01;u+=run){
      seam(u-.004,u+.004,v+.188,H+.002,v-.158,H+.002);
      seam(u-.004,u+.004,v+.162,H-rise,v+.162,H-.032);
    }
  }
  block(L/2,-.045,.75,L,.045,1.52,'#a89682','pave');
  for(let u=run;u<L-.01;u+=run)seam(u-.004,u+.004,1.51,.002,0,.002);
  for(let v=.30;v<1.5;v+=.30)seam(0,L,v+.004,.003,v-.004,.003);
  // The old footprint covered both steps. Stop at the glazing, the
  // projecting leaf and the machines instead. Leave the red mat open.
  solid(X+D/2,Z+L/2,D,L);
  solid(X-.28,Z+1.956,.58,.077,.527);
  solid(X-.87,Z+5.76,.87,2.31);
  // High end faces of the stoop and wall-mounted condensers.
  for(const [u,s] of [[0,-1],[L,1]]){
    solid(X-.75,Z+u,1.46,.041);
    solid(X+4.68,Z+u+s*.16,1.97,.332);
  }
  const p=[[X,Z],[X+D,Z],[X+D,Z+L],[X,Z+L]];
  tops.push({p,lo:y-.7,top:y+4.25,floors:1,st:0,qianseMart:true,name:'便利店'});
  block(L/2,0,-D/2-.51,L,3.04,D-1.03,'#aca89a','plain');
  block(L/2,0,-.525,L,.16,1.04,'#787469');
  for(const [u,w] of [[0,1.24],[2.51,1.07],[5.35,.44],[7.12,.44]])
    front(u,0,w,2.56,0,1.04);
  front(0,2.56,L,.49,0,1.04);
  for(const [i,[u,w]] of [[3.58,1.77],[5.79,1.33]].entries()){
    front(u,0,w,.36,0,.89,'#bcb4a4');
    print(u,.36,-.054,w,0,2.2,[i*338+3,3,332,503],'#ededde',true);
    for(const t of [0,.5,1])block(u+t*w,.36,-.027,.042,2.2,.065,dark,'metal');
    for(const t of [.36,2.517])block(u+w/2,t,-.028,w,.04,.069,dark,'metal');
    block(u+w/2,.335,.032,w+.08,.045,.158,'#948e82');
  }
  // Open entrance, door return and projecting handles.
  block(1.875,.002,-.489,1.27,.021,.995,'#312b25');
  block(1.875,.024,-1.002,1.27,2.53,.058,'#24211b');
  for(const u of [1.245,2.506])block(u,.025,-.510,.014,2.53,.978,'#443a31');
  block(1.875,.001,.29,1.29,.018,.82,'#6d2522');
  print(1.24,.14,-.97,1.27,0,2.41,[680,4,329,499],'#938679',true);
  for(const u of [1.238,1.8,2.51])block(u,0,.014,.055,2.55,.103,dark,'metal');
  for(const t of [.018,2.51])block(1.874,t,.014,1.296,.045,.103,dark,'metal');
  print(1.24,.033,-.012,.56,0,2.486,[4,3,225,503],'#a19e89',true);
  // The free edge of one leaf projects about half a metre from the wall.
  print(1.8,.035,.008,.314,.54,2.45,[681,4,192,501],'#807b6e',true);
  block(2.116,.034,.553,.041,2.467,.052,dark,'metal');
  for(const t of [.032,2.471])box('metal',X-.278,y+t,Z+1.957,.626,.039,.04,dark,.527);
  for(const [u,v] of [[1.73,.059],[2.088,.54]])
    block(u,.92,v,.026,.395,.041,'#c6ac7e','metal');
  print(2.60,1.344,.014,.435,0,.49,[338,527,245,166],'#ffffff');
  print(3.14,1.344,.014,.324,0,.39,[679,50,279,324],'#d5d2af');
  print(5.39,1.344,.014,.342,0,.328,[339,528,245,164],'#ffffff');
  // Give the glass a small reveal above the tile face. Reverse the
  // north run so the shelves face the passage, with a jamb at each end.
  const vent=env.lin('#474744');
  for(const s of [-1,1]){
    const u=s<0?-.015:L+.015;
    for(let i=0;i<4;i++)
      print(u,0,-.035-1.5*i,0,-1.5,3,[604,526,353,481],'#ada998');
    for(let j=0;j<4;j++){
      const v=-.28-j*1.12;
      if(j<3)print(u+s*.012,.35,s<0?v-1.12:v,0,-s*1.12,2.18,[338*j+5,5,325,502],'#a3a998',true);
      block(u,.35,v,.057,2.2,.043,dark,'metal');
    }
    for(const h of [.35,2.51])block(u,h,-1.96,.063,.062,3.43,dark,'metal');
    for(const d of [4.14,5.22]){
      block(u+s*.16,1,-d,.327,.73,.876,'#a19c92');
      // Only the dark opening of each slot is exposed on the casing.
      const p=(j,h)=>[X+d+j*s*.3795,y+h,Z+u+s*.327];
      for(let i=0;i<11;i++){
        const h=1.054+i*.056;
        relief.quad(p(-1,h),p(1,h),p(1,h+.033),p(-1,h+.033),[0,0,s],
          [[0,0],[1,0],[1,1],[0,1]],vent);
      }
    }
  }
  hipRoof(env,block,print,X,y,Z,L,D);
  martFurniture(env,{X,y,Z,block,print});
  // The street is 20 mm higher than the service lane where the same
  // carrier is mounted on the 18th Street scooter.
  for(const i of [0,3,4])carrier({box,ground:(x,z)=>ground(x,z)+.02},scooters[i]);
}

// A shallow, tiled hip with two long trapezoids and two triangular ends.
// The triangular ends run from the outer eaves to the ends of the ridge.
function hipRoof({buf,beam,V},block,print,X,y,Z,L,D){
  const over=.55,A=D/2+over,B=L/2+over,H=1.04;
  const top=y+3.19;
  block(L/2,2.99,-D/2,2*B,.199,2*A,'#ddd8cc','plain');
  block(L/2,2.95,-D/2,2*B+.03,.04,2*A+.03,'#988f83');
  const tile=buf('martFront',X,Z),m=H/A,l=Math.hypot(1,m);
  for(let side=0;side<4;side++){
    const front=side%2===0,s=side<2?1:-1,R=front?B:A;
    const point=(t,u,h)=>[X+D/2+s*(front?A*(t-1):u),top+H*t+h,
      Z+L/2+s*(front?u:B-A*t)];
    // Continue the small white tiles around the fascia under the drip.
    const span=2*R/Math.ceil(2*R/1.68);
    for(let u=-R;u<R-.01;u+=span){
      const [x,,z]=point(0,u,0);
      print(z-Z+(front?0:s*.004),2.99,X-x+(front?s*.004:0),front?s*span:0,
        front?0:-s*span,.199,[604,583,span*239,44],'#fffdf8');
    }
    const normal=front?[-s*m/l,1/l,0]:[0,1/l,s*m/l];
    // Keep a scalloped silhouette at the eaves. Higher courses share
    // a straight joint so mismatched barrel counts cannot leave holes.
    for(let j=0;j<15;j++){
      const a=j/15,b=(j+1)/15,half=R-a*A,next=R-b*A;
      const n=j?1:2*Math.round(R/.154),row=904+29*(j%4);
      for(let i=0;i<=n;i++){
        const f=2*i/n-1,u=half*f,v=next*f,h=!j&&i%2?.022:0;
        const vertex=(t,w,H,T,k)=>tile.v(...point(t,w,H),...normal,
          (295+w*65)/1024,1-(row+T)/1024,k,k,k);
        vertex(a,u,h-.006,26,.36);
        const q=vertex(a,u,h+.039,26,1);
        if(!i||next>0)vertex(b,v,0,2,.86);
        if(!i)continue;
        tile.tri(q-4,q-1,q,q-4,q,q-3,q-3,q,q-2);
        if(next>0)tile.tri(q-2,q,q+1);
      }
    }
    if(front)for(const hand of [-1,1]){
      beam('white',V(...point(0,hand*B,.046)),V(...point(1,hand*(B-A),.052)),.111,.081,'#b76b49');
    }
  }
  block(L/2,4.222,-D/2,L-D+.13,.107,.158,'#a25b40');
}
