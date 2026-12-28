// Western service hall, between the second and third west apartment rows.
// See docs/shan-north.md for the street views and height uncertainty.
export const sill=14.68;
const plaster='#e2e2d9',tile='#d8d6cf',rib='#b9aa96',band='#bcbab0',charcoal='#3e403e';
const h=7.35;

// Retain the unmodified DEM on the road and under all the neighbours.
// The bank drops off quickly to the north and eases into the uphill lawn.
function bankRise(x,z,ground){
  if(x< -1303||x> -1277||z<27||z>56)return 0;
  const dx=Math.max(0,Math.abs(x+1288)-6.6),dz=Math.max(0,Math.abs(z-41.6)-8.3);
  const dist=Math.hypot(dx,dz);
  const verge=(x+1298.4)*.8869+(z-22)*.4622;
  const t=Math.min(1,(6-dist)/4.53,(verge-4.3)/2.92,(x+1303)/2.6,(-1277-x)/3.1);
  return t>0?Math.max(0,sill-.072-ground(x,z))*t*t*(3-2*t):0;
}

// Use the exact diagonal of each rendered metre square. The steep
// corners can differ from the smooth design grade by a quarter metre.
function bankVertex(x,z,ground){
  return ground(x,z)+(bankRise(x,z,ground)||-.064);
}
export function bankLift(x,z,ground){
  if(x< -1303||x>=-1277||z<27||z>=56)return 0;
  const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j;
  const h=bankVertex(i,j,ground)*(1-Math.max(u,v))+bankVertex(i+1,j+1,ground)*Math.min(u,v)
    +(u>v?bankVertex(i+1,j,ground)*(u-v):bankVertex(i,j+1,ground)*(v-u));
  return Math.max(0,h-ground(x,z));
}

function grass({ground,buf,lin}){
  const at=(x,z)=>[x,bankVertex(x,z,ground),z];
  for(let x=-1303;x< -1277;x++)for(let z=27;z<56;z++){
    if(x> -1295&&x< -1282&&z>33&&z<49)continue;
    const A=at(x,z),B=at(x,z+1),C=at(x+1,z+1),D=at(x+1,z),p=[A,B,C,D];
    if(p.every(([x,y,z])=>y<ground(x,z)))continue;
    const sx=(A[1]+B[1]-C[1]-D[1])*.5,sz=(A[1]+D[1]-B[1]-C[1])*.5,n=Math.hypot(sx,1,sz);
    buf('hedge',x,z).quad(...p,[sx/n,1/n,sz/n],p.map(([x,,z])=>[x*.91,z*.91]),lin('#ffcc89'));
  }
}

export function makeShanUtility(env,s){
  const {box,walls,tops,lin,buf}=env,{x,z,width,depth,p}=s;
  const a=width/2,b=depth/2;
  for(let i=0;i<4;i++)walls.push([...p[i],...p[(i+1)%4]]);
  tops.push({shanAncillary:s,p,st:3,name:'',floors:1,lo:sill,top:sill+h+.42});
  grass(env);
  const block=(u,y,v,w,H,d,c,m='plain')=>box(m,x+u,sill+y,z+v,w,H,d,c);
  block(0,-3.48,0,width,3.48,depth,band,'pave');
  block(0,0,0,width,h,depth,plaster);
  block(0,h,0,width,.046,depth,'#958e84','pave');
  block(0,-.17,0,width+.22,.193,depth+.22,band);
  for(const sign of [-1,1])for(const end of [true,false]){
    const half=end?a:b,face=end?b:a;
    const strip=(u,y,out,w,H,d,c,m)=>{
      if(end)block(u,y,sign*(face+out),w,H,d,c,m);
      else block(sign*(face+out),y,u,d,H,w,c,m);
    };
    strip(0,h-.15,0,2*half+.15,.15,.17,band);
    strip(0,h,-.085,2*half-(end?0:.35),.35,.176,plaster);
    strip(0,h+.35,-.083,2*half+(end?.1:-.39),.07,.23,tile);
    if(!end&&sign<0)continue;
    for(const side of [-1,1]){
      strip(side*(half-.64),-.03,.045,.35,h-.12,.11,rib);
      for(const y of [.27,2.45,4.72]){
        const u=side*(half-2.1);
        strip(u,y,.018,1.08,1.06,.048,charcoal);
        for(let i=0;i<10;i++)strip(u,y+.042+i*.1,.071,1,.053,.053,'#878680','metal');
      }
      strip(side*(half-2.1),3.64,.34,1.55,.13,.74,band);
    }
  }

  // Looking east. Narrow tiled wings step forward between the inset
  // pairs of steel leaves, a projecting curved hood over the centre.
  const front=(u,y,out,w,H,d,c,m='plain')=>block(-a-out,y,u,d,H,w,c,m);
  for(const edge of [-1,1]){
    front(edge*7.14,0,.097,2.3,h-.17,.21,tile);
    front(edge*5.76,0,.17,.47,h-.15,.36,rib);
    front(edge*3.21,0,.126,.99,h-.15,.26,plaster);
    front(edge*2.55,0,.191,.34,h-.15,.4,rib);
    for(let i=1;i<7;i++){
      front(edge*7.14,i,.205,2.295,.022,.014,band);
      for(const u of [2.55,5.76])front(edge*u,i,u===2.55?.397:.354,.35,.023,.024,'#958a79');
    }
  }
  // Only the broad front of each blade is visible at cycling height.
  // Single faces avoid hundreds of hidden sides behind the louvers.
  function louvre(u,y,out,w,H){
    front(u,y,out,w,H,.056,charcoal,'metal');
    const n=Math.round(H/.096),step=H/n;
    for(let i=0;i<n;i++){
      const at=(s,t)=>[x-a-out-.039-.042*t,sill+y+step*(i+.73-.57*t),z+u+s*(w/2-.026)];
      buf('metal',x-a,z+u).quad(at(-1,1),at(1,1),at(1,0),at(-1,0),
        [-.79,.61,0],[[0,0],[1,0],[1,1],[0,1]],lin(i%3?'#83817b':'#797871'));
    }
  }
  for(const d of [-1,1]){
    for(const y of [.09,2.14,4.27,5.93]){
      louvre(.92*d,y,.052,1.09,1.06);
      louvre(7.14*d,y,.244,.96,.96);
    }
    const u=d*4.61;
    for(const y of [4.27,5.93])louvre(u,y,.05,1.18,.86);
    front(u,0,.038,1.86,3.56,.079,charcoal,'metal');
    for(const q of [-1,1]){
      louvre(u+q*.438,.044,.088,.839,1.047);
      louvre(u+q*.438,1.724,.088,.839,1.736);
      front(u+q*.438,1.15,.107,.828,.503,.058,'#71777a','metal');
    }
    front(u,0,.142,.067,3.52,.045,charcoal,'metal');
    front(u,1.339,.212,.221,.062,.137,charcoal,'metal');
    front(u,3.56,.354,2.21,.161,.748,band);
    front(u,3.53,.33,2.19,.036,.67,'#888578');
    front(u-d*1.24,1.39,.286,.389,.222,.052,'#747473','metal');
    // Yellow warning with dark/red print. Individual words are occluded.
    front(u-.36,1.168,.147,.523,.467,.037,'#d79f23','metal');
    for(const j of [0,1,2])front(u-.36,1.24+.139*j,.172,j===1?.139:.369,.045,.021,
      j===1?'#863d18':'#674a26');
  }
  for(let i=0;i<13;i++){
    const u=.349*(i-6),reach=1.041-.103*u*u;
    front(u,3.31,reach/2,.35,.151,reach,band);
  }
  walls.push([x-a-.24,z-b,x-a-.24,z+b]);
}
