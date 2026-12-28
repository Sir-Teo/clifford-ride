// Inside Tianhu, alongside 5 and 6 on the way to the south gate.
// Stations increase eastwards. The three parallel rows are separated by
// planted islands with small park lights. See docs/horizon-parking.md.
import {kerbFrame} from './kerb-frame.js';

const axis=[[1261.5,383.5],[1268.3,393],[1276.9,400.9],[1286.9,406.9],[1336.8,424.3],
  [1343.3,427.3],[1379.4,448.2],[1384.9,450.1]];
const frame=kerbFrame(axis,-223.45645374178648);
export const parkPoint=(s,t)=>frame.point(s,-t);
export function parkStation(x,z){
  if(x<1263||x>1384||z<389||z>453)return;
  const p=frame.station(x,z,-6.1,5);
  if(p)return [p[0],-p[1]];
}

const black=[.017,.022,.027],slate=[.079,.101,.142],wine=[.346,.033,.041];
const silver=[.484,.526,.557],white=[.822,.838,.854];
export const parallelRows=[
  [235.52,251.85,[235.52,241.5,247.94,251.85]],
  [255.51,273.61,[255.51,261.05,266.68,272.1,273.61]],
  [275.37,316.72,[275.37,281.05,286.97,292.65,298.33,303.89,309.68,316.72]]
];
const places=[
  [238.52,black,0],[244.63,wine,3],
  [258.33,wine,0],[263.89,silver,3],[269.24,white,2],
  [278.15,[.195,.198,.231],0],[283.96,black,0],[289.82,slate,0],
  [295.57,silver,0],[301.11,[.92,.618,.012],4],[306.86,black,1],[313.96,black,1]
];

export function parkLift(x,z){
  const p=parkStation(x,z);
  if(!p)return 0;
  const [s,t]=p;
  if(t<0&&s>=259.36&&s<=357.36&&t<=-2.256&&t>=-3.586){
    if(inGap(s))return t>=-2.563?.067+.071*(2.563+t)/.307:0;
    return t>=-2.474?.211:.191;
  }
  if(t>=2.265&&t<5.094&&parallelRows.some(([a,b])=>s>=a&&s<=b))return .139;
  return 0;
}
export function parkCut(x,z,i){
  if(i!==241)return false;
  const p=parkStation(x,z);
  if(!p)return false;
  const [s,t]=p;
  if(t<0)return t>=-2.75&&s>=259.14&&s<=357.54;
  return t>1.96&&t<2.75&&parallelRows.some(([a,b])=>s>=a&&s<=b);
}
export function parkClears({x,z,k}){
  if(k>2)return false;
  const p=parkStation(x,z);
  if(!p)return false;
  const [s,t]=p;
  if(t<0)return t<=-1.8&&t>=-3.924&&s>=258.97&&s<=357.64;
  return t>1.92&&t<5.89&&s>234.89&&s<317.42;
}

export function southParking(D){
  const r=D.roads[241];
  if(!D.shore?.north||D.tianhuPark||r?.[4]!=='祈福天湖一街'||r[1]!==4.6||
    r[5].slice(32,48).join()!==axis.flat().map(v=>Math.round(v*10)).join())return D;
  const paint=new Map();
  const cars=places.map(([s,c,parkModel])=>{
    const [x,z]=parkPoint(s,3.72),[u,v]=parkPoint(s+2.3,3.72),[a,b]=parkPoint(s-2.3,3.72);
    const yaw=Math.atan2(u-a,v-b);
    const row=[Math.round(10*x),Math.round(10*z),4,Math.round(yaw*100)];
    paint.set(row,{parkModel,c});
    return row;
  });
  const items=D.items.filter(([x,z,k])=>k>1||!parkClears({x:x/10,z:z/10,k})).concat(cars);
  return {...D,items,tianhuPark:{cars,paint}};
}

// Kerb openings for the three halls and eight smaller paths. Stations
// come from the near edge of each paving strip in horizon-south.js.
export const parkGaps=[[260.918,262.764],[266.885,274.369],[278.505,280.342],
  [288.618,290.369],[299.079,300.932],[304.957,312.41],[316.424,318.22],
  [326.611,328.383],[337.241,339.125],[343.356,350.953],[355.159,357.062]];
const inGap=s=>parkGaps.some(([a,b])=>s>=a&&s<=b);

export function parkSurface({ground,buf}){
  const pt=(s,t,h)=>{
    const [x,z]=parkPoint(s,t);
    return [x,ground(x,z)+h,z];
  };
  // Break the mesh at each bend, sharing the same mitre on both sides.
  function ribbon(a,b,t,T,h,H,m,c){
    const joins=frame.spans.filter(v=>v.s>a+.001&&v.s<b-.001).map(v=>v.s);
    const material=buf(m,...parkPoint((a+b)/2,t));
    for(const stop of [...joins,b]){
      const count=Math.ceil((stop-a)/.62);
      const point=(j,f)=>pt(a+(stop-a)*j/count,t+(T-t)*f,h+(H-h)*f);
      for(let i=0;i<count;i++){
        const q=[point(i,0),point(i,1),point(i+1,1),point(i+1,0)];
        const u=(a+(stop-a)*i/count)*.54,U=(a+(stop-a)*(i+1)/count)*.54;
        material.quad(...q,[0,1,0],[[u,t*.54],[u,T*.54],[U,T*.54],[U,t*.54]],c);
      }
      a=stop;
    }
  }
  const edge=(a,b,t,h)=>{
    const n=Math.ceil((b-a)/.78);
    const B=buf('plain',...parkPoint(a,t));
    for(let j=0;j<n;j++){
      const s=a+(b-a)*j/n,S=a+(b-a)*(j+1)/n,q=pt(s,t,h),Q=pt(S,t,h);
      const L=Math.hypot(Q[0]-q[0],Q[2]-q[2]),sign=t<0?-1:1;
      B.quad(pt(s,t,-.054),q,Q,pt(S,t,-.054),[sign*(Q[2]-q[2])/L,0,sign*(q[0]-Q[0])/L],
        [[0,0],[0,.16],[L,.16],[L,0]],[.302,.282,.249]);
    }
  };
  const rim=[.532,.501,.447],stall=[.745,.721,.66];
  for(const [a,b,cuts] of parallelRows){
    const cols=[2.265,2.934,3.665,4.398,5.094];
    for(let i=1;i<cols.length;i++)
      ribbon(a,b,cols[i-1],cols[i],.139,.139,'lane',[.421,.414,.412]);
    ribbon(a,b,5.094,5.238,.212,.212,'plain',rim);
    edge(a,b,5.091,.213);
    edge(a,b,5.238,.213);
    for(const d of cuts){
      const s=Math.max(a+.05,Math.min(d,b-.05));
      for(let i=1;i<cols.length;i++)ribbon(s-.042,s+.042,Math.max(2.42,cols[i-1]),
        Math.min(5.015,cols[i]),.157,.157,'plain',stall);
    }
  }
  function walk(a,b){
    ribbon(a,b,-3.586,-3.022,.191,.191,'lane',[.505,.412,.344]);
    ribbon(a,b,-3.022,-2.474,.191,.191,'lane',[.543,.459,.379]);
    ribbon(a,b,-2.474,-2.256,.211,.211,'plain',rim);
    edge(a,b,-2.256,.211);
    edge(a,b,-3.586,.191);
  }
  let s=259.36;
  for(const [a,b] of parkGaps){
    walk(s,a);
    ribbon(a,b,-2.563,-2.256,.067,.138,'plain',[.337,.351,.36]);
    s=b;
  }
  walk(s,357.36);
}
