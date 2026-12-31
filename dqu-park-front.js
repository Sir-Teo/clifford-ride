// At the eastern end of the arched rows the projecting rooms, enclosures
// and upper drying racks vary from one half of a frontage to the next.
import {dquPlants} from './dqu-plants.js';
import {funingGrille} from './dqu-funing.js';

const pale=[.689,.679,.61],steel=[.367,.388,.385],white=[.773,.788,.758],dark=[.054,.047,.032];
const uv=[[0,0],[1,0],[1,1],[0,1]];

// Left and right as seen from the facing road. Only add a named
// alteration where at least one of the approach cameras shows it.
const openings={
  1351:[{white:true,shade:true},{}],
  1348:[{}, {white:true,enclosed:true,lanterns:true,flowers:true}],
  1347:[{flowers:true,drying:true,shade:true},{drying:true}],
  1384:[{drying:true},{flowers:true}],
  1345:[{white:true,enclosed:true,bars:true},{blue:true,shade:true,bars:true}],
  1437:[{screen:true},{flowers:true}],
  1432:[{flowers:true},{white:true,grille:true}],
  1428:[{screen:true},{pinwheel:true,grille:true}],
  1426:[{grille:true},{flowers:true}],
  1427:[{white:true,bars:true},{grille:true,bars:true}],
  1436:[{shade:true,drying:true},{}],
  1434:[{bars:true},{drying:true,shade:true}],
  1433:[{drying:true},{screen:true}],
  1430:[{shade:true},{flowers:true}],
  1431:[{white:true,rack:true,drying:true,shade:true,flowers:true},{drying:true,flowers:true}],
  1392:[{bars:true,shade:true},{flowers:true,grille:true}],
  1386:[{bars:true},{shade:true,flowers:true}],
  1420:[{},{}],
  1417:[{white:true,shade:true,flowers:true},{white:true,enclosed:true,flowers:true}],
  1418:[{flowers:true,shade:true},{white:true,bars:true,flowers:true}],
  1390:[{},{white:true}],
  1388:[{white:true},{}],
  1387:[{},{}],
  1424:[{bars:true},{}],
  1385:[{bars:true},{}]
};
export const parkWing=(id,sign)=>openings[id][sign<0?0:1];

// Globe with separate rings, metal cap, suspension wire and short tassel.
function hangingLight(f,s,y,d){
  const {beam,point,emit,n,pane,side}=f,gold=[.864,.418,.051];
  // Crossed faces meet the front beam above and the collars below.
  function cord(a,b,r,c){
    pane(s-r,s+r,y+a,y+b,d,c,'metal');
    side(s,y+a,y+b,d-r,d+r,c,false,'metal');
  }
  cord(.177,.36,.009,dark);
  for(const dir of [-1,1])beam(s-.069,s+.069,y+.158*dir-.022,y+.158*dir+.022,d-.064,d+.064,gold,'metal');
  cord(-.373,-.158,.018,[.66,.041,.012]);
  const p=(u,v)=>point(s+.228*Math.cos(u)*Math.cos(v),y+.161*Math.sin(v),d+.228*Math.sin(u)*Math.cos(v));
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,b=(i+1)*Math.PI/6,m=(a+b)/2;
    for(let j=-2;j<2;j++){
      const v=j*.65,V=v+.65,w=Math.atan(.228/.161*Math.tan((v+V)/2));
      const u=Math.cos(m)*Math.cos(w),h=Math.sin(m)*Math.cos(w);
      const normal=[n[2]*u+n[0]*h,Math.sin(w),-n[0]*u+n[2]*h];
      const A=p(a,v),B=p(a,V),C=p(b,V),D=p(b,v);
      emit('plain',A,B,C,D,normal,i%2?[.7,.027,.014]:[.875,.052,.014],uv);
      // Two gold patches high on the street side. The marks are illegible.
      if(!j&&(i===2||i===3)){
        const mark=(x,y)=>A.map((t,k)=>((1-x)*t+x*D[k])*(1-y)+((1-x)*B[k]+x*C[k])*y+.003*normal[k]);
        emit('plain',mark(.5,.1),mark(.17,.5),mark(.5,.9),mark(.83,.5),normal,gold,uv);
      }
    }
  }
}
// 1348, right bay only. The adjacent panorama separates the folding
// silver stand on the canopy from the white window behind it.
function dryingStand(f,s,y,rail){
  const {point,emit,beam,flat,n,pane}=f;
  const h=y+3.066,d=2.42,l=s-1.77,r=s+1.77;
  flat(l,r,h,1.35,d,pale);
  flat(l,r,h-.034,1.35,d,[.49,.46,.39],false);
  beam(l,r,h-.071,h+.007,d-.06,d,steel,'metal');
  for(const u of [l,s-.59,s+.59,r])
    beam(u-.024,u+.024,h-.097,h-.034,1.34,d,steel,'metal');
  for(const u of [l+.13,r-.13])
    beam(u-.028,u+.028,y-.46,h-.048,rail-.028,rail+.028,steel,'metal');
  for(const k of [-1,1])hangingLight(f,s+k*1.28,h-.397,d-.03);
  const top=h+1.32;
  for(const z of [1.55,2.12]){
    for(const k of [-1,1]){
      const a=s+k*.39,b=s-k*.39;
      emit('metal',point(a-.017,h,z),point(a+.017,h,z),point(b+.017,top,z),point(b-.017,top,z),n,white,uv);
    }
    beam(s-1,s+1,top,top+.028,z-.014,z+.014,white,'metal');
  }
  for(let i=-5;i<=5;i++)flat(s+i*.196-.013,s+i*.196+.013,top+.015,1.55,2.12,white,false,'metal');
  // The rectangular inset has two leaves within the arched reveal.
  for(const u of [s-1,s,s+1])pane(u-.052,u+.052,y+4.33,y+5.98,.855,white,'metal');
  for(const t of [4.31,5.92])pane(s-1.052,s+1.052,y+t,y+t+.087,.862,white,'metal');
}

function spinner({beam,emit,point,n},s,y,d){
  beam(s-.014,s+.014,y-.97,y+.05,d-.018,d+.018,steel,'metal');
  const colors=[[.899,.087,.117],[.101,.29,.81],[.16,.779,.645],
    [.85,.508,.1],[.85,.148,.029],[.891,.053,.37]];
  const v=(k,r,t)=>point(s+Math.cos(k)*r,y+Math.sin(k)*r,d+t);
  for(const [i,tint] of colors.entries()){
    const u=i*Math.PI/3;
    emit('white',v(u,.023,.013),v(u,.29,.026),v(u+.52,.348,.065),v(u+.83,.19,.083),n,tint,uv);
  }
  beam(s-.049,s+.049,y-.047,y+.047,d,d+.089,[.88,.76,.22],'metal');
}

export function parkAlterations(f,e,site,env,sign){
  const {bi,base:y,lo,buf,rng}=env,{point,pane,beam,flat,side,emit,n}=f;
  const q=parkWing(bi,sign),mid=e.length/2+2.986*sign;
  const l=mid-1.435,r=mid+1.435;
  if(q.shade){
    const a=mid-1.786,b=mid+1.786,h=y+9.087;
    const roof=(u,d)=>point(u,h-.123*d,d);
    emit('white',roof(a,0),roof(b,0),roof(b,1.47),roof(a,1.47),
      [.122*n[0],.993,.122*n[2]],q.blue?[.067,.506,.632]:[.65,.71,.704],uv);
    beam(a,b,h-.228,h-.178,1.427,1.48,steel,'metal');
    for(let j=0;j<=6;j++){
      const u=a+(b-a)*j/6;
      emit('metal',roof(u-.017,0),roof(u+.017,0),roof(u+.017,1.48),roof(u-.017,1.48),
        [.122*n[0],.993,.122*n[2]],steel,uv);
      if(j===1||j===5)beam(u-.017,u+.017,h-.228,h-.183,.889,1.44,steel,'metal');
    }
  }
  if(q.flowers){
    // Little pots occupy a metal shelf just beyond the upper sill.
    const a=mid-.92,b=mid+.85;
    beam(a,b,y+7.16,y+7.223,.91,1.23,steel,'metal');
    dquPlants({s:(a+b)*.5,y:y+7.223,d:1.085,w:1.64,point,buf,x:e.x,z:e.z,dx:e.dx,dz:e.dz,rng,
      seed:bi*991+sign});
  }
  if(q.rack||q.bars){
    const d=q.rack?1.319:1.097,h=y+3.745;
    for(const s of [mid-1.29,mid+1.29]){
      beam(s-.019,s+.019,h,h+1.23,d-.026,d+.018,white,'metal');
      beam(s-.026,s+.026,h+.96,h+1,.83,d,white,'metal');
    }
    for(const a of [.07,.603,1.184])beam(mid-1.32,mid+1.32,h+a,h+a+.029,d-.02,d+.019,white,'metal');
    for(let i=-7;i<=7;i++)pane(mid+.162*i-.01,mid+.162*i+.01,h+.08,h+1.21,d,white,'metal');
  }
  if(q.grille){
    beam(l,r,lo,y,0,1.13,pale);
    funingGrille(f,l,r,y);
  }
  if(q.enclosed||q.screen){
    const d=Math.min(site.door.gardenDepth-.73,1.436),h=y+2.662;
    beam(l,r,lo,y+.166,0,d,pale);
    const tint=q.enclosed?[.327,.383,.384]:[.035,.164,.117];
    pane(l,r,y+.163,h,d,tint,'foyer');
    for(const end of [l,r])side(end,y+.163,h,0,d,tint,end===r,'foyer');
    for(let j=0;j<=5;j++){
      const u=l+(r-l)*j/5;
      beam(u-.024,u+.024,y+.135,h,d-.026,d+.045,q.enclosed?white:steel,'metal');
    }
    for(const z of [.267,2.47])beam(l,r,y+z,y+z+.058,d-.026,d+.035,white,'metal');
    flat(l,r,h,0,d+.167,pale);
    beam(l,r,h-.039,h+.026,d+.141,d+.196,steel,'metal');
    if(q.lanterns)dryingStand(f,mid,y,site.door.gardenDepth-.64);
  }
  if(q.pinwheel)spinner(f,mid+.59,y+1.747,site.door.gardenDepth-.483);
}
