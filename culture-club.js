// 祈福文化会所网球场. The name refers to the courts. The two halls
// retain unnamed records pending confirmation of their uses.
import * as T from './lib/three.module.min.js';
import {courtBanks as floodlights,lightBanks} from './culture-lights.js';
import {lightCourt} from './court-lighting.js';
import {atClubBay,atClubThreshold,clubBays,clubEntries,clubParking,clubShade,clubThresholds} from './culture-approach.js';
import {courtEdges,coveredRow,baselineSeats} from './culture-fittings.js';
import {wallSeed} from './architecture.js';
import {cultureHall,hallCourt,hallEnd,hallLift,hallPalms,hallStep} from './culture-hall.js';

const hash=a=>Array.isArray(a)?a.reduce((h,n)=>Math.imul(31,h)+n|0,0):null;
const rect=(x,z,X,Z)=>[[x,z],[x,Z],[X,Z],[X,z]];
const disc=(x,z,r)=>Array.from({length:48},(_,j)=>[x+r*Math.cos(j*Math.PI/24),z+r*Math.sin(j*Math.PI/24)]);
const north=rect(647,-474.6,681,-458);
export function cultureClubModel(data){
  const old=data.buildings?.[5766],roads=data.roads;
  if(data.cultureClub||old?.[0]!==5||old[1]!==2||old[2]!==1||old[3]!==''||old[5]!==2||
    hash(old[4])!==-431881708||hash(roads?.[174]?.[5])!==-489076392||
    hash(roads?.[230]?.[5])!==183870613||hash(roads?.[698]?.[5])!==1415546293||
    !data.pools?.some(p=>p.join(',')==='641,-443,667,-392')||
    !data.sport?.some(p=>p.join(',')==='blue,673,-425,700,-393')||
    !data.sport.some(p=>p.join(',')==='courts,703,-424,745,-393'))return data;
  // Yield to a future survey that includes the pale northern roof.
  for(const record of data.buildings){
    const p=record?.[4];
    if(!Array.isArray(p)||p.length<6||p.length%2)return data;
    let x=Infinity,z=Infinity,X=-Infinity,Z=-Infinity;
    for(let j=0;j<p.length;j+=2){
      x=Math.min(x,p[j]);X=Math.max(X,p[j]);z=Math.min(z,p[j+1]);Z=Math.max(Z,p[j+1]);
    }
    if(x<6810&&X>6470&&z< -4580&&Z> -4746)return data;
  }
  const hall=[5,2,1,'',north.flat().map(v=>Math.round(v*10)),2];
  return {...data,cultureClub:{old,plan:[old,hall]}};
}

// Maintain the original grade for the pool, the neighbouring street and
// the narrow eastern practice court where the terrain starts to rise.
const apron=[[671,-427,703,-391.4],[703,-427,735.6,-391.4],[735.6,-418,751.7,-391.4]];
const walks=[[634,-457.6,677.1,-445.1],[636.3,-471,641,-457.6],[651,-458,669,-457.6],
  [669.5,-445.1,673,-427],[673,-430.5,732,-427],[687,-432,692,-430.5],
  [639.2,-445.1,668.8,-444.8],...clubEntries];
const plays=[[716.5,-418.3,23.4,14.6],[719,-400,28,14.4],[743.6,-404.9,12.8,22.7]];
const courtRects=plays.map(([x,z,w,d])=>rect(x-w/2,z-d/2,x+w/2,z+d/2));
const lanes=[679,695],netZ=-409.2;
const trees=[[617,-479],[623,-483],[630,-483],[639,-480],[644,-472],
  [638.2,-442.5],[637.1,-431],[637.7,-410],[637.1,-397.2],
  [677.8,-454.6],[690,-461],[699,-457.4],[706,-450.9],[707.4,-445.2],
  [716,-441.4],[720,-437.8],[724,-434.7],[710,-434.5],[702.9,-433.1],
  [674.4,-434.6],[617,-381.2],[640,-387.2],[649,-387],
  [659,-387.8],[669,-386.6],[679,-386.4],[688,-386.6],
  [709,-387.6],[718,-387.2],[739,-387.4],[749,-386.7],[756,-397.8],[756,-407]]
  .map(([x,z],i)=>({x,z,k:i>=5&&i<=9?1:0,s:.76+(i*7%6)*.057})).concat(hallPalms);
const beds=[[648,-457.5,656,-456.2],[672,-457.5,676,-456.2],
  [676,-429.8,683,-428.5],[708,-429.8,716,-428.5],
  [671,-390.4,680,-389.4],[707,-390.4,721,-389.4],[738,-390.4,748,-389.4]];
const lawn=[690.8,-444.8],radius=11.82;
export const cultureClubMap={
  decks:[...walks.concat(hallCourt).map(v=>rect(...v)),disc(...lawn,14.32),...apron.map(v=>rect(...v))],
  beds:[disc(...lawn,radius),...beds.map(v=>rect(...v))],trees:trees.concat(clubShade()),courts:courtRects,
  tennis:lanes.map(x=>rect(x-5.485,netZ-11.885,x+5.485,netZ+11.885))
};
export function cultureClubBlocked({x,z,k}){
  // Preserve the existing cars, lights and trees across the diagonal road.
  if(k<3&&(atClubBay(x,z,.51)||atClubThreshold(x,z)))return true;
  if(k===4||x<606.1||x>758.5||z< -487||z> -374.96)return false;
  if(x<611)return z>=-487&&z<=hallEnd;
  if(z> -383.2)return x>693&&x<705||x>726.4&&x<735.6;
  return z>Math.max(-486,.78945*x-1016.6);
}
const within=(x,z,[a,b,c,d])=>x>=a&&x<=c&&z>=b&&z<=d;
export function cultureClubLift(x,z,ground){
  const front=hallLift(x,z,ground);
  if(front)return front;
  if(atClubBay(x,z))return .094;
  if(x<606||x>752||z< -472||z> -374.7)return 0;
  if(atClubThreshold(x,z))return .085;
  if(apron.some(a=>within(x,z,a)))return .104;
  const r=Math.hypot(x-lawn[0],z-lawn[1]);
  if(r<=14.32)return .114;
  if(walks.some(a=>within(x,z,a)))return .085;
  return 0;
}

const ivory='#f4eedf',stone='#bcac94',iron='#384344',white='#fff9ed',sage='#306854';
const pane=[[.002,.002],[.248,.002],[.248,.248],[.002,.248]];
const uv=(w,h)=>[[0,0],[w,0],[w,h],[0,h]];
function wallFace({box,buf,lin},[x,z],[X,Z]){
  const L=Math.hypot(X-x,Z-z),dx=(X-x)/L,dz=(Z-z)/L;
  const ry=Math.atan2(-dz,dx);
  const pos=(u,y,v)=>[x+u*dx-v*dz,y,z+u*dz+v*dx];
  const block=(u,y,v,w,h,d,c,m='plain')=>box(m,...pos(u,y,v),w,h,d,c,ry);
  function panel(u,y,v,w,h,c,m='plain',id,tex){
    const a=u-w/2,b=u+w/2;
    buf(m,x,z).quad(pos(a,y,v),pos(b,y,v),pos(b,y+h,v),pos(a,y+h,v),
      [-dz,0,dx],tex??(id===undefined?uv(w/3,h/3):pane),lin(c),id);
  }
  return {L,ry,pos,panel,block};
}
function hall(env,b,i){
  const {box,walls,tops,cyl}=env;
  const p=[];
  for(let j=0;j<b[4].length;j+=2)p.push([b[4][j]/10,b[4][j+1]/10]);
  // West source is wound in the other direction. Preserve the original
  // ring for downstream navigation, use outward-facing sides for relief.
  // The west hall keeps two storeys down to hallStep only.
  const d=i?16.6:470+hallStep,x=i?664:623.5,z=i?-466.3:-470+d/2,w=i?34:21;
  const edges=rect(x-w/2,z-d/2,x+w/2,z+d/2);
  const lo=i?30.345:30.235,roof=lo+(i?8.25:7.76);
  // The shops have the white mosaic of the terraces, 09004800121705021545506489B.
  box(!i&&env.mats?.bquTile?'bquTile':'plain',x,29.51,z,w,roof-29.51,d,i?ivory:'#e6e8e6');
  for(let j=0;j<4;j++){
    walls.push([...p[j],...p[(j+1)%4]]);
    if(!i&&(j===0||j===3))continue;
    const {L,block,panel}=wallFace(env,edges[j],edges[(j+1)%4]);
    const n=Math.max(4,Math.round(L/4.42)),span=L/n;
    block(L/2,29.67,.034,L,.92,.08,stone);
    block(L/2,lo+3.79,.08,L,.29,.24,stone);
    block(L/2,lo+4.08,.16,L,.14,.38,white);
    block(L/2,roof-.41,.12,L,.26,.3,stone);
    block(L/2,roof,-.12,L,.64,.24,ivory);
    block(L/2,roof+.64,-.09,L,.11,.35,iron,'metal');
    for(let k=0;k<n;k++){
      const u=(k+.5)*span;
      const entry=i?j===1&&(k===3||k===4):
        (j===0||j===2)&&(k===8||k===2);
      block(u-span/2+.18,lo,.095,.37,roof-lo-.29,.24,ivory);
      for(let f=0;f<2;f++){
        const door=entry&&!f,a=span-(entry?.81:1.16),y=lo+f*4+(door?.015:f?.86:.71);
        const h=f?2.29:door?3.29:2.58;
        panel(u,y,.056,a,h,iron,'metal');
        if(!entry&&(k+3*j)%6===3){
          for(let l=0;l<15;l++)panel(u,y+.04+l*(h-.13)/15,.075,a+.08,.073,'#918b7c','metal');
        }else{
          panel(u,y+.076,.073,a-.16,h-.16,door?'#35514e':'#456268','dquPane',wallSeed(5766,4*i+j,2*k+f));
          const pieces=door?2:3;
          for(let l=1;l<pieces;l++)panel(u-a/2+a*l/pieces,y,.095,.066,h,iron,'metal');
          panel(u,y+h-.59,.096,a,.068,iron,'metal');
          if(door){
            for(const r of [-.14,.14])block(u+r,y+.83,.13,.045,.63,.065,white,'metal');
            block(u,y-.18,.58,a+.31,.17,1.24,stone);
          }
        }
        if(!door)block(u,y-.14,.119,a+.27,.14,.28,white);
      }
      if(entry){
        // Narrow projecting shade with a fluted soffit.
        block(u,lo+3.41,.97,span-.03,.18,2.06,'#537d76','metal');
        block(u,lo+3.51,2,span,.21,.17,white);
        for(let r=-2;r<=2;r++)block(u+r*.81,lo+3.29,1,.09,.13,1.87,stone);
      }
    }
  }
  if(i){
    box('plain',x,roof,z,w-.78,.63,d-.8,'#fff8e3');
    for(let j=-13;j<=13;j++)box('metal',x+j*1.22,roof+.63,z,.061,.092,d-.81,'#d1c9bc');
  }else{
    cultureHall(env,wallFace(env,edges[0],edges[1]),wallFace(env,edges[3],edges[0]));
    // Two staggered white strips and a wider southern cover.
    box('plain',x,roof+.009,z,w-.55,.043,d-.58,'#837e75');
    for(const [X,Z,W,D] of [[617.7,-433,6.55,24],[630.7,-435,4.12,29],
      [620,-418,11,3.65]]){
      box('plain',X,roof+.052,Z,W,.76,D,white);
      for(let q=1;q<D/1.75;q++)box('metal',X,roof+.81,Z-D/2+q*1.75,W,.064,.045,'#c8c1b4');
    }
    for(const X of [618,624,630])for(const Z of [-463,-455,-413.4]){
      box('metal',X,roof+.052,Z,3.33,1.06,2.48,'#b8b7aa');
      for(const off of [-.78,.78]){
        cyl('metal',X+off,roof+1.112,Z,.69,.084,iron,12);
        for(let r=0;r<3;r++)box('metal',X+off,roof+1.196,Z,1.22,.075,.07,stone,r*Math.PI/3);
      }
    }
  }
  tops.push({p,st:5,name:'',lo,floors:2,top:roof+(i?.75:1.28),cultureClub:true});
}

// The northern slab combines one basketball half with a short practice
// court. The other two games run across the south and along the east.
const green='#62885f',red='#ab5546';
function paint(env){
  const {patch,speck}=env;
  for(const [a,b,c,d] of walks){
    const approach=b===-391.4;
    const deck=patch(a,b,c,d,approach?14:6,(g,w,h)=>{
      g.fillStyle='#cebda4';g.fillRect(0,0,w,h);
      g.strokeStyle='#afa38d';g.lineWidth=.023;
      for(let z=0;z<h;z+=1.08)for(let x=0;x<w;x+=1.08){
        if(approach){
          g.fillStyle=['#c5bbab','#bdb3a5','#c8bcac','#cfc4b4'][Math.floor(x*3+z*8)%4];
          g.fillRect(x,z,1.08,1.08);
          g.strokeStyle='#8d8679';g.lineWidth=.042;
        }
        g.strokeRect(x,z,1.08,1.08);
      }
      if(approach){
        for(const x of [.1,.48,w-.61,w-.22]){
          g.fillStyle='#918671';g.fillRect(x,0,.136,h);
        }
        g.fillStyle='#a49b8c';g.fillRect(0,h-.4,w,.4);
      }
      speck(g,w,h,w*h*3,.049);
    },.085);
    if(approach)lightCourt(deck,env.night,floodlights,8,.37);
  }
  const [x,z]=lawn,R=14.32;
  patch(x-R,z-R,x+R,z+R,10,(g,w,h)=>{
    g.translate(R,R);
    for(const [r,c] of [[R,'#b6a589'],[R-.14,'#dbceb4'],[radius+.18,'#ac9c81'],[radius,'#719443']]){
      g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.fill();
    }
    g.strokeStyle='#a99c84';g.lineWidth=.038;
    for(let i=0;i<54;i++){
      g.rotate(Math.PI/27);
      g.beginPath();g.moveTo(radius,0);g.lineTo(R,0);g.stroke();
    }
    g.beginPath();g.arc(0,0,R,0,2*Math.PI);g.clip();g.translate(-R,-R);speck(g,w,h,6200,.077);
  },.114);

  // The upper slab has one large key in the west and two short keys
  // facing each other across the east side. Only the latter use yellow.
  function training(g,w,h){
    g.save();
    g.translate(-w/2,-h/2);
    g.lineWidth=.093;g.strokeStyle='#f4f0e4';
    g.fillStyle=green;g.fillRect(0,0,w,h);g.strokeRect(0,0,w,h);
    g.fillStyle=red;g.fillRect(0,h/2-2.45,5.8,4.9);g.strokeRect(0,h/2-2.45,5.8,4.9);
    g.beginPath();g.arc(5.8,h/2,1.8,-Math.PI/2,Math.PI/2);g.stroke();
    g.beginPath();g.arc(1.575,h/2,6.75,-1.38,1.38);g.stroke();
    g.beginPath();g.arc(14.2,h/2,1.78,Math.PI/2,1.5*Math.PI);g.fill();g.stroke();
    g.beginPath();g.moveTo(14.2,0);g.lineTo(14.2,h);g.stroke();
    g.translate(19.4,h/2);
    g.strokeStyle='#e7ce65';
    g.beginPath();g.arc(0,0,1.02,0,2*Math.PI);g.fill();g.stroke();
    g.beginPath();g.moveTo(-4,0);g.lineTo(4,0);g.stroke();
    for(let j=0;j<2;j++){
      g.rotate(Math.PI);
      g.fillRect(-1.56,-h/2,3.12,3.1);g.strokeRect(-1.56,-h/2,3.12,3.1);
      g.beginPath();g.arc(0,-h/2,3.56,0,Math.PI);g.stroke();
    }
    g.restore();
  }
  function basket(g,w,h){
    g.save();g.scale(w/28,h/15);
    g.fillStyle=green;g.fillRect(-14,-7.5,28,15);
    g.lineWidth=.093;g.strokeStyle='#f2f0de';
    g.strokeRect(-14,-7.5,28,15);
    g.beginPath();g.moveTo(0,-7.5);g.lineTo(0,7.5);g.stroke();
    g.fillStyle=red;
    g.beginPath();g.arc(0,0,1.8,0,Math.PI*2);g.fill();g.stroke();
    for(let j=0;j<2;j++){
      g.rotate(Math.PI);
      g.fillRect(-14,-2.45,5.8,4.9);g.strokeRect(-14,-2.45,5.8,4.9);
      g.beginPath();g.arc(-8.2,0,1.8,0,Math.PI*2);g.stroke();
      g.beginPath();g.moveTo(-14,-6.6);g.lineTo(-11.1,-6.6);
      g.arc(-12.425,0,6.75,-1.37,1.37);g.lineTo(-14,6.6);g.stroke();
      g.beginPath();g.arc(-12.425,0,1.25,-Math.PI/2,Math.PI/2);g.stroke();
    }
    g.restore();
  }
  for(const [k,[a,b,c,d]] of apron.entries()){
    const surface=patch(a,b,c,d,27,(g,w,h)=>{
      g.fillStyle=k?'#9c5348':'#578363';g.fillRect(0,0,w,h);
      if(!k){
        for(const x of lanes){
          g.save();g.translate(x-a,netZ-b);
          g.fillStyle='#456eac';g.fillRect(-5.485,-11.885,10.97,23.77);
          g.lineWidth=.075;g.strokeStyle='#f9f7ec';
          g.strokeRect(-5.485,-11.885,10.97,23.77);
          g.strokeRect(-4.115,-11.885,8.23,23.77);
          g.strokeRect(-4.115,-6.4,8.23,12.8);
          g.beginPath();g.moveTo(0,-6.4);g.lineTo(0,6.4);g.stroke();
          g.restore();
        }
      }else{
        const subset=k===1?plays.slice(0,2):plays.slice(2);
        for(const game of subset){
          const [x,z,W,D]=game;
          g.save();g.translate(x-a,z-b);
          if(game===plays[0])training(g,W,D);
          else if(k===1)basket(g,W,D);
          else {g.rotate(Math.PI/2);basket(g,D,W)}
          g.restore();
        }
        // Agility ladder along the outside sideline in the Amap view.
        g.lineWidth=.062;g.strokeStyle='#ebede0';
        const U=k===1?4.3:13.6,V=k===1?21.8:6.5;
        g.strokeRect(U,V,k===1?6:.58,k===1?.58:6);
        for(let j=1;j<10;j++){
          g.beginPath();
          if(k===1){g.moveTo(U+j*.6,V);g.lineTo(U+j*.6,V+.58)}
          else {g.moveTo(U,V+j*.6);g.lineTo(U+.58,V+j*.6)}
          g.stroke();
        }
        if(k===1){
          // The yellow training rectangle crosses onto the south slab.
          g.strokeStyle='#dcc254';g.lineWidth=.083;
          g.strokeRect(17.2,10.65,9.8,9.8);
        }
      }
      // Fine slab seams pass through the painted areas.
      g.strokeStyle='rgba(24,38,36,.3)';g.lineWidth=.037;
      for(let i=0;i<w;i+=5.31)for(let j=0;j<h;j+=5.07)g.strokeRect(i,j,5.31,5.07);
      speck(g,w,h,w*h*7,.033);
    },.104,.91,false);
    lightCourt(surface,env.night,floodlights,8,1.03);
  }
}

// A fine diamond mesh has open areas on both sides. The short opaque
// curtains between some of the courts use a separate colour and height.
function meshMaterial(mats){
  if(mats.cultureMesh)return;
  const n=64,rgba=new Uint8Array(4*n*n);
  for(let i=0;i<n*n;i++){
    const x=i%n,y=i>>6;
    rgba[4*i]=rgba[4*i+1]=rgba[4*i+2]=255;
    rgba[4*i+3]=(x+y)%32<2||(x-y+n)%32<2?255:0;
  }
  const map=new T.DataTexture(rgba,n,n);
  map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;
  mats.cultureMesh=new T.MeshStandardMaterial({map,vertexColors:true,alphaTest:.014,transparent:true,depthWrite:false,side:T.DoubleSide});
  mats.cultureGlass=new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.4,
    roughness:.15,metalness:.2,side:T.DoubleSide,depthWrite:false});
}
const forest='#234939';
// A windbreak hangs below the centre rail on the tennis divider.
// Its hem clears the court and the cloth pulls taut at each fence post.
// Expose the lighter east mesh where the photographs show the other hoops.
function windbreak({buf,lin},x,z,Z,y,Y){
  const b=buf('cultureTrim',x,z),segments=12;
  const at=(j,r)=>{
    const a=j/segments,t=Math.sin(Math.PI*a),p=10*a+.072*z;
    const bow=.06*t+.026*Math.sin(p*3+r)*t;
    const height=.188+r*1.705-(.072+.053*(1-r))*t+.039*Math.sin(p)*t*(1-r);
    return [x+.051+bow,y+(Y-y)*a+height,z+(Z-z)*a];
  };
  for(let j=0;j<segments;j++){
    const a=at(j,0),d=at(j,1),c=at(j+1,1),p=at(j+1,0);
    const k=(a[0]-p[0])/(p[2]-a[2]),n=1/Math.hypot(k,1);
    const tint=lin(j%4===2?'#355e50':'#3c6858');
    b.quad(a,d,c,p,[n,0,n*k],uv(1,1),tint);
    b.quad(p,c,d,a,[-n,0,-n*k],uv(1,1),tint);
  }
}
function screen(env,a,b,h=3.55,drape=false){
  const {ground,walls,box,buf,lin}=env;
  const {L,ry,pos}=wallFace(env,a,b),n=h<2?6:Math.ceil(L/3.15);
  const joint=j=>{
    const [x,,z]=pos(j*L/n,0,0);
    const low=ground(x,z)+.104,high=h<2?.914+.156*(1-2*j/n)**2:h;
    return [x,low,z,low+high];
  };
  const post=(x,y,z,Y)=>box('metal',x,y-.041,z,.082,Y-y+.14,.082,forest);
  for(let i=0;i<n;i++){
    const [x,y,z,Y]=joint(i),[u,v,w,V]=joint(i+1);
    const panel=(m,Y,V,c,d,off=0)=>{
      const sx=Math.sin(ry),sz=Math.cos(ry),dx=sx*off,dz=sz*off;
      buf(m,x,z).quad([x+dx,y,z+dz],[u+dx,v,w+dz],[u+dx,V,w+dz],[x+dx,Y,z+dz],
        [sx,0,sz],uv(L/n*d,h*d),lin(c));
    };
    panel('cultureMesh',Y,V,forest,3.5);
    if(drape&&i!==0)windbreak(env,x,z,w,y,v);
    if(h>2){
      const bottom=(y+v)/2;
      const pitch=Math.atan2(v-y,L/n);
      const length=Math.hypot(L/n,v-y);
      box('metal',(x+u)/2,bottom+1.76,(z+w)/2,length,.052,.055,sage,ry,0,pitch);
      if(!drape){
        box('metal',(x+u)/2,bottom+.124,(z+w)/2,length,.049,.062,sage,ry,0,pitch);
      }
      if(z===-391.4&&w===z){
        box('plain',(x+u)/2,bottom-.129,z,length,.29,.19,'#a9a294',ry,0,pitch);
        box('metal',x,y+.13,z,.157,.239,.17,forest);
      }
    }
    if(h>2||!i)post(x,y,z,Y);
    if(h<2&&i===n/2)box('plain',x,y,z,.047,Y-y,.041,white);
    if(h>2){
      box('metal',x,y+.036,z,.149,.12,.145,'#56645f');
      box('metal',x,Y+.069,z,.096,.045,.097,'#759086');
    }
    if(i===n-1)post(u,v,w,V);
    box('metal',(x+u)/2,(Y+V)/2-.021,(z+w)/2,Math.hypot(L/n,V-Y),.067,.068,h>2?sage:white,
      ry,0,Math.atan2(V-Y,L/n));
  }
  walls.push([...a,...b]);
}

function basketball(env,x,z,ry,short=false){
  const {ground,box,buf,lin,solid}=env;
  const y=ground(x,z)+.104,s=Math.sin(ry),c=Math.cos(ry);
  const at=(u,h,t)=>[x+c*u+s*t,y+h,z-s*u+c*t];
  const bar=(u,h,t,w,H,d,C,m='metal')=>box(m,...at(u,h,t),w,H,d,C,ry);
  bar(0,0,0,.16,3.3,.16,forest);
  bar(0,.04,0,.36,1.85,.35,short?'#364244':'#28517d','plain');
  if(short){
    bar(0,.02,-.24,.91,.28,1.03,'#272d31');
    solid(x,z-.24*c,.91,1.03);
  }
  for(const h of [.26,1.55])bar(0,h,0,.379,.044,.366,short?'#697268':'#50719b');
  for(const u of [-1,1])box('metal',...at(u*.32,3.48,.63),.045,.05,1.455,
    short?'#3b4946':'#306557',ry+u*.45,-.296);
  bar(0,3.26,.60,.11,.11,1.37,forest);
  box('metal',...at(0,2.72,.54),.103,.09,1.48,sage,ry,-.72);
  solid(x,z,.38,.38,ry);
  bar(0,2.89,1.23,1.82,1.08,.05,'#8ba5a8','cultureGlass');
  for(const [w,b,h,C] of [[1.82,2.89,1.08,'#b1b6ae'],[.60,3.055,.46,white]]){
    for(const k of [-1,1]){
      bar(k*w/2,b,1.28,.049,h,.046,C);
      bar(0,b+(k+1)*h/2,1.28,w,.05,.046,C);
    }
  }
  bar(0,2.869,1.245,1.86,.081,.11,'#b44a35');
  bar(0,3.02,1.365,.16,.065,.225,'#be4f30');
  // Tapered hanging net under the hoop with a separate orange rim.
  const circle=(i,r,h)=>at(r*Math.sin(i*Math.PI/8),h,1.6+r*Math.cos(i*Math.PI/8));
  for(let i=0;i<16;i++){
    const a=circle(i,.227,3.05),b=circle(i+1,.227,3.05);
    const n=[(a[0]+b[0])/2-x-s*1.6,0,(a[2]+b[2])/2-z-c*1.6].map(d=>d/.223);
    buf('cultureMesh',x,z).quad(circle(i,.132,2.63),circle(i+1,.132,2.63),b,a,n,uv(.25,1.55),lin(white));
    box('metal',(a[0]+b[0])/2,3.035+y,(a[2]+b[2])/2,.099,.033,.029,'#d45e2a',ry+(i+.5)*Math.PI/8);
  }
}

function courts(site){
  const {ground,sign,mats,night}=site;
  meshMaterial(mats);
  // Luminous strips alone left the net tape, padded posts and backboards
  // black against the field. Match their spill to the court paint.
  const trim=mats.cultureTrim=new T.MeshStandardMaterial({vertexColors:true,
    roughness:.59,metalness:.17,emissive:0xfff8ef,emissiveIntensity:0});
  trim.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=diffuseColor.rgb;');
  };
  trim.customProgramCacheKey=()=>'emissive-diffuse';
  night?.push([trim,.58]);
  mats.cultureMesh.emissive.set(0x829e95);
  mats.cultureMesh.emissiveIntensity=0;
  night?.push([mats.cultureMesh,.28]);
  mats.cultureGlass.emissive.set(0xb8cfcf);
  mats.cultureGlass.emissiveIntensity=0;
  night?.push([mats.cultureGlass,.14]);
  const box=(m,...args)=>site.box(m==='metal'||m==='plain'?'cultureTrim':m,...args);
  const env={...site,box};
  for(const [a,b] of [
    [[671,-427],[735.6,-427]],[[735.6,-427],[735.6,-418]],[[735.6,-418],[751.7,-418]],
    [[751.7,-418],[751.7,-391.4]],[[751.7,-391.4],[735.6,-391.4]],
    [[729.7,-391.4],[701.6,-391.4]],[[697.4,-391.4],[671,-391.4]],
    [[671,-391.4],[671,-412.3]],[[671,-416],[671,-427]],
    [[703,-427],[703,-394.8]],[[735.6,-418],[735.6,-395.3]]
  ])screen(env,a,b,3.55,a[0]===703);
  for(const x of lanes)screen(env,[x-6.39,netZ],[x+6.39,netZ],1);
  const [x,z,w,d]=plays[0];
  basketball(env,x-w/2,z,Math.PI/2);
  for(const q of [-1,1]){
    basketball(env,x-w/2+19.4,z+q*d/2,q<0?0:Math.PI,true);
    for(const [cx,cz,W,D] of plays.slice(1)){
      if(W>D)basketball(env,cx+q*W/2,cz,-q*Math.PI/2);
      else basketball(env,cx,cz+q*D/2,q<0?0:Math.PI);
    }
  }
  lightBanks(env);
  coveredRow(env);
  baselineSeats(env);
  courtEdges(env);
  for(const [x,w,t] of [[693.4,7.7,'祈福文化会所网球场'],[725.5,5.9,'篮球场']]){
    const y=ground(x,-391.4)+3.125;
    box('metal',x,y-.43,-391.29,w,.86,.115,forest);
    sign(t,x,y,-391.21,0,w-.15,.74,{fg:white,glow:.19});
  }
}

export function makeCultureClub(env,site){
  const {ground,box,solid}=env;
  site.plan.forEach((b,i)=>hall(env,b,i));
  paint(env);
  courts(env);
  const plants=trees.map(t=>({...t}));
  for(const [i,{x,z}] of hallPalms.entries()){
    const off=i%3===1?.936:.749;
    for(const d of [-1,1])plants.push({x,z:z+off*d,k:2,lift:.517,s:.37,c:[1.06,1.19,.8]});
  }
  for(const [a,b,c,d] of beds){
    const x=(a+c)/2,z=(b+d)/2,w=c-a,h=d-b,y=ground(x,z)+.34;
    box('plain',x,y-.44,z,w,.44,h,stone);
    box('plain',x,y,z,w-.22,.034,h-.22,'#60513c');
    solid(x,z,w,h);
    const n=Math.floor(w/.92);
    for(let i=0;i<n;i++){
      const u=a+(i+.5)*w/n;
      plants.push({x:u,z,k:2,s:.71+.05*(i%3),lift:y+.03-ground(u,z)});
    }
  }
  clubBays(env);
  clubThresholds(env);
  plants.push(...clubShade());
  return plants.concat(clubParking());
}
