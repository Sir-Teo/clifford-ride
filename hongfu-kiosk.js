import {hongfuColumns} from './hongfu-columns.js';
// East of the last residential wing on the south side of 鸿福路.
// See docs/hongfu-kiosk.md for the dated crossing views and alignment.
const enabled=D=>D?.qiNorthGate&&D.roads[67]?.[5]?.[4]===-1902;
// The south pavement edge runs at the slope of the road segment.
const edge=x=>-592.8-(x+190.2)/8.8+5.9*Math.hypot(1,1/8.8);
const left=-194.65,right=-192.54;
export function hongfuLift(x,z){
  if(x<left||x>right)return;
  const t=z-edge(x);
  if(t<0||t>11)return;
  return .06+.2*Math.max(0,1-t/1.4);
}
export function hongfuVisitor(D,add){
  if(enabled(D))add('hongfuKiosk',{x:-193.15,z:-583.65,h:3.56,speed:0,day:true,dry:true},'#94504a',.96);
}
export function hongfuKiosk(site){
  const {D,ground,box,solid,buf,lin}=site;
  if(!enabled(D))return;
  hongfuColumns(site);
  // Tuck the existing shrub against the hedge before the planting pass.
  // Keep its slot so nearby tree and car variations stay unchanged.
  const i=D.items.findIndex(t=>t[0]===-1926&&t[1]===-5850&&t[2]===2);
  if(i>=0)D.items[i]=[-1917,-5857,2,D.items[i][3]];
  const x=-191.52,z=-583.56,y=ground(x,z)+.16;
  const put=(m,u,h,v,w,H,d,c)=>box(m,x+u,y+h,z+v,w,H,d,c);
  const cream='#f5ebd1',sand='#beaa8a',glass='#45605d';
  solid(x,z,1.86,1.88);
  put('plain',0,-.44,0,1.9,.53,1.92,sand);
  put('white',0,.09,0,1.8,.9,1.82,cream);
  put('foyer',0,.98,0,1.76,1.17,1.78,glass);
  for(const s of [-1,1]){
    for(const t of [-1,1])put('white',s*.78,.96,t*.79,.24,1.22,.24,cream);
    put('white',0,.98,s*.91,.066,1.17,.054,cream);
    put('white',s*.9,.98,0,.054,1.17,.066,cream);
    put('plain',0,.928,s*.94,1.48,.073,.18,sand);
    put('plain',s*.93,.928,0,.18,.073,1.48,sand);
    put('plain',0,.29,s*.915,1.57,.04,.048,sand);
  }
  // Recessed side door faces the path.
  put('foyer',-.931,.14,.35,.068,1.99,.65,glass);
  put('white',-.988,.14,.35,.064,.79,.65,cream);
  for(const v of [.013,.687])put('plain',-.988,.14,v,.072,2.01,.054,sand);
  put('metal',-1.03,.82,.12,.053,.175,.048,'#493e30');
  put('white',0,2.14,0,1.82,.31,1.84,cream);
  put('plain',0,2.45,0,1.98,.082,2,sand);
  put('white',0,2.53,0,2.14,.13,2.16,cream);
  put('plain',0,2.66,0,1.89,.11,1.91,sand);
  // Short stepped lengths follow the slope, below the sight line.
  for(let i=0;i<6;i++){
    const u=x-.45+i*.69;
    box('hedge',u,ground(u,z-1.35)-.14,z-1.35,.71,.78,.66,'#65823b');
    if(i>=3)box('hedge',u,ground(u,z-.56)-.17,z-.56,.71,1.02,.93,'#843d41');
  }
  solid(x+1.27,z-1.35,4.14,.66);
  solid(x+2.31,z-.56,2.07,.93);
  const b=buf('pave',x,z),p=(u,t)=>{
    const v=edge(u)+t;
    return [u,ground(u,v)+(t<=0?.26:hongfuLift(u,v)??.06),v];
  };
  const joins=[0,.7,1.4,2.6,3.8,5,6.2,7.4,8.6,9.8,11];
  for(let i=1;i<joins.length;i++){
    const a=joins[i-1],c=joins[i];
    const row=[p(left,a),p(left,c),p(right,c),p(right,a)];
    b.quad(...row,[0,1,0],row.map(([X,,Z])=>[X/2,Z/2]),lin('#c3c2b4'));
  }
}
