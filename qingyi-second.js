// 青怡路 between the southern turning circle and the kettle circle, fitted to the
// aerial parking rows. Station u goes north, v goes east.
import {roadCell} from './road-surface.js';
const x0=-313.6,z0=5.6,n=Math.hypot(.8,213.2),tx=-.8/n,tz=-213.2/n;
const xy=(u,v)=>[x0+u*tx-v*tz,z0+u*tz+v*tx];
const edge=3.82,outer=9.51;
const west=-1,east=1;
const passages=[28.7,102.64,177.52];
// Narrow only the western shoulder at the projecting ends of 三街11栋
// and 五街16栋. Keep the 5.5 m surveyed road untouched throughout.
function margin(u,side){
  if(side>0)return edge;
  if(u>66&&u<99)return edge-.92*Math.min(1,(u-66)/3,(99-u)/3);
  if(u>177)return edge-.42*Math.min(1,(u-177)/3);
  return edge;
}
const rows=[
  // Side, start, pitch, number of stalls, outside edge, occupied.
  [west,8,3.1,4,outer,[0,1,3]],
  [west,32.1,3.1,11,outer,[0,1,2,3,5,7,9,10]],
  [east,8,6.65,2,6.47,[0]],
  [east,32.5,6.65,3,6.47,[0,1,2]],
  [east,60.7,3.1,2,outer,[0,1]],
  [west,69,3,9,8.39,[0,1,2,3,5,7,8]],
  [west,107,3.08,9,9.4,[0,1,2,4,5,7,8]],
  [west,140,3.1,10,9.4,[0,1,2,4,6,7,9]],
  [west,182,3.15,7,8.99,[0,2,3,5]],
  [east,70,6.6,4,6.47,[0,1,3]],
  [east,117,6.4,2,6.47,[0]],
  [east,130.1,3.1,1,9.4,[0]],
  [east,145,6.6,4,6.47,[1,2]]
];
const measured=r=>r?.i===573&&r.n==='青怡路'&&r.c===7&&r.w===5.5&&
  r.p.length===2&&r.p[0].join()==='-313.6,5.6'&&r.p[1].join()==='-314.4,-207.6';
const old=new Map([[-40,-3106],[-95,-3106],[-258,-3107],[-394,-3107],[-589,-3108],
  [-672,-3108],[-727,-3109],[-891,-3109],[-945,-3109],[-1002,-3110],[-1192,-3110],
  [-1276,-3111],[-1330,-3111],[-1413,-3111],[-1468,-3111],[-1524,-3111],[-1579,-3112],
  [-1632,-3112],[-1687,-3112],[-1796,-3112],[-1990,-3113]]);
// Leave clear the narrow gap behind the stalls on 三街 and 五街.
// The shrubs fit in the deeper recesses between the apartment wings.
const westBeds=new Map([
  [-710,[80.8,9.54]],[-732,[82.4,9.54]],[-812,[84.5,9.54]],[-831,[92.4,9.54]],
  [-1550,[157.5,10.4]],[-1843,[193,10.4]],[-1945,[194.9,10.4]],[-1966,[196.7,10.4]]
]);
const vergeTrees=new Map([
  [-686,[71,9.69]],[-1068,[110,11]],[-1565,[168.2,10.5]],[-1503,[147.35,10.5]],
  [-1871,[185.1,13.5]],[-1929,[205.9,10.6]],[-1979,[207.4,9.1]],[-1652,[171.1,10.5]]
]);
export function secondPlan(D){
  const r=D.roads[573];
  if(!D.qiCircle||D.qiSecond||r?.[0]!==7||r[1]!==5.5||r[4]!=='青怡路'||
    r[5]?.join()!=='-3136,56,-3144,-2076')return D;
  const bays=D.bays.filter(([x,z])=>old.get(z)!==x);
  if(D.bays.length-bays.length!==old.size)return D;
  const cars=[],paint=new Map(D.qiBays.paint);
  const colours=[[.64,.64,.62],[.353,.361,.376],[.069,.07,.084],[.746,.714,.663]];
  for(const [s,start,pitch,,far,occupied] of rows)for(const j of occupied){
    const [x,z]=xy(start+pitch*(j+.5),s*(far+margin(start,s))/2);
    const car=[Math.round(x*10),Math.round(z*10),4,pitch>5?0:s===east?157:-157];
    if(cars.length>=old.size)paint.set(car,{c:colours[(cars.length+j)%4],parkModel:j%2});
    cars.push(car);
  }
  let used=0;
  const items=D.items.map(t=>{
    const [X,Z,k,a]=t;
    if(k===4&&old.get(Z)===X)return cars[used++];
    if(k>2||X< -3250||X> -3030||Z>8||Z< -2010)return t;
    const dx=X/10-x0,dz=Z/10-z0,u=dx*tx+dz*tz,v=dz*tx-dx*tz;
    if(u<5||Math.abs(v)>outer+.35)return t;
    if(u>68.4){
      const side=Math.sign(v);
      const crossing=passages.find(d=>Math.abs(u-d)<2.84);
      if(crossing){
        const [x,z]=xy(crossing+(u>crossing?3.17:-3.17),side*(8.5+(u-crossing)*.54));
        return [Math.round(x*10),Math.round(z*10),k,a];
      }
      const strip=rows.find(([s,d,p,n])=>s===side&&u>=d-.7&&u<=d+p*n+.7);
      if(!strip||Math.abs(v)>strip[4]+.45)return t;
      const bed=side<0&&(k===2?westBeds:vergeTrees).get(Z);
      const [d,reach]=bed||[u,strip[4]+(k===2 ? .47 : 1.1)];
      const [x,z]=xy(d,side*reach);
      return [Math.round(x*10),Math.round(z*10),k,a];
    }
    const side=Math.sign(v),far=side===west||u>=60?outer:6.47;
    if(Math.abs(v)>far+.6)return t;
    const d=side===east&&u>56&&u<60?55.36:u>=26&&u<31.4?u-5.8:u;
    const [x,z]=xy(d,side*(far+(k===2 ? .506 : 1.06)));
    return [Math.round(x*10),Math.round(z*10),k,a];
  });
  if(used!==old.size)return D;
  return {...D,items:items.concat(cars.slice(used)),bays,qiSecond:{cars},qiBays:{...D.qiBays,paint}};
}

// Paved garden spurs stop at the edge of legible tree cover.
const walks=[
  [[-edge,23.2],[-9.8,23.2],[-14.4,23.1],[-16.3,22.4],[-18.1,21.1]],
  [[edge,59],[10.5,59],[14.7,58.8],[19.3,58],[24,57.9]]
];
export function secondLift(x,z){
  if(x< -333||x> -289||z< -202||z>2.65)return 0;
  const a=x-x0,b=z-z0,u=tx*a+tz*b,v=tx*b-tz*a;
  return axialLift(u,v,{margin,rows,walks,passages,start:3,end:207});
}

// Both stretches of 青怡路 share the northbound frame and paving profile.
export function axialLift(u,v,{margin,rows,walks,passages,start,end}){
  if(Math.abs(v)<=margin(u,Math.sign(v)))return u>=start&&u<=end ? .13 : 0;
  if(Math.abs(v)<10.3&&passages.some(d=>Math.abs(u-d)<2.35))return .117;
  for(const [side,start,pitch,count,far] of rows)
    if(v*side>0&&Math.abs(v)<=far&&u>=start&&u<=start+pitch*count)return .143;
  for(const walk of walks)for(let i=1;i<walk.length;i++){
    const [l,c]=walk[i-1],[r,d]=walk[i],t=(v-l)/(r-l);
    if(t>=0&&t<=1&&Math.abs(c+(d-c)*t-u)<.815)return .126;
  }
  return 0;
}

export function secondTable(r,crossings,d=13.5){
  if(!measured(r))return;
  const half=3.2,[x,z]=xy(d,0),point=(u,v)=>xy(u+d,v);
  if(crossings.some(([a,b,R])=>Math.hypot(x-a,z-b)<=half+R+2))return;
  return {x,z,d,r,tx,tz,half,count:10,point,table:true,shoulder:edge};
}
// Sample the same diagonals as the two extended edges. The central
// strip still samples the native 5.5 m road and its compact variant.
export function shoulderCell({point,shoulder,r},ground,h){
  const width=shoulder-r.w/2,centre=(shoulder+r.w/2)/2;
  const run=s=>roadCell((u,v)=>point(u,v+s*centre),width,(x,z)=>ground(x,z)+h,true);
  const left=run(-1),right=run(1);
  return (u,v,y)=>v<0?left(u,v+centre,y):right(u,v-centre,y);
}

export function secondPaving(site){
  axialPaving(site,{xy,x0,z0,margin,rows,walks,passages,start:3,end:207});
}

export function axialPaving({buf,ground,lin},{xy,x0,z0,margin,rows,walks,passages,start:lo,end:hi,gridEnd=0}){
  const up=[0,1,0],concrete=lin('#bfc1be'),kerb=lin('#afa996'),white=lin('#f9f7e8'),tan=lin('#c9c5b9');
  const p=(u,v,h)=>{
    const [x,z]=xy(u,v);
    return [x,ground(x,z)+h,z];
  };
  const quad=(mat,q,n,c)=>buf(mat,x0,z0).quad(...q,n,q.map(([x,,z])=>[x*.28,z*.28]),c);
  const band=(a,b,l,r,h,c,mat)=>quad(mat,[p(a,l,h),p(a,r,h),p(b,r,h),p(b,l,h)],up,c);
  for(const s of [west,east]){
    // Keep the same diagonal on both shoulders as in shoulderCell.
    for(let d=lo;d<hi;d+=3){
      const strip=t=>s<0?[-margin(t,s),-2.75]:[2.75,edge];
      const [a,b]=strip(d),[c,e]=strip(d+3);
      quad('lane',[p(d,a,.13),p(d,b,.13),p(d+3,e,.13),p(d+3,c,.13)],up,concrete);
    }
    // Leave open the private passages serving the apartment doors.
    for(const d of passages)for(let j=0;j<3;j++)
      band(d-2.35,d+2.35,s*(edge+2.16*j),s*(edge+2.16*(j+1)),.117,concrete,'lane');
  }
  for(const [side,start,pitch,count,far] of rows){
    const k=side*far,f=k+side*.148,near=margin(start,side);
    const grid=start+count*pitch<=gridEnd&&pitch<=3.2;
    for(let i=0;i<count;i++){
      const a=start+i*pitch,b=a+pitch;
      const n=Math.ceil((far-near)/2.1),m=Math.ceil(pitch/3.2);
      for(let l=0;l<n;l++)for(let j=0;j<m;j++){
        const delta=(far-near)/n;
        if(grid){
          // Use one open-block pattern per bay. Same
          // diagonal and vertices keep tyre heights unchanged at the join.
          const v=side*(near+l*delta),w=v+side*delta,f=l/n,g=(l+1)/n;
          buf('shanPaver',x0,z0).quad(p(a,v,.143),p(a,w,.143),p(b,w,.143),p(b,v,.143),
            up,[[0,f],[0,g],[1,g],[1,f]],[.83,.79,.76]);
        }else band(a+pitch*j/m,a+pitch*(j+1)/m,side*(near+l*delta),side*(near+(l+1)*delta),.143,concrete,'lane');
      }
    }
    // Share the six points of each kerb profile between sections.
    const lip=buf('kerb',x0,z0),n=count*Math.ceil(pitch/3.4);
    // Straight rear lips can run across several bays. Keep every grade
    // break over 1 cm and retain the original UV scale on both faces.
    const at=i=>start+i*pitch*count/n;
    const levels=Array.from({length:n+1},(_,i)=>[ground(...xy(at(i),k)),ground(...xy(at(i),f))]);
    const flat=(a,b)=>levels[a].every((v,s)=>{
      const m=(levels[b][s]-v)/(b-a);
      for(let j=a+1;j<b;j++)if(Math.abs(levels[j][s]-v-m*(j-a))>.01)return false;
      return true;
    });
    for(let i=0;i<=n;){
      const u=at(i);
      const face=(v,h,V,H,normal)=>{
        const A=p(u,v,h),B=p(u,V,H);
        const index=lip.v(...A,...normal,A[0]*.28,A[2]*.28,...kerb);
        lip.v(...B,...normal,B[0]*.28,B[2]*.28,...kerb);
        if(i)lip.tri(index-6,index-5,index+1,index-6,index+1,index);
      };
      face(k,.13,k,.249,[-side,0,0]);
      face(k,.249,f,.249,up);
      face(f,.249,f,-.015,[side,0,0]);
      let j=Math.min(i+4,n);
      while(j>i+1&&!flat(i,j))j--;
      i=Math.max(i+1,j);
    }
    // The open-block tile includes short white marks at the stall edges.
    if(grid)continue;
    for(let i=0;i<=count;i++){
      const d=start+i*pitch;
      band(d-.046,d+.046,side*(near+.38),k,.157,white,'paint');
    }
  }
  for(const walk of walks)for(let i=1;i<walk.length;i++){
    const [l,c]=walk[i-1],[r,d]=walk[i],n=Math.ceil(Math.abs(r-l)/1.8);
    const P=(j,s)=>p(c+(d-c)*j/n+s*.815,l+(r-l)*j/n,.126);
    for(let j=0;j<n;j++)quad('pave',[P(j,-1),P(j+1,-1),P(j+1,1),P(j,1)],up,tan);
  }
}
