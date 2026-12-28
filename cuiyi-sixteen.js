// 绿怡十六街 and the paired five-storey blocks. See docs/cuiyi-sixteen.md.
import {sixteenEntrances} from './cuiyi-sixteen-gates.js';
import {sixteenSign} from './sixteen-sign.js';
import {compactCuiyiPairs} from './cuiyi-east.js';

const before='-1303,-4935,995,-4926';
const line=[-1303,-4935,-1250,-4936,-1210,-4942,-1110,-4976,-1070,-4984,
  -1045,-4986,-363,-4986,-232,-4982,-119,-4982,-42,-4974,784,-4974,825,-4971,868,-4962,944,-4932,975,-4926,995,-4926];
export const street598=B=>B.join()===before?line:B;
const key=line.map(v=>v/10).join();
const fitted=r=>r?.n==='绿怡十六街'&&r.w===4.6&&r.p.join()===key;
export {fitted as isSixteenStreet,edge as sixteenEdge};
export function sixteenAxis(x){
  let i=2;
  while(i<line.length-2&&x*10>line[i])i+=2;
  return (line[i-1]+(line[i+1]-line[i-1])*(x*10-line[i-2])/(line[i]-line[i-2]))/10;
}
const gates=[-100.95,-73.2,-45.05,-16.7,14.45,46.55,78.55];
const trees=new Map([[-1010,-104.3],[-723,-70.9],[-648,-66.8],[-442,-41.7],[-174,-20.4],[-188,-13.7],[158,17.5],[453,44]]);
export function cuiyiSixteenSite(D){
  if(D.sixteen||D.roads?.[598]?.[5].join()!==before||D.roads[598][4]!=='绿怡十六街'||!D.items)return D;
  // Carry the north verge with the running line. Open the gates and
  // keep a short gap for the service covers at the two hydrants.
  const items=D.items.map(t=>{
    const [X,Z,k]=t;
    if(X===922&&Z===-4964&&k===2)return [922,-4983,k,t[3]];
    if(X< -1120||X>915||Z< -5010||Z> -4880||k!==0&&k!==2)return t;
    if(X===913&&Z===-4964)return [909,-4998,k,t[3]];
    const inRow=Z>=-4971&&Z<=-4960;
    if(!inRow&&!(X===-188&&Z===-5008))return t;
    let x=X/10;
    if(k===0)x=trees.get(X)??x;
    else if(X===-886)x=-87.75;
    else if(X===-241)x=-22.39;
    else if(X===270)x=27.48;
    else for(const mid of gates){
      const d=x-mid;
      if(Math.abs(d)<1.99)x=mid+(d<0?-2.15:2.15);
    }
    return [Math.round(x*10),Math.round((sixteenAxis(x)-(x>86?3.3:k===0?3.06:2.83))*10),k,t[3]];
  });
  return {...D,sixteen:true,items};
}

const owners=[[43,897],[44,894],[45,893],[46,895],[47,896],[48,892],[49,872],
  [51,888],[52,887],[53,889],[54,890],[55,870],[871,874]];
let blocked=()=>false;
export const atSixteenDoor=t=>blocked(t);
export function compactSixteen(W,tops){
  blocked=fitted(W.roads[598])?compactCuiyiPairs(W,tops,owners,[-126,110,-540,-451]):()=>false;
  if(fitted(W.roads[598]))sixteenEntrances(W,sixteenAxis,edge);
}

const south=[-101.3,-73.6,-45.35,-17.05,14.15,46.2,78.25];
const left=-115,right=87;
function edge(x){
  const bay=6.36-.98*Math.min(1,Math.max(0,(x+22)/18));
  return Math.min(bay,2.34+Math.min(x-left,right-x)*1.09);
}
export function sixteenCut(x,z,i){
  return i===598&&x>=left&&x<=right&&
    (z>sixteenAxis(x)||gates.some(X=>Math.abs(x-X)<1.2));
}
export function sixteenLift(x,z){
  if(x<left||x>right||z< -502||z> -489)return 0;
  const u=z-sixteenAxis(x);
  return u>=2.24&&u<=edge(x)?.13:0;
}
export function sixteenGarden(x,z,X,Z){
  return Math.min(x,X)>=-112&&Math.max(x,X)<=92&&Math.abs(z-Z)<.3&&
    (z<=-501.8&&z>=-505.4||z>=-490.3&&z<=-487.45);
}

const up=[0,1,0],uv=[[0,0],[0,1],[1,1],[1,0]];
function shoulder({buf,ground,lin,drawDrain}){
  const at=(x,u,h)=>[x,ground(x,sixteenAxis(x)+u)+h,sixteenAxis(x)+u];
  const slab=lin('#c8cacf'),side=lin('#8d897c'),top=lin('#c8bfae');
  for(let x=left;x<right;x+=.5){
    const X=x+.5,a=edge(x),b=edge(X),Z=sixteenAxis(x);
    const lane=buf('lane',x,Z),curb=buf('plain',x,Z);
    for(let j=0;j<4;j++){
      const P=(u,v,k)=>at(u,2.24+(v-2.24)*k/4,k?.13:.122);
      const q=[P(x,a,j),P(x,a,j+1),P(X,b,j+1),P(X,b,j)];
      lane.quad(...q,up,q.map(([x,,z])=>[x*.21,z*.21]),slab);
    }
    curb.quad(at(x,a,.13),at(x,a,-.095),at(X,b,-.095),at(X,b,.13),[0,0,1],uv,side);
    if(south.some(g=>Math.abs(x+.25-g)<1.26))continue;
    const h=.218;
    curb.quad(at(x,a-.012,h),at(x,a+.122,h),at(X,b+.122,h),at(X,b-.012,h),up,uv,top);
    for(const u of [-.012,.122]){
      const pts=[at(x,a+u,h),at(X,b+u,h),at(X,b+u,-.06),at(x,a+u,-.06)];
      curb.quad(...(u>0?pts.reverse():pts),[0,0,Math.sign(u)],uv,side);
    }
  }
  for(const x of [-97.8,-62.32,-22.9,17.47,56.06,80.57]){
    const u=edge(x)-.62;
    drawDrain(buf('kerb',x,-493),(a,b)=>at(x+a,u+b,.145));
  }
}

const grey=[.42,.43,.43],white=[.87,.86,.84],black=[.021,.023,.023];
function parking(){
  // Mostly nose-in, with the shallower eastern shoulder requiring less yaw.
  // Preserve a clear opening at every shared stair.
  const cars=[
    [-108.2,0,black],[-95.96,0,white],[-91.75,2,grey],[-87.66,0,black],[-83.55,1,grey],
    [-79.37,0,black],[-68.56,3,grey],[-64.35,0,[.016,.044,.036]],[-60.3,0,black],
    [-56.18,2,[.84,.59,.028]],[-52.06,1,black],[-40.47,0,grey],[-36.4,0,white],[-32.26,3,grey],
    [-28.01,0,grey],[-11.36,0,white],[-4.62,1,[.083,.016,.032]],[2.28,0,[.09,.017,.038]],
    [8.52,1,white],[19.91,1,white],[26.6,0,[.19,.117,.113]],[33.8,0,grey],
    [41.93,0,[.51,.016,.015]],[52.23,2,grey],[58.77,1,white],[65.26,0,grey],[71.67,0,white],
    [82.95,1,grey]
  ].map(([x,parkModel,c],i)=>{
    const west=x< -22;
    return {x,z:sixteenAxis(x)+(west?3.67:3.31),s:(west?.907:1.222)+.009*(i%3-1),k:4,parkModel,c};
  });
  for(const [x,s,c] of [[-23.92,-.29,black],[-22.61,-.15,[.57,.012,.022]],[-21.36,.08,[.87,.7,.32]],
    [11.97,.17,black],[37.6,.17,black]]){
    cars.push({x,z:sixteenAxis(x)+(x< -20?5.08:4.22),k:5,s,c});
  }
  return cars;
}

export function cuiyiSixteen(W,compact){
  if(!fitted(W.roads[598]))return [];
  if(!compact)sixteenEntrances(W,sixteenAxis,edge);
  sixteenSign(W);
  shoulder(W);
  details(W);
  return parking();
}

// Paired and single service covers, bins and hydrants from the May 2017
// street run. Locations follow the nearest gate, not raw camera GPS.
function details(W){
  const {ground,box,cyl,solid}=W;
  for(const [x,u] of [[-88.68,.09],[-24.75,-.42],[-26.12,-1.21],[-30.19,.15],
    [27.55,.04],[30.07,-.96],[31.34,-.18]]){
    const z=sixteenAxis(x)+u,y=ground(x,z);
    cyl('plain',x,y+.121,z,.412,.024,'#ada797',18);
    cyl('metal',x,y+.145,z,.353,.013,'#565249',18);
    for(let i=-3;i<=3;i++)box('metal',x,y+.158,z+i*.075,2*Math.sqrt(.092-i*i*.0056),.004,.01,'#777467');
  }
  for(const x of [-89.54,-88.93,-23.88,-23.24,26.06,26.7,61.92]){
    const z=sixteenAxis(x)-2.79,y=ground(x,z);
    const color=x< -80||x>50?'#292d2e':x===26.7?'#38644a':'#355e82';
    box('white',x,y+.085,z,.494,.771,.503,color);
    box('white',x,y+.837,z,.532,.071,.548,color);
    box('white',x,y+.915,z,.541,.077,.558,color,0,.037);
    box('metal',x,y+.925,z+.261,.192,.032,.079,'#222828');
    box('white',x,y+.539,z+.253,.17,.144,.012,'#deded8');
    for(const s of [-1,1])box('metal',x+.212*s,y,z-.183,.072,.192,.159,'#211f1e');
    solid(x,z,.542,.55);
  }
  for(const x of [-25.02,30.62]){
    const z=sixteenAxis(x)-2.944,y=ground(x,z),red='#af1710';
    cyl('metal',x,y-.11,z,.124,.839,red,9);
    for(const h of [.13,.623,.741])cyl('metal',x,y+h,z,.153,.053,red,9);
    cyl('metal',x,y+.786,z,.142,.093,red,9,.034);
    box('metal',x,y+.38,z+.14,.161,.162,.158,red);
    box('metal',x,y+.408,z+.221,.091,.099,.042,'#811710');
    solid(x,z,.31,.36);
  }
  sunshade(W);
  laundry(W);
}

function sunshade({buf,lin,cyl,ground}){
  const x=-21.36,z=sixteenAxis(x)+5.08,y=ground(x,z);
  cyl('metal',x,y+.78,z,.017,1.298,'#777775',6);
  const Q=buf('white',x,z),purple=lin('#995ab7'),light=lin('#bd85d9');
  const at=(a,r,h)=>[x+r*Math.cos(a),y+h,z+r*Math.sin(a)];
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,b=a+Math.PI/5,m=(a+b)/2;
    for(let j=0;j<2;j++){
      const [r,R,h,H]=j?[.37,.58,1.998,1.814]:[.018,.37,2.092,1.998];
      const q=[at(a,r,h),at(b,r,h),at(b,R,H),at(a,R,H)],u=j?.72:.26;
      const n=[u*Math.cos(m),Math.sqrt(1-u*u),u*Math.sin(m)];
      Q.quad(...q,n,uv,i%2?purple:light);
      Q.quad(...q.reverse(),n.map(v=>-v),uv,purple);
    }
  }
}

// Two drying sheets on the north verge, one with a folded floral border.
function laundry({buf,lin,ground,box}){
  const x=-66.8,X=-56.6,z=-501.51,Y=ground(x,z)+1.91,H=ground(X,z)+1.92;
  const M=buf('white',x,z),y=u=>Y+(H-Y)*(u-x)/(X-x)-.032;
  const plum=lin('#6c3751'),white=lin('#f4ede8'),pink=lin('#e4cccf');
  for(let i=0;i<16;i++){
    const u=x+(i+.5)*(X-x)/16;
    box('white',u,y(u),z,.526,.016,.018,'#87687c');
  }
  for(const [a,w,h] of [[-63.93,2.18,1.12],[-61.48,2.53,1.289]]){
    const P=(i,v,d)=>[a+i*w/24,y(a+i*w/24)-h*v,z+Math.sin(i*1.32)*.043+.089*v+d];
    for(let i=0;i<24;i++){
      const q=(u,v,d=0)=>[P(i,u,d),P(i,v,d),P(i+1,v,d),P(i+1,u,d)];
      const k=Math.cos(i*1.32)*.413,n=[-k,0,Math.sqrt(1-k*k)];
      M.quad(...q(0,1),n,uv,a< -63?white:pink);
      if(a> -63){
        for(const v of [.12,.45,.76]){
          const l=v+.04*Math.sin(i*.78);
          if(i%4)M.quad(...q(l,l+.075,.006),n,uv,plum);
        }
      }
    }
    for(const u of [a+.064,a+w-.064])box('white',u,y(u)-.043,z,.035,.091,.092,'#b54646');
  }
}
