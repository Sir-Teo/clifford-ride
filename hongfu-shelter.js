// The westbound booth opposite the 学院路 junction, distinct from the
// smaller 学院路 kiosk. See docs/road-backgrounds.md for the two passes.
import {TorusGeometry} from './lib/three.module.min.js';
import {clippedHedge} from './street-hedge.js';

const white='#f4f3ed',edge='#c2c8c6',steel='#839091',rubber='#292d30';
const kerb=x=>x<191.7?-601.5+(x-191.7)*.2/26.6:-603.3-(x-227.7)*.05;

function shelter(W){
  const x=219.07,z=-605.47,y=W.ground(x,z)+.268;
  const box=(u,h,v,w,H,d,c=white,m='white')=>
    W.box(m,x+u,y+h,z+v,w,H,d,c);
  box(0,-.34,0,2.57,.36,1.48,steel);
  box(0,.02,0,2.49,.865,1.39,edge);
  box(0,.885,0,2.45,1.454,1.344,'#354b52','metal');
  for(const s of [-1,1]){
    // Pale recessed wall panels and dark sash seals beneath the eaves.
    box(0,.111,.698*s,2.331,.695,.025);
    for(const u of [-.795,0,.795]){
      box(u,.932,.678*s,.712,1.32,.021,u===0?'#506a73':'#60767a','metal');
      box(u,2.134,.692*s,.753,.055,.031,edge);
    }
    for(const u of [-.397,.397])box(u,.86,.706*s,.046,1.459,.053,edge);
    for(const u of [-1.218,1.218])box(u,.02,.666*s,.096,2.34,.106);
    box(0,.827,.702*s,2.58,.077,.112);
    box(1.232*s,.928,0,.025,1.32,1.186,s>0?'#60737e':'#476064','metal');
    box(1.25*s,1.462,0,.039,.031,1.21,edge);
    box(1.25*s,1.445,-.199,.05,.86,.038,edge);
    box(1.262*s,.826,0,.118,.074,1.38);
    box(1.24*s,2.127,0,.068,.084,1.232,edge);
  }
  // Glazed door at the west end, visible on the return trip.
  box(-1.271,0,0,.062,.849,1.037,white);
  for(const v of [-.532,.532])box(-1.269,0,v,.067,2.304,.059);
  box(-1.323,.906,.447,.044,.17,.032,steel,'metal');
  box(-1.32,.009,0,.14,.039,1.125,edge);
  // The violet panels are clear, but the writing does not resolve.
  box(0,.975,.749,.825,.825,.031,edge);
  box(0,1.011,.771,.764,.757,.022,'#565488');
  for(const [h,w] of [[1.62,.49],[1.48,.61],[1.42,.48],[1.36,.62],[1.3,.55],[1.23,.59],[1.12,.34]])
    box(0,h,.785,w,h===1.62?.036:.014,.007,'#babcd6');
  box(1.26,.116,0,.036,.655,1.148,white);
  box(1.29,.309,-.021,.022,.316,.471,'#7265a1');
  for(let i=0;i<3;i++)box(1.304,.397+.065*i,-.021,.01,.017,.337,'#d0d1e6');
  // Shallow barrel roof. Fill the end cheeks under the curved drip trim.
  box(0,2.268,0,2.606,.069,1.46,steel);
  box(0,2.337,0,2.905,.083,1.757,edge);
  // One continuous arch across both end windows. The two bus passes
  // establish the overhang, while its depth and the shadow line are fitted.
  const roof=W.buf('white',x,z),uv=[[0,0],[1,0],[1,1],[0,1]];
  const [cap,shade,cheek]=[white,edge,'#d8ddda'].map(W.lin);
  const point=(i,u,h)=>{
    const v=(i-6)*.152;
    return [x+u,y+(h<0?2.417:2.607-.22*v*v+h),z+v];
  };
  const band=(i,a,b,H,h,n,c)=>roof.quad(point(i,a,H),point(i+1,a,H),
    point(i+1,b,h),point(i,b,h),n,uv,c);
  for(let i=0;i<12;i++){
    const t=Math.atan(.44*(i-5.5)*.152),c=Math.cos(t),s=Math.sin(t);
    band(i,-1.4785,1.4785,.054,.054,[0,c,s],cap);
    band(i,1.4785,-1.4785,0,0,[0,-c,-s],shade);
    for(const side of [-1,1]){
      const lip=side*1.4785,end=side*1.4115,n=[side,0,0];
      band(i,lip,lip,side>0?.054:0,side>0?0:.054,n,cap);
      band(i,end,end,side>0?0:-1,side>0?-1:0,n,cheek);
    }
  }
  for(const s of [-1,1])box(0,2.407,.916*s,2.979,.069,.042,white);
  W.solid(x,z,2.57,1.48);
  clippedHedge(W,()=>-606.68,216.47,221.93,.724,.82,[.129,.221,.044],-.1,true);
}

function guardrail(W){
  const x=219.1,z=kerb(x)-.27,yaw=Math.atan(.05),length=4.2;
  const rise=t=>W.ground(t,kerb(t)-.27)+.251;
  const slope=Math.atan((rise(x+length/2)-rise(x-length/2))/length);
  const y=(rise(x+length/2)+rise(x-length/2))/2;
  // Six chords keep each arc within 3 mm of the circular profile.
  const hoop=new TorusGeometry(.086,.015,4,6,Math.PI);
  for(const h of [.129,.845])W.box('white',x,y+h,z,length,.048,.051,white,yaw,0,slope);
  for(let i=-10;i<=10;i++){
    const X=x+i*.196,Z=kerb(X)-.27,Y=y+i*.196*Math.tan(slope);
    W.put('white',hoop,W.at(X,Y+.89,Z,yaw),white);
    for(const d of [-.086,.086])W.box('white',X+d,Y+.16,Z-.05*d,.027,.734,.03,white,yaw);
  }
  for(const d of [-2.1,0,2.1]){
    const X=x+d,Z=kerb(X)-.27,Y=rise(X);
    W.box('metal',X,Y-.11,Z,.281,.137,.32,steel,yaw);
    W.box('white',X,Y,Z,.086,1.034,.086,white,yaw);
    W.box('metal',X,Y+1.034,Z,.104,.028,.105,edge,yaw);
  }
  W.solid(x,z,length+.12,.119,yaw);
}

// Keep the striped separators on the kerb, leaving both side roads
// and the full moving vehicle envelope free.
function separator(W,x,z){
  const y=W.ground(x,z)+.243;
  W.box('white',x,y-.115,z,.368,.155,.368,rubber);
  let h=.04,r=.161;
  for(let i=0;i<4;i++){
    W.cyl('white',x,y+h,z,r,.1,i%2?'#ffcb36':rubber,9,r-.022);
    h+=.1;r-=.022;
  }
  W.cyl('white',x,y+h,z,r,.034,rubber,9);
  W.solid(x,z,.293,.293);
}

export function hongfuShelter(W,items){
  const r=W.roads[568];
  if(r?.n!=='鸿福路'||r.w!==9||r.one!==1||r.p[6]?.join()!=='238.8,-598.6'||
    r.p[7]?.join()!=='227.7,-598.8'||r.p[8]?.join()!=='191.7,-597'||
    W.roads[570]?.p[2]?.join()!=='209.1,-605.2'||W.roads[332]?.p[5]?.join()!=='227.7,-598.8')return;
  shelter(W);
  guardrail(W);
  for(const x of [184,186.4,188.8,191.2,193.6,196,198.1,212.8,215.2,222.4])
    separator(W,x,kerb(x)-.34);
  // Three parked scooters beside the tree east of the side crossing.
  for(const [x,z,a,c] of [[243.42,-605.34,.12,[.051,.062,.077]],
      [246.08,-604.87,.92,[.47,.024,.024]],[247.37,-604.91,.92,[.387,.019,.022]]])
    items.push({x,z,k:5,s:Math.PI+a,c});
}
