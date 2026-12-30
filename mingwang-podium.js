import {birdCourtLamp} from './mingwang-lamp.js';
import {birdCourt,courtRail} from './mingwang-sculpture.js';
import {wonderlandLink,linkReturns,parkingEntry} from './mingwang-gate.js';
import {makeForecourt} from './mingwang-forecourt.js';
import {makeMingwangShops} from './mingwang-shops.js';
// Shared commercial bases, using the November 2024 approved plan.
// The estate photographs establish finishes, not the identity of tenants.
import {MeshStandardMaterial,DoubleSide,ShapeUtils,Vector2} from './lib/three.module.min.js';
import {arcade,first,second,third,fourth,eastPad,westPad,podiumRings,plazaLevel as y} from './mingwang-site.js';
import {makeMingwangCourt} from './mingwang-court.js';
import {makeEastCourtMingwang} from './mingwang-east.js';
import {makeMingwangTerrace} from './mingwang-terrace.js';
import {makeMingwangLinks} from './mingwang-links.js';

const bone='#efe6d6',ochre='#bd966e',rust='#963a2b',brass='#bc9461',slate='#383635',
  buff='#ddc09f',iron='#302c2e',tile='#c4bca8';
const tall=p=>p===eastPad||p===arcade;
function roof(W,p,h){
  const b=W.buf('plain',...p[0]),k=b.nv;
  const green=tall(p);
  const c=W.lin(green?'#667c56':'#aa9c88');
  for(const [x,z] of p)b.v(x,h,z,0,1,0,x/3,z/3,...c);
  for(const [a,f,d] of ShapeUtils.triangulateShape(p.map(q=>new Vector2(...q)),[]))
    b.tri(k+a,k+d,k+f);
}

// Project one continuous folded cornice. Bisect each angled joint so
// the fascia and soffit meet exactly at both re-entrant and outer bends.
function cornice(W,p,h){
  const n=p.length,mat=W.buf('white',...p[0]);
  const normals=p.map(([x,z],i)=>{
    const [X,Z]=p[(i+1)%n],L=Math.hypot(X-x,Z-z);
    return [(Z-z)/L,(x-X)/L];
  });
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  const rims=p.map(([x,z],i)=>{
    const [a,b]=normals[i],[c,d]=normals[(i+n-1)%n],q=1+a*c+b*d;
    return (v,y)=>[x+v*(a+c)/q,h+y,z+v*(b+d)/q];
  });
  for(const [i,a] of rims.entries()){
    const b=rims[(i+1)%n],[x,z]=normals[i];
    function run(v,y,V,Y,normal,color){
      mat.quad(a(v,y),b(v,y),b(V,Y),a(V,Y),normal,uv,W.lin(color));
    }
    run(-.19,.11,2.22,.11,[0,-1,0],'#dddacf');
    run(2.22,.11,2.22,.24,[x,0,z],'#6b797f');
    run(2.22,.24,2.22,.41,[x,0,z],'#394249');
    run(2.22,.41,-.19,.41,[0,1,0],'#424a4f');
    run(-.19,.41,-.19,0,[-x,0,-z],'#9a9384');
  }
}

// The green arched opening and striped valance are visible from both
// sides of the pedestrian promenade. The exact bay is an estimate.
function greenDoor(W,part,point,u,low,c,s){
  part(u,.52,low,4.65,.45,3.77,'#9a6557');
  part(u,.792,low,1.72,.11,2.77,'#172f30','metal');
  const q=W.buf('white',...first[8]);
  const steps=[[2.03,2,.76,'#0d693b'],[1.92,1.98,.91,'#238449'],
    [1.28,1.94,.97,'#138342'],[.79,1.46,1.01,'#26743c'],[.76,1.45,.854,'#14422a']];
  const v=(t,[w,h,d])=>point(u+w*Math.cos(t),d,low+1.29+h*Math.sin(t));
  for(let i=1;i<steps.length;i++){
    const a=steps[i-1],b=steps[i];
    const tint=W.lin(a[3]);
    for(let j=0;j<18;j++){
      const t=j*Math.PI/18,T=(j+1)*Math.PI/18,mid=(t+T)*.5;
      const z=(b[2]-a[2])/(a[0]-b[0]),h=Math.hypot(1,z);
      q.quad(v(t,a),v(T,a),v(T,b),v(t,b),[(s+z*c*Math.cos(mid))/h,
        z*Math.sin(mid)/h,(-c+z*s*Math.cos(mid))/h],[[0,0],[1,0],[1,1],[0,1]],tint);
    }
  }
  for(const side of [-1,1]){
    part(u+side*1.37,.849,low-.05,1.21,.213,1.35,'#208446','white');
    const icon=side===1?'#479a7e':'#b5596e',x=u+side*2.19;
    part(x,.949,low+.52,.33,.086,.59,icon,'white');
    part(x,.949,low+1.16,.183,.086,.187,icon,'white');
    for(const k of [-1,1])part(x+k*.091,.949,low,.098,.086,.53,icon,'white');
    part(u+side*.61,.884,low,.047,.04,1.72,'#609078','metal');
  }
  W.sign('TOILET',...point(u,.88,low+3.514),Math.atan2(s,-c),2.05,.49,
    {fg:['#ffcf43','#69caac','#f6c964','#6eb4de','#eb86ac','#dd9367'],fill:.9,glow:.83});
}

function front(W,p,i,h){
  const a=p[i],b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1];
  const L=Math.hypot(dx,dz),c=dx/L,s=dz/L,yaw=Math.atan2(-s,c);
  const at=(u,v)=>[a[0]+c*u+s*v,a[1]+s*u-c*v];
  const part=(u,v,Y,w,d,H,t,m='plain',tilt=0)=>{
    const [x,z]=at(u,v);
    W.box(m,x,Y,z,w,H,d,t,yaw,tilt);
  };
  const point=(u,v,Y)=>{const [x,z]=at(u,v);return [x,Y,z]};
  const band=(v,H,t,d,col,m)=>part(L/2,v,H,L+.041,d,t,col,m);
  // East-west gap at the lower end of the L. The upper shop floor
  // carries over a clear space between the tower and the arcade.
  const passage=p===arcade&&(i===0||i===9||i===10);
  const from=passage&&i===0?5.15:0,to=passage&&i===9?L-5.15:i===10&&passage?0:L;
  const party=p===westPad&&i===1||p===eastPad&&i===5;
  if(to>from){
    const [x,z]=at(from,.09),[X,Z]=at(to,.09);
    W.walls.push([x,z,X,Z]);
    part((to+from)/2,-.12,24,to-from,.24,13.45,ochre);
  }
  if(party)return;
  // Project the shop bays beyond the ground-floor fins of the residential shell.
  const poolside=p===first&&i>=7||p===second&&(i>=6||i===0);
  const wide=L>=4.6,red=poolside||tall(p)||p===westPad&&i===2||p===fourth&&[7,9,10].includes(i);
  const off=wide?.55:.22,transom=y+5.16;
  band(.07,transom-.31,h-transom+.31,.53,ochre);
  band(.12,h-.66,.69,.56,red?rust:buff);
  band(.095,h+.03,.078,.606,bone,'white');
  band(.73,transom-.53,.34,2.02,slate,'metal');
  band(1.675,transom-.535,.39,.19,red?rust:buff);
  band(1.782,transom-.46,.046,.048,brass,'metal');
  const n=Math.max(1,Math.round(L/6.44)),unit=L/n;
  if(wide){
    for(let j=0;j<n;j++){
      const u=unit*(j+.5),w=unit-.46;
      // Fang's street views show several independent elevations within
      // each run of storefronts. Only the main streets get projecting bays.
      const west=p===westPad&&i===2,corner=p===eastPad&&i===2,
        angle=p===fourth&&(i===6||i===10);
      const oriel=west&&(j===0||j===5||j===6)||corner&&j===2||angle&&j===0||
        p===first&&i===8&&j===1||p===second&&i===0&&j===0;
      const clipped=west&&(j===3||j===4)||corner&&j===1||angle&&j===2;
      if(clipped)continue;
      if(oriel){
        // Returned blue glass, jamb gaskets and a shadow gap under the
        // terracotta coping. Each fin has a bright folded bronze edge.
        const mid=transom-.105,H=h-mid-.23;
        part(u,.84,mid,unit-.073,1.61,H,iron,'metal');
        part(u,1.79,mid-.17,unit+.035,.43,.39,rust);
        part(u,.93,mid+H-.16,unit+.035,2.135,.32,rust);
        for(let k=0;k<5;k++){
          const stride=(unit-.6)/5,l=u+(k-2)*stride;
          part(l,1.689,mid+.263,stride-.052,.096,H-.506,
            k===1||k===4?'#608094':'#7795a4','mingGlass');
          part(l+stride/2,1.78,mid+.27,.029,.18,H-.515,brass,'metal');
        }
        for(const sign of [-1,1]){
          part(u+sign*(unit/2-.011),1.04,mid+.17,.124,1.69,H-.32,'#5c7585','mingGlass');
          part(u+sign*(unit/2-.106),1.75,mid+.13,.337,.397,H-.23,rust);
        }
        part(u,1.776,mid+H-1.13,unit-.6,.106,.073,slate,'metal');
        continue;
      }
      const surround=red&&j%4!==2?rust:buff;
      part(u,.4,transom-.15,w,.21,h-transom-.47,surround);
      if(W.compact){
        // The intermediate fins are as narrow as 29 mm. Preserve their
        // shadow line with a dark back and four separate panes in one draw.
        const glass=W.buf('mingGlass',...at(u,.624));
        const panel=(l,r,v,low,high,tint)=>glass.quad(
          point(l,v,low),point(r,v,low),point(r,v,high),point(l,v,high),
          [s,0,-c],[[0,0],[1,0],[1,1],[0,1]],W.lin(tint));
        panel(u-w/2+.25,u+w/2-.25,.598,transom+.22,h-1.08,iron);
        const stride=(w-.62)/4;
        for(let k=0;k<4;k++){
          const a=u+(k-2)*stride+.03;
          panel(a,a+stride-.06,.657,transom+.36,h-1.25,(j+k)%3?'#435b66':'#52707d');
        }
        part(u,.662,transom+1.59,w-.51,.087,.085,iron,'metal');
        continue;
      }
      for(const v of [-1,1]){
        part(u+v*(w/2-.11),.547,transom-.07,.053,.105,h-transom-.84,red?'#762f25':ochre);
        for(let k=1;k<6;k++)part(u+v*(w/2-.117),.565,transom-.09+k*.825,.203,.043,.021,slate,'metal');
      }
      part(u,.539,transom+.22,w-.5,.117,h-transom-1.3,iron,'metal');
      for(let k=0;k<4;k++){
        const l=(w-.62)/4;
        part(u+(k-1.5)*l,.616,transom+.36,l-.059,.082,h-transom-1.61,
          (j+k)%3?'#435b66':'#52707d','mingGlass');
      }
      part(u,.662,transom+1.59,w-.51,.087,.085,iron,'metal');
      part(u,.68,transom+.29,w-.51,.12,.101,brass,'metal');
      part(u,.69,h-1.26,w-.49,.12,.116,iron,'metal');
      part(u,1.41,transom-.572,w-.4,.105,.063,bone,'courtGlow');
      // A few recessed signs, separated by several glazing bays.
      if(j===1&&i%2===0||j===n-2&&n>=7&&i%2===1){
        part(u,.764,transom+.39,w-.92,.235,h-transom-1.89,'#1c1e26','metal');
        for(let k=-2;k<=2;k++)
          part(u+k*.14,.892,transom+1.05+.22*Math.abs(k),.095,.034,1.54-.39*Math.abs(k),k===0?rust:brass,'metal');
      }
    }
  }
  for(let j=0;j<=n;j++)part(unit*j,.31,transom-.135,.34,.78,h-transom-.21,red?rust:buff);
  // Pale stone surround over the main doors. Smaller display panels
  // echo it on the two angled streets. Recessed shadow lines divide
  // the cladding into broad courses instead of a single painted strip.
  const portal=(p===westPad&&i===2)?[4,2]:(p===eastPad&&i===2)?[1.5,1]:
    (p===fourth&&(i===6||i===10))?[2.5,1]:null;
  if(portal){
    const u=portal[0]*unit,w=portal[1]*unit,H=h-transom+.69,Y=transom-.57;
    part(u,1.066,Y,w,1.879,H,ochre);
    part(u,2.036,Y+.737,w-1.41,.122,H-1.61,iron,'metal');
    const q=(w-1.66)/portal[1];
    for(let col=0;col<portal[1];col++){
      const X=u+(col-(portal[1]-1)/2)*q;
      part(X,2.126,Y+.88,q-.08,.068,H-1.87,'#343e4a','mingGlass');
    }
    for(const v of [-1,1]){
      const l=u+v*(w/2-.32);
      for(let k=0;k<6;k++)part(l,2.033,Y+k*H/6,.636,.21,H/6-.031,k%2?'#dbb794':'#d5b490');
      part(l+v*.326,2.097,Y,.064,.123,H,brass,'metal');
    }
    for(let j=0;j<Math.round(w/1.18);j++){
      const step=w/Math.round(w/1.18);
      part(u-w/2+(j+.5)*step,2.139,h-.494,step-.028,.157,.612,buff);
    }
    part(u,2.044,Y+.617,w-1.14,.217,.12,rust);
    part(u,2.112,Y-.014,w+.019,.26,.19,slate,'metal');
  }
  if(to-from<.1)return;
  const N=Math.max(1,Math.round((to-from)/6.4)),step=(to-from)/N;
  for(let j=0;j<N;j++){
    // The entrance is built with the other numbered lobbies.
    if(p===westPad&&i===2&&(j===3||j===4))continue;
    const u=from+(j+.5)*step,[x,z]=at(u,.6);
    const inside=x>635&&x<758&&z> -712&&z< -638||
      x>758&&x<795&&z> -701&&z< -680;
    const low=inside?y:Math.max(W.ground(x,z),W.ground(...at(u-step/2,.6)),W.ground(...at(u+step/2,.6)))+.07;
    const w=step-.41;
    if(p===first&&i===8&&j===1){
      greenDoor(W,part,point,u,low,c,s);
      continue;
    }
    part(u,.21,low-.86,step,.88,.88,tile);
    part(u,off-.11,low,w+.17,.47,transom-.53-low,iron,'metal');
    if(step>3.6){
      const paneTop=Math.min(transom-.61,low+4.48),D=off+.146;
      const corners=[point(u+w/2,D,low),point(u-w/2,D,low),
        point(u-w/2,D,paneTop),point(u+w/2,D,paneTop)];
      const cell=p===westPad&&i===2?[0,9,5,12,13,6,2,8][j]:
        p===eastPad&&i===2?[3,8,4][j]:(7*i+5*j+podiumRings.indexOf(p))%16;
      const start=cell/16+.0006,end=(cell+1)/16-.0006;
      W.buf('mingShops',x,z).quad(...corners,[s,0,-c],[[start,0],[end,0],[end,1],[start,1]],[1,1,1]);
      for(const hand of [-1,1]){
        part(u+hand*w*.29,D+.035,low,.065,.085,paneTop-low-.83,iron,'metal');
        part(u+hand*.12,D+.072,low+.62,.033,.05,.81,brass,'metal');
      }
      if(transom-paneTop>1.04){
        const t=transom-.67-paneTop;
        for(let k=-1;k<=1;k++)part(u+k*w/3,D-.04,paneTop,w/3-.062,.147,t,
          k?'#53666a':'#63757d','mingGlass');
        part(u,D+.021,paneTop,w,.13,.11,brass,'metal');
      }
      if(p===westPad&&i===2&&j===2||p===eastPad&&i===2&&j===0||p===fourth&&i===10&&j===1){
        // Pale fluted band and two thin bronze stops above the shop.
        const top=transom-.51;
        part(u,.98,paneTop-.04,w+.41,.655,top-paneTop+.026,ochre);
        const count=Math.round(step/.194);
        for(let k=0;k<count;k++)part(u-step/2+(k+.5)*step/count,1.368,paneTop,.128,.167,top-paneTop-.06,buff);
        part(u,1.41,paneTop-.13,step,.35,.15,brass,'metal');
      }
      if((p===first&&i===8&&j===0)||(p===second&&i===0&&j===1)||(p===second&&i===8&&j===2)){
        // Narrow stripes below upper shop windows, as in the pool view.
        const pitch=(w-.61)/17;
        for(let k=0;k<17;k++){
          const color=k%2?'#f4eedc':'#416965',v=u+(k-8)*pitch;
          part(v,1.23,transom+.81,pitch+.001,1.43,.063,color,'white',-.477);
          part(v,1.86,transom+.224,pitch+.001,.073,.28,color,'white');
        }
      }
      if([0,2,3,9,11].includes(cell)&&((p===westPad&&i===2)||p===eastPad&&i===2||p===arcade&&i===8)){
        // Projecting striped fabric and the short vertical valance.
        const f=w/17;
        for(let k=0;k<17;k++){
          const tint=k%2?'#f2e8ce':'#b44635',v=u+(k-8)*f;
          part(v,D+.71,low+2.86,f+.002,1.53,.07,tint,'white',-.35);
          part(v,D+1.415,low+2.395,f+.002,.062,.243,tint,'white');
        }
      }
    }
    for(const sign of [-1,1]){
      const l=u+sign*(step/2-.112);
      if(W.compact){
        part(l,off-.09,low-.36,.224,.696,transom-low-.17,buff);
        continue;
      }
      part(l,off-.09,low-.36,.224,.696,transom-low-.17,buff);
      part(l,off+.253,low,.226,.038,.436,slate,'metal');
      for(let k=1;k<=4;k++)part(l,off+.269,low+k*.84,.226,.019,.023,ochre);
    }
  }
}

function serviceRoof(W){
  // Two pale service housings and the long north roof light.
  const h=y+12.5;
  for(const z of [-649.7,-641.8]){
    W.box('plain',710,h,z,3.38,1.46,4.51,buff);
    W.box('white',710,h+1.46,z,3.57,.19,4.64,bone);
    for(const dz of [-.895,.895]){
      W.cyl('metal',710,h+1.65,z+dz,.791,.139,slate,20);
      W.cyl('metal',710,h+1.79,z+dz,.21,.063,'#838b88',12);
      for(let j=-3;j<=3;j++)W.box('metal',710+j*.19,h+1.856,z+dz,.046,.052,1.54-.054*j*j,'#adb6ad');
    }
    for(let j=0;j<5;j++)
      W.box('metal',711.728,h+.27+j*.195,z,.114,.139,3.66,slate);
  }
  W.box('plain',667,h,-695.7,23.5,.41,3.26,buff);
  for(let j=0;j<14;j++){
    W.box('mingGlass',656.34+j*1.64,h+.41,-695.7,1.56,.17,3.1,'#aac1bf');
    W.box('metal',655.52+j*1.64,h+.4,-695.7,.09,.23,3.27,bone);
  }
  W.box('plain',639.5,h,-684.6,3.22,.9,9.6,bone);
  // Walkable strips beside the roof gardens, inspection hatches and
  // low borders. Leave the shafts and pergolas free of vegetation.
  for(const [x,z,w,d] of [[704,-638.52,24.5,1.11],[706.62,-648.7,1.19,19.4],
    [646.2,-674.8,1.16,28.8],[673,-692.04,53.18,1.01]]){
    const n=Math.ceil(Math.max(w,d)/1.52);
    for(let k=0;k<n;k++){
      const s=(k+.5)/n-.5;
      W.box('plain',x+(w>d?w*s:0),h,z+(w<d?d*s:0),w>d?w/n-.028:w,.059,w<d?d/n-.028:d,
        k%3?'#b4ae94':'#a2a28e');
    }
  }
  for(const [x,z,w,d]of [[703.2,-636.4,22.6,2.9],[641.4,-679.5,3.4,23.8]]){
    const n=Math.ceil(Math.max(w,d)/2.53);
    for(let j=0;j<=n;j++){
      const X=x+(w>d?w*(j/n-.5):0),Z=z+(w>d?0:d*(j/n-.5));
      for(const s of [-1,1])W.box('metal',X+(w<d?1.55*s:0),h,Z+(w>d?1.33*s:0),.12,2.36,.12,brass);
      W.box('metal',X,h+2.36,Z,w>d?.145:3.59,.15,w>d?3.15:.145,brass);
    }
    for(const s of [-1,1])W.box('metal',x+(w<d?1.55*s:0),h+2.23,z+(w>d?1.33*s:0),
      w>d?w:.14,.185,w>d?.14:d,brass);
  }
}

export function makeMingwangPodium(W){
  makeMingwangTerrace(W);
  makeForecourt(W);
  makeMingwangShops(W);
  makeMingwangCourt(W);
  makeEastCourtMingwang(W);
  makeMingwangLinks(W);
  W.mats.mingGlass??=new MeshStandardMaterial({vertexColors:true,metalness:.17,
    roughness:.24,envMapIntensity:1.27,side:DoubleSide});
  for(const ring of podiumRings){
    const h=y+(tall(ring)?12.5:11.5);
    roof(W,ring,h);
    if(ring===first||ring===second)cornice(W,ring,h);
    for(let j=0;j<ring.length;j++)front(W,ring,j,h);
  }
  W.box('plain',642.6,y+4.53,-662.96,17.43,.37,5.19,bone);
  serviceRoof(W);
  wonderlandLink(W);
  linkReturns(W);
  parkingEntry(W);
  birdCourt(W);
  courtRail(W);
  birdCourtLamp(W);
}

// Single entrance for 5座. The pavement rises about half a metre across
// the two bays. Let the three stone treads die into the uphill edge.
export function mingwangLobby(W,{x,z,name},numbers){
  const g=W.ground(x+6.45,z+.8)+.1;
  const part=(u,v,d,w,h,t,colour,m='plain')=>W.box(m,x+u,g+d,z+v,w,h,t,colour);
  for(let j=0;j<3;j++){
    const d=2.05-j*.316;
    part(0,d/2,-1,12.88,1-.153*(2-j),d,j===2?tile:'#9a9182');
    part(0,d-.018,-.05-.153*(2-j),12.86,.045,.05,bone);
  }
  part(0,.093,.0,12.89,37.15-g,.184,iron);
  // Bronze door frames and sidelights sit back from the fluted returns.
  const span=1.207;
  for(let k=-4;k<4;k++){
    part((k+.5)*span,.278,.045,span-.077,3.36,.132,'#9cabaf','lobbyGlass');
    part((k+.5)*span,.359,1.03,span-.042,.045,.041,brass,'metal');
    part(k*span,.331,0,.068,3.41,.201,slate,'metal');
  }
  part(0,.34,2.63,9.71,.094,.179,slate,'metal');
  for(const s of [-1,1]){
    part(s*.174,.477,.55,.056,1.25,.072,brass,'metal');
    for(const h of [.61,1.74])part(s*.174,.424,h,.052,.05,.113,brass,'metal');
    part(s*5.65,.58,-.66,1.58,37.95-g,1.05,ochre);
    for(let j=0;j<7;j++)part(s*(4.94+.218*j),1.158,0,.109,37.24-g,.186,buff);
    for(let j=0;j<8;j++)part(s*5.63,1.247,.13+j*.99,1.55,.028,.035,brass,'metal');
    part(s*4.79,1.41,0,.244,3.67,2.72,slate,'metal');
    part(s*4.79,2.78,.1,.162,3.46,.096,brass,'metal');
  }
  part(0,.587,3.46,10.96,37.12-g-3.46,.899,'#352824');
  part(0,1.684,3.346,11.17,.33,2.78,iron,'metal');
  for(const d of [3.353,3.64])part(0,3.085,d,11.22,.061,.102,brass,'metal');
  for(let i=-4;i<=4;i++)part(i*1.12,1.972,3.329,.072,.036,1.96,bone,'courtGlow');
  part(0,3.172,2.79,2.15,.993,.159,brass,'metal');
  const point=(u,h)=>[x+u,g+h,z+3.258];
  if(!numbers)W.sign(name,x,g+3.285,z+3.258,0,2.04,.87,
    {fg:'#ffe8b1',bg:'#163c3a',serif:true,glow:.82});
  else W.buf('blockNumber',x,z).quad(point(-1.02,2.85),point(1.02,2.85),
    point(1.02,3.72),point(-1.02,3.72),[0,0,1],numbers.get(name),[1,1,1]);
  W.sign('祈福名望天下',x,y+2.53,z+1.11,0,10.73,2.49,
    {fg:'#eac388',bg:'#302a2a',serif:true,fill:.62,glow:1.08});
}
