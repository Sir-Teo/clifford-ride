// 天湖居 1–3, west side, on 祈福天湖一街. See docs/horizon-west.md.
// The long rear elevation has two lift halls separated by a stone pier.
// u increases along the wall, d towards the street, y is world height.
import {segmentDistance} from './navigation.js';

const ends=[
  [1256.8,264.1,1264.9,284.5],
  [1273.6,297.4,1269,318.9],
  [1265.8,332.7,1261.3,354.2]
];
export function horizonWest(name,p){
  const id=['1座','2座','3座'].indexOf(name);
  if(id<0||p.length!==12)return false;
  const [x,z,X,Z]=ends[id];
  return p[9][0]===x&&p[9][1]===z&&p[10][0]===X&&p[10][1]===Z;
}

const cream='#e5dcc9',pale='#eeeae2',bronze='#8d7550',grey='#58574f',frame='#333729';
const step=1.92;
function local(e,box){
  const {x,z,dx,dz}=e,angle=Math.atan2(-dz,dx);
  const plan=(u,d)=>[x+dx*u-dz*d,z+dz*u+dx*d];
  const pt=(u,y,d)=>[x+dx*u-dz*d,y,z+dz*u+dx*d];
  const beam=(u,y,d,w,h,l,c,m='plain')=>box(m,...pt(u,y,d),w,h,l,c,angle);
  return {plan,pt,beam};
}

// The dark fanlight is above each separate set of double doors. Use the
// existing number sheet at the pier between them. No new address labels.
export function horizonDoors(e,box,buf,letters){
  const {x,z,dx,dz,name}=e,{pt,beam}=local(e,box),y=e.sill??e.y+.327;
  for(const s of [-1,1]){
    const m=1.883*s;
    for(const hand of [-1,1]){
      beam(m+hand*.548,y,.038,1.079,2.312,.072,'#628079','lobbyGlass');
      beam(m+hand*1.105,y,.073,.066,2.395,.097,frame,'metal');
      beam(m+hand*.119,y+.724,.186,.034,.912,.037,'#e6c381','metal');
      for(const h of [.792,1.544])beam(m+hand*.119,y+h,.121,.036,.032,.123,bronze,'metal');
    }
    beam(m,y,.087,.045,2.35,.062,frame,'metal');
    beam(m,y+.042,.082,2.153,.119,.036,bronze,'metal');
    beam(m,y+2.308,.073,2.25,.083,.086,bronze,'metal');
    beam(m,y+2.431,.062,2.269,.056,.071,cream);
    beam(m,y+.873,.079,2.136,.017,.009,bronze,'metal');
  }
  beam(.58,y+.993,.074,.163,.345,.08,'#3a3735','metal');
  beam(.58,y+1.189,.118,.109,.097,.015,'#829495','metal');
  for(let i=0;i<3;i++)beam(.58,y+1.038+.036*i,.119,.084,.011,.009,bronze,'metal');
  beam(0,y+2.014,.094,.671,.371,.064,frame,'metal');
  buf('blockNumber',x,z).quad(pt(-.311,y+2.053,.13),pt(.311,y+2.053,.13),
    pt(.311,y+2.343,.13),pt(-.311,y+2.343,.13),[-dz,0,dx],letters.get(name),[1,1,1]);
}

export function transom(e,beam,detail){
  const y=e.sill??e.y+.327,mid=y+3.386;
  for(const side of [-1,1]){
    const x=1.883*side;
    beam(x,y+2.61,.064,2.24,1.55,.083,'#44585a','foyer');
    for(const k of [-1,1]){
      beam(x+1.118*k,y+2.564,.129,.068,1.647,.053,frame,'metal');
      beam(x,mid+.786*k,.129,2.26,.064,.055,frame,'metal');
      const point=(u,h)=>[e.x+u*e.dx-.138*e.dz,h,e.z+u*e.dz+.138*e.dx];
      detail.quad(point(x-1.09,mid-k*.736-.032),point(x+1.09,mid+k*.736-.032),
        point(x+1.09,mid+k*.736+.032),point(x-1.09,mid-k*.736+.032),
        [-e.dz,0,e.dx],[[0,0],[1,0],[1,1],[0,1]],[.038,.031,.022]);
    }
    if(third(e)){
      // A dark circle crosses the eight spokes above each pair of doors.
      const p=(i,r)=>{
        const a=i*Math.PI/10,u=x+Math.cos(a)*r;
        return [e.x+u*e.dx-.147*e.dz,mid+Math.sin(a)*r,e.z+u*e.dz+.147*e.dx];
      };
      for(let i=0;i<20;i++)detail.quad(p(i,.502),p(i,.539),p(i+1,.539),p(i+1,.502),
        [-e.dz,0,e.dx],[[0,0],[1,0],[1,1],[0,1]],[.038,.031,.022]);
    }
    beam(x,mid-.77,.131,.043,1.54,.048,frame,'metal');
    beam(x,mid-.026,.131,2.2,.042,.048,frame,'metal');
  }
}

// Four projecting fascia courses under a short balcony. The two
// outer piers have brown stone boots and much lighter tiled shafts.
function porch(e,beam,at){
  const y=e.y+.327,H=e.base+6.2,lintel=y+4.493;
  const back=e.name==='13座'?.61:0;
  beam(0,lintel,1.622-back/2,8.378,.438,3.285-back,pale);
  for(let j=0;j<4;j++){
    const d=3.28+j*.098-back;
    beam(0,lintel+.142+j*.176,d*.5,8.41+j*.126,.136,d,j===3?'#c0bdb3':'#e2e3df');
    beam(0,lintel+.28+j*.176,d*.5-.04,8.37+j*.126,.043,d-.052,'#958c7b');
  }
  for(const s of [-1,1]){
    const m=3.665*s,d=2.702-back,base=at(m,d)-.42;
    beam(m,base,d,1.011,y+.972-base,.818,'#9c7050');
    for(const j of [0,1])beam(m,y+.382*j+.181,d,1.017,.019,.825,'#765d4a');
    beam(m,y+.956,d,1.118,.135,.916,'#b59979');
    beam(m,y+1.089,d,.967,lintel-y-1.089,.71,pale);
    if(first(e)||third(e)){
      for(const h of [1.42,2.56,3.7])for(const off of [0,.295])
        beam(m,y+h+off,d,.979,.019,.721,'#786e62');
    }else for(let j=0;j<5;j++)beam(m,y+1.114+j*.74,d,.979,.019,.721,'#9e9889');
    beam(m,lintel,1.421-back/2,.963,.419,2.885-back,pale);
  }
  beam(0,lintel+.729,.693,6.43,H-lintel-.729,1.406,'#e0e0da');
  for(const m of [-2.54,0,2.54])beam(m,lintel-.028,1.281,.239,.033,.235,'#eeddbc','shoreLens');
}

function arcade(e,beam,detail,pt){
  const half=e.length*.5,cap=e.base+6.2,y=e.y+.327,base=e.low-2.17;
  // Leave the outer corners open between the quarried stone piers.
  beam(0,base,-.112,7.24,cap-base,.221,'#c9ba9e');
  for(const s of [-1,1]){
    const width=half-3.59,mid=(half+3.59)*.5*s;
    // At 1座, the shared court and the southern corner of 3座 the
    // back wall turns into the side arcade behind the pillars.
    // Leave the back of the south diamond panel on its wall.
    const turn=s>0&&first(e)?1.351:third(e)||first(e)||second(e)?2.529:0;
    beam(mid-s*turn/2,base,-2.568,width-turn,cap-base,.135,'#817f70');
    beam(mid,cap-.71,-1.23,width,.718,2.507,pale);
    beam(3.565*s,base,-1.21,.128,cap-base,2.535,cream);
    beam(mid,base,-1.243,width,y-.03-base,2.604,'#ad9a82');
    for(const u of [3.725,7.084,half-.527]){
      beam(u*s,base,-.3,.909,cap-.706-base,.823,'#f9f2df','shoreStone');
      beam(u*s,cap-.932,-.27,.972,.223,.884,'#d8cbb8');
    }
    // Small key joints across the return and central column.
    for(let j=0;j<=4;j++){
      const h=y+.036+j*1.024;
      for(const [u,w] of [[s*3.316,.26],[s*.369,.36]])
        detail.quad(pt(u-w,h,.0225),pt(u+w,h,.0225),pt(u+w,h+.012,.0225),pt(u-w,h+.012,.0225),
          [-e.dz,0,e.dx],[[0,0],[1,0],[1,1],[0,1]],[.337,.266,.178]);
    }
    beam(s*3.266,base,.046,.436,y+.173-base,.126,'#87674c');
    // The 5座 west opening has a diagonal grille in horizon-five.js.
    if(first(e)&&s>0){
      // The dark diamond panel is behind the south stair.
      beam(8.685,y+.911,-2.483,1.467,1.791,.066,'#aa9479');
      for(const n of [-1,1]){
        beam(8.685+.711*n,y+.902,-2.419,.04,1.798,.034,frame,'metal');
        beam(8.685,y+1.768+.861*n,-2.417,1.462,.044,.033,frame,'metal');
      }
    }else if(!turn&&(e.south!==5||s>0))for(let j=0;j<4;j++)beam(s*8.676,y+1.078+j*.209,-2.483,1.258,.076,.093,'#4d5447');
  }
  beam(0,cap-.714,.064,e.length+.017,.688,.127,pale);
  const count=e.south?3:4,rise=e.south===6?.095:e.south?.124:.141;
  for(let j=0;j<count;j++){
    const d=e.south?e.depth-.338*j:step-.293*j,h=y-rise*(count-1-j);
    beam(0,base,d*.5,6.683,h-base,d,'#b7a285');
    beam(0,h-.023,d*.5+.008,6.702,.036,d+.019,cream);
    beam(0,h-.049,d+.009,6.686,.021,.024,'#5b5347');
  }
}

export function horizonApron(e,roads,side=false){
  const path=roads[241],{plan}=local(e);
  const outline=Array.from({length:side?5:17},(_,j)=>{
    const u=side?8.71+(j-2)*.475:(j-8)*.455;
    // For 13 the far side of the road is under 9 m from the door.
    // Start the upper bound within the lane to find the near kerb.
    let lo=1.5,hi=e.name==='13座'?6:e.south&&e.south!==7?7:16;
    for(let i=0;i<15;i++){
      const d=(lo+hi)/2,p=plan(u,d);
      if(path.p.some((q,k)=>k&&segmentDistance(...p,q,path.p[k-1])<path.w*.5+.124))hi=d;
      else lo=d;
    }
    return [u,lo];
  });
  return outline;
}

// Tile surface follows the grade right to the dark band against the kerb.
const first=e=>e.name==='1座'&&e.x===1260.85&&e.z===274.3;
const third=e=>e.name==='3座'&&e.x===1263.55&&e.z===343.45;
const second=e=>e.name==='2座'&&e.x===1271.3&&e.z===308.15;
function paving(W,e,pt,outline,start){
  // The wheel solver samples the paving mesh under the parked pair.
  const {ground,buf,lin}=W,west=first(e)||second(e)||third(e);
  const tile=buf(west?'pave':'plain',e.x,e.z);
  const rows=Math.ceil((Math.max(...outline.map(p=>p[1]))-start)/.69)+2;
  const q=([u,d],j)=>{
    const v=j===rows?d:start+(d-.222-start)*j/(rows-1),p=pt(u,0,v);
    p[1]=ground(p[0],p[2])+.065;
    return p;
  };
  for(let k=1;k<outline.length;k++)for(let j=0;j<rows;j++){
    const a=outline[k-1],b=outline[k];
    const edge=(outline.length===17&&(k===1||k===16))||j===rows-1;
    const p=[q(a,j),q(b,j),q(b,j+1),q(a,j+1)];
    const colour=west&&!edge?[1.52,1.574,1.685]:lin(edge?'#505557':(k+j)%3?'#e2cbb1':'#dbc1a6');
    tile.quad(...p,[0,1,0],p.map(([x,,z])=>[(x+z)*.45,(x-z)*.45]),colour);
  }
}

export function horizonPortico(W,e){
  const {ground,box,buf,walls}=W,{plan,pt,beam}=local(e,box);
  const at=(u,d)=>ground(...plan(u,d));
  porch(e,beam,at);
  arcade(e,beam,buf('white',e.x,e.z),pt);
  transom(e,beam,buf('metal',e.x,e.z));
  paving(W,e,pt,e.outline,1.798);
  for(const s of [-1,1]){
    const m=s*3.666,shift=e.name==='13座'?.61:0;
    walls.push([...plan(m-.52,3.15-shift),...plan(m+.52,3.15-shift)]);
    for(const u of [m-.52,m+.52])walls.push([...plan(u,3.15-shift),...plan(u,2.234-shift)]);
  }
  const toe=e.south?e.depth:step;
  walls.push([...plan(-3.34,toe),...plan(3.34,toe)]);
}

// A dark edging course follows the paving. The curb cuts across the
// forecourt at a different angle at each tower.
export function horizonLift(e,x,z){
  const u=(x-e.x)*e.dx+(z-e.z)*e.dz;
  if(Math.abs(u)>3.64)return 0;
  const d=(z-e.z)*e.dx-(x-e.x)*e.dz;
  if(d<1.798)return 0;
  const outline=e.outline;
  const k=u/.455+8,i=Math.min(outline.length-2,Math.max(0,Math.floor(k)));
  const a=outline[i][1],b=outline[i+1][1];
  return d<=a+(b-a)*(k-i)?.065:0;
}

// Beside the brick walk, a low conical lamp shade and a row of small
// palm clumps. Keep the photographed scooters at the sides of the steps.
export function horizonGarden(W,e,items,scooters){
  const {ground,box,cyl,walls}=W,{plan,beam}=local(e,box),n=parseInt(e.name);
  for(const s of [-1,1]){
    const [x,z]=plan(s*(n===13?6.563:5.878),n===2?3.14:n===13?1.74:1.98);
    items.push({x,z,k:1,s:.704+.027*(n%4),stretch:.876+.039*s,azimuth:s+n});
    if((s<0&&n===2)||(s>0&&n===1)){
      const [X,Z]=plan(s*6.964,n===1?2.87:4.13);
      items.push({x:X,z:Z,k:1,s:.603,stretch:1.14,azimuth:1.32});
    }
    for(let i=0;i<4;i++){
      const [X,Z]=plan(((n===13?6.61:5.04)+.76*i)*s,n===2?2.42:1.13);
      items.push({x:X,z:Z,k:2,s:.686+.056*i,c:[.44,.69,.25]});
    }
    if(n===3&&e.x===1263.55&&e.z===343.45){
      // Both machines point south along the foot of the stairs.
      const [x,z]=plan(1.975*s,2.438);
      scooters.push({x,z,k:5,s:Math.atan2(e.dx,e.dz)+s*.035,c:s<0?[.023,.125,.177]:[.701,.117,.046]});
    }
  }
  if(first(e)){
    const [x,z]=plan(2.021,2.508);
    scooters.push({x,z,k:5,s:Math.atan2(e.dx,e.dz),c:[.53,.035,.039]});
    for(const [u,d,r,c]of [[-8.111,-1.401,.052,[.229,.024,.063]],[-9.192,-1.161,-.108,[.063,.193,.236]]]){
      const [x,z]=plan(u,d);
      scooters.push({x,z,k:5,s:Math.atan2(-e.dz,e.dx)+r,deckY:e.y+.297,c});
    }
    for(const u of [4.87,5.39,5.92]){
      const [x,z]=plan(u,2.747);
      items.push({x,z,k:2,s:.805,c:[1.916,2.328,.632]});
    }
  }else if(second(e)){
    // A pair along the left border and a staggered row of three on
    // the right. All point into the court with their tails to the road.
    for(const [u,d,a,c]of [[-2.963,4.774,.103,[.356,.035,.037]],[-1.979,3.453,.135,[.056,.044,.041]],
      [1.596,3.481,-.061,[.074,.121,.369]],[2.553,3.561,-.111,[.891,.621,.068]],
      [2.364,5.872,.218,[.115,.103,.116]]]){
      const [x,z]=plan(u,d);
      scooters.push({x,z,k:5,s:Math.atan2(e.dz,-e.dx)+a,c});
    }
    // Pale circular pavers flush with the lawn flank the forecourt.
    for(const s of [-1,1])for(const [u,d]of [[4.471,5.517],[4.157,6.374],[4.819,7.05]]){
      const [x,z]=plan(s*u,d);
      cyl('plain',x,ground(x,z)-.122,z,.257,.156,'#cfc4b6',10);
    }
    const [x,z]=plan(-4.929,4.52),h=ground(x,z);
    cyl('metal',x,h-.103,z,.069,.571,'#413b35',8);
    cyl('shoreLens',x,h+.467,z,.076,.152,'#efe5d1',8);
    cyl('metal',x,h+.61,z,.103,.093,'#372f2b',8,.051);
    walls.push([x-.067,z,x+.067,z]);
    const site=plan(4.678,4.461),H=ground(...site);
    walls.push([site[0]-.032,site[1],site[0]+.032,site[1]]);
    beam(4.678,H-.109,4.461,.05,.512,.047,'#6e7673','metal');
    beam(4.678,H+.373,4.531,.051,.052,.174,'#949b97','metal');
    beam(4.678,H+.329,4.606,.071,.068,.065,'#707471','metal');
  }else{
    const [x,z]=plan(n===3?-5.36:n===13?7.47:5.36,n===13?1.82:2.915);
    const y=ground(x,z),dark='#302d26';
    cyl('metal',x,y-.109,z,.043,1.885,dark,8);
    cyl('metal',x,y-.064,z,.105,.151,dark,8,.075);
    cyl('shoreLens',x,y+1.731,z,.093,.204,'#fef8e4',10,.168);
    cyl('metal',x,y+1.902,z,.267,.098,dark,10,.054);
    cyl('metal',x,y+1.985,z,.042,.058,dark,8);
    walls.push([x-.056,z,x+.056,z]);
  }
  // Bronze-brown capping and a shallow faceted rail above the canopy.
  const h=e.base+6.2;
  beam(0,h-.12,.949,6.93,.164,1.883,pale);
  for(const side of [-1,1]){
    beam(3.433*side,h+.016,1.01,.065,.961,1.754,grey,'metal');
    beam(3.433*side,h+.932,1.044,.083,.072,1.754,frame,'metal');
  }
  for(let i=0;i<6;i++){
    const u=1.14*(i-2.5);
    beam(u,h+.089,1.824,1.113,.848,.04,'#668486','foyer');
    beam(u-.57,h+.017,1.844,.043,.979,.05,frame,'metal');
    beam(u,h+.921,1.845,1.148,.066,.066,bronze,'metal');
  }
}
