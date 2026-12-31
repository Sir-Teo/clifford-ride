// 倚湖湾二期 · four full levels and a terrace with a recessed fifth.
// +u east, +v south. Each stair and its two flanking flats share a datum.
import {wallSeed} from './architecture.js';
import {MeshStandardMaterial,DoubleSide} from './lib/three.module.min.js';
import {gardenSteps} from './yihu-plan.js';
import {hupanEnv} from './hupan-kit.js';

const tile='#efece5',shadow='#c6c2ba',steel='#474742',rail='#625849',rim='#a59f94';
const pitch=3.03,deck=pitch*4,peak=15.56;
const pane=[[.0015,.0015],[.2485,.0015],[.2485,.2485],[.0015,.2485]];
const tints=[[.038,.069,.068],[.052,.086,.087],[.064,.102,.101],[.042,.090,.083]];

export function yihuDoors(s,ground){
  // The long block has a wide window bay and a palm between 23 and 24.
  const n=s.numbers.length,c=Math.cos(s.a),t=Math.sin(s.a),v=-s.d/2;
  return s.numbers.map((number,i)=>{
    const u=s.w*((i+.5)/n-.5),x=s.x+c*u-t*v,z=s.z+t*u+c*v;
    // The two eastern lobbies sit on a cross-slope. Keep the full
    // threshold above the highest corner of the small landing.
    let base=ground(x,z)+.16;
    for(const side of [-.97,.97])for(const step of [0,1.43]){
      base=Math.max(base,ground(x+c*side+t*step,z+t*side-c*step)+.132);
    }
    return {u,v,x,z,base,number};
  });
}

// Plane strips on all four elevations. Express the face as a directed
// horizontal segment so each window's local +x runs left to right outside.
function strip({quad},u,v,U,V,lo,hi,c,material='metal',uv,id){
  quad(material,[[u,lo,v],[U,lo,V],[U,hi,V],[u,hi,v]],c,uv,id);
}

function windowAt(e,u,v,y,w,h,m,id,dir=-1){
  const side=Math.abs(dir)===2,k=Math.sign(dir);
  const pt=(x,d)=>side?[u+k*d,v-k*x]:[u+k*x,v+k*d];
  const rect=(l,r,b,t,d,c,glass=false)=>strip(e,...pt(l,d),...pt(r,d),y+b,y+t,c,
    glass?'dquPane':'metal',glass?pane:undefined,glass?id:undefined);
  const a=w/2;
  rect(-a,a,0,h,.014,steel);
  rect(.056-a,a-.056,.058,h-.062,.025,tints[id%4],true);
  for(let j=1;j<m;j++){
    const x=j*w/m-a;
    rect(x-.023,x+.023,0,h,.043,steel);
  }
  if(h>1.3)rect(-a,a,h-.49,h-.44,.048,steel);
  rect(-a-.036,a+.036,-.058,0,.062,rim);
}

// One strip of raised brass numerals serves all fourteen portals. The
// brown shadow and top highlight stay on the same mip chain as the face.
function brass({mats,cv,tx,night,compact}){
  if(!mats||mats.yihuBrass||!cv)return;
  const width=compact?14:32,[c,g]=cv(width*10,width*1.5);
  g.scale(width/32,width/32);
  g.font='bold 39px Georgia, "Times New Roman", serif';
  g.textAlign='center';g.textBaseline='middle';
  for(let i=0;i<10;i++){
    const x=i*32+16;
    g.fillStyle='#281707';g.fillText(i,x+1,27,26);
    g.fillStyle='#a37739';g.fillText(i,x+1,25,26);
    g.fillStyle='#ffe2a5';g.fillText(i,x,23,26);
    g.fillStyle='#f1bd68';g.fillText(i,x,24,26);
  }
  const map=tx(c);
  const m=mats.yihuBrass=new MeshStandardMaterial({map,alphaTest:.35,metalness:.15,roughness:.41,
    emissiveMap:map,emissive:0xffd9a2,emissiveIntensity:0});
  night.push([m,.69]);
}

// The round shade under the tiled canopy has a dark projecting rim.
// Three quads close the underside, with no hidden caps against the roof.
function porchLight({quad},v){
  const ring=(r,y)=>Array.from({length:8},(_,i)=>
    [r*Math.cos(i*Math.PI/4),y,v-.805+r*Math.sin(i*Math.PI/4)]);
  const top=ring(.183,2.57),lip=ring(.158,2.54),base=ring(.093,2.486),glass='#f7eed6';
  for(let i=0;i<8;i++){
    const j=(i+1)%8;
    quad('metal',[top[i],top[j],lip[j],lip[i]],'#4b463c');
    quad('shoreLens',[lip[i],lip[j],base[j],base[i]],glass);
  }
  for(let i=1;i<7;i+=2)quad('shoreLens',[base[0],base[i],base[i+1],base[i+2]],glass);
}

function lobby(e,v,number){
  const {block}=e;
  // Only the front of the recess shows between the tiled piers.
  strip(e,1.15,v-.114,-1.15,v-.114,0,2.56,'#292722');
  strip(e,1.16,v-.172,-1.16,v-.172,2.073,2.554,'#373533');
  strip(e,.915,v-.186,-.915,v-.186,2.063,2.09,'#958875');
  for(const [i,d] of [...String(number)].entries()){
    const u=.246-i*.246,l=(Number(d)*32+1)/320,r=l+30/320;
    // Faces north. The reader's left is east on this side of 倚湖路.
    strip(e,u,v-.185,u-.246,v-.185,2.111,2.495,'#ffffff','yihuBrass',
      [[l,.01],[r,.01],[r,.99],[l,.99]]);
  }
  for(const k of [-1,1]){
    const x=1.181*k;
    strip(e,k*.444+.421,v-.123,k*.444-.421,v-.123,.056,2.063,'#9e7067',
      e.compact&&e.mats?.shoreGlass?'shoreGlass':'lobbyGlass');
    block(k*.077,.86,v-.179,.032,.57,.072,'#b8a784','metal');
    block(x,0,v-.54,.353,1.9,.83,tile,'schoolTile');
    block(x,2.01,v-.54,.104,.561,.104,'#988f76','metal');
    for(const h of [.21,1.59,1.86])block(x,h,v-.54,.415,.097,.89,shadow);
    block(x,1.956,v-.54,.47,.084,.954,tile,'schoolTile');
    block(k*1.43,0,v-.177,.083,2.55,.087,shadow);
  }
  block(-.985,1.11,v-.144,.132,.291,.036,'#8d9391','metal');
  strip(e,-.941,v-.176,-1.029,v-.176,1.27,1.351,'#20342f');
  block(0,2.57,v-.706,2.95,.151,1.435,tile,'schoolTile');
  block(0,2.717,v-.711,3.008,.036,1.462,'#cec8b9');
  porchLight(e,v);
  block(0,0,v-.705,1.99,.024,1.415,'#4a413b');
  block(0,.023,v-.705,1.64,.012,1.14,'#c6ac94','pave');
}

// A square balcony slab, black rail cap and greenish glazed infill on
// three sides. A few residents have enclosed the opening above the rail.
function balcony(e,x,v,y,w,id){
  const {block}=e,a=w/2,l=x-a+.063,r=x+a-.063,b=v-1.72;
  const closed=id%9===0;
  block(x,y-.214,v-.89,w,.245,1.78,tile);
  block(x,y+.029,v-.871,w-.067,.034,1.74,shadow);
  block(x,y-.259,v-.88,.205,.045,.205,'#e5e3d8','white');
  const tint=['#95aaa5','#b3c2bd','#c9d4d1','#8a9c98'][id%4];
  // Narrow horizontal shadow line below the glass.
  strip(e,r+.066,b-.063,l-.066,b-.063,y-.074,y-.039,rim);
  for(const [u,z,U,Z,n] of [[r,b,l,b,3],[l,b,l,v,2],[r,v,r,b,2]]){
    // Clear infill below a second, raised handrail. Projecting plants and
    // the dark sliders are visible through the glass in the photographs.
    strip(e,u,z,U,Z,y+.14,y+.927,tint,'yihuBalustrade');
    if(closed)strip(e,u,z,U,Z,y+1.071,y+pitch-.214,'#8b928d','yihuBalustrade');
    const W=Math.abs(U-u),D=Math.abs(Z-z);
    block((u+U)/2,y+.095,(z+Z)/2,W+.044,.05,D+.044,rail,'metal');
    block((u+U)/2,y+.918,(z+Z)/2,W+.039,.027,D+.039,rail,'metal');
    block((u+U)/2,y+1.03,(z+Z)/2,W+.052,.058,D+.052,rail,'metal');
    for(let j=0;j<n;j++){
      const f=j/n,X=u+f*(U-u),Z0=z+f*(Z-z);
      strip(e,X+.023,Z0,X-.023,Z0,y+.06,y+1.035,rail);
      strip(e,X,Z0-.023,X,Z0+.023,y+.06,y+1.035,rail);
      if(closed)strip(e,X+.018,Z0,X-.018,Z0,y+1.035,y+pitch-.214,steel);
    }
  }
}

// Continuous bronze-coloured louvre cages either side of the sliders.
// Turn the slat texture through 90 degrees on the fronts and returns.
function screen(e,x,v,y,w){
  const z=v-.713,a=w/2;
  // The pale wall shows through the deep horizontal louvres above
  // each condenser. A hose returns from the unit to the wall.
  e.block(x,y+.094,v-.234,w-.095,.715,.47,'#b5aea1');
  e.block(x+w*.364,y+.803,v-.219,.064,.191,.073,'#8f8d79');
  e.block(x+w*.364,y+.941,v-.115,.064,.079,.271,'#8f8d79');
  const fan=(i,r)=>[x-.084+r*Math.cos(i*Math.PI/5),y+.449+r*Math.sin(i*Math.PI/5),v-.478];
  for(let i=0;i<10;i++)
    e.quad('metal',[fan(i,.052),fan(i,.283),fan(i+1,.283),fan(i+1,.052)],'#515456');
  strip(e,x+.204,v-.487,x-.371,v-.487,y+.165,y+.738,'#98948b','rail');
  for(const [u,V,U,Z] of [[x+a,z,x-a,z],[x-a,z,x-a,v],[x+a,v,x+a,z]])
    strip(e,u,V,U,Z,y,y+pitch,'#6d6559','rail',[[0,0],[0,1],[3,1],[3,0]]);
  for(const k of [-1,1])
    strip(e,x+k*a+.029,z-.01,x+k*a-.029,z-.01,y,y+pitch,rail);
  e.block(x,y,z+.35,w+.073,.079,.781,steel,'metal');
}

function terrace(e,w,v,seed){
  const {block}=e;
  const back=-v,face=v+2.02;
  block(0,deck-.19,0,w,.19,back*2,'#c2bbae');
  block(0,deck,(back+face)/2-.36,w-1.14,2.88,back-face-.72,tile);
  block(0,deck+2.87,(back+face)/2-.36,w-.92,.16,back-face-.50,shadow);
  block(0,deck+3.02,(back+face)/2-.36,w-.76,.09,back-face-.34,tile);
  block(0,deck+3.11,1.07,2.62,peak-deck-3.11,2.03,shadow);
  // Staggered solid and glazed returns below the open white trellis.
  block(0,deck+.01,v+.148,w-.04,.92,.288,tile);
  block(0,deck+.93,v+.138,w-.03,.11,.345,rim);
  for(const k of [-1,1]){
    const x=k*(w/2-.146);
    block(x,deck,0,.204,.99,back*2,shadow);
    block(x,deck+.99,0,.268,.092,back*2,tile);
    windowAt(e,k*2.84,back-.72,deck+.72,3.58,1.66,4,wallSeed(seed,99,k),1);
    for(const j of [0,1]){
      const mid=k*(j?.35:.135)*w;
      const glass=wallSeed(seed,j,k)%3===0;
      windowAt(e,mid,face,deck+.06,w*.19,2.55,4,wallSeed(seed,91+j,k));
      if(glass){
        const a=w*.097;
        strip(e,mid+a,v+.2,mid-a,v+.2,deck+1.04,deck+2.76,'#bfceca','yihuBalustrade');
        for(const t of [-1,0,1])
          strip(e,mid+t*a+.027,v+.174,mid+t*a-.027,v+.174,deck+1.04,deck+2.76,steel);
        for(const t of [-1,1])strip(e,mid+t*a,v+.2,mid+t*a,face,
          deck+1.04,deck+2.76,'#b3c4c0','yihuBalustrade');
        block(mid,deck+2.714,v+1.12,2*a,.031,1.84,'#aabbb8','metal');
      }
    }
  }
  for(const z of [v+.15,v+1.08])block(0,deck+2.75,z,w-.37,.089,.087,'#a8ada8','metal');
  for(let i=0;i<=12;i++){
    const x=(i/12-.5)*(w-.49);
    block(x,deck+2.835,v+1.074,.067,.089,2.095,'#c4c9c3','metal');
    if(i%3===0)block(x,deck+1.04,v+.15,.079,1.71,.079,rim,'metal');
  }
  block(0,deck,back-.126,w,.88,.251,tile);
}

function endWall(e,x,v,k,seed,angle){
  const {block,point,fits}=e;
  block(x+k*.055,0,0,.113,deck,2.66,tile);
  for(const t of [-1,1]){
    block(x+k*.072,0,t*2.86,.145,deck,.246,tile);
    block(x+k*.17,.13,t*.159,.087,deck-.029,.098,'#d4d1c7');
  }
  for(let j=0;j<4;j++){
    if(fits&&wallSeed(seed,j,k)%3!==0)
      fits.push([3,...point(x+k*.024,j*pitch+1.48,2.06),k*Math.PI/2-angle,1,1,[.88,.88,.84]]);
    windowAt(e,x+k*.112,.81,pitch*j+1.17,.679,1.24,1,wallSeed(seed,j,k),2*k);
    windowAt(e,x,v+1.13,pitch*j+.68,1.94,1.89,2,wallSeed(seed,j+11,k),2*k);
    block(x+k*.059,j*pitch+2.74,0,.12,.29,-2*v,shadow);
  }
}

export function yihuLow(env,s){
  if(env.mats&&!env.mats.yihuBalustrade){
    env.mats.yihuBalustrade=new MeshStandardMaterial({vertexColors:true,transparent:true,
      opacity:.39,roughness:.19,metalness:.14,depthWrite:false,side:DoubleSide,forceSinglePass:true});
  }
  brass(env);
  const doors=yihuDoors(s,env.ground),w=s.w/doors.length;
  const foot=Math.min(...s.p.map(p=>env.ground(...p)),...doors.map(d=>d.base))-.62;
  for(const [i,door] of doors.entries()){
    const {u,v,base}=door,c=Math.cos(s.a),t=Math.sin(s.a),seed=wallSeed(s.seed,i);
    const e=hupanEnv(env,{x:s.x+c*u,z:s.z+t*u,base,seed,fx:-t,fz:c});
    const {block}=e;
    block(0,foot-base,0,w,pitch+base-foot,-2*v,'#c5a589');
    block(0,pitch,0,w,deck-pitch-.19,-2*v,tile);
    lobby(e,v,door.number);
    terrace(e,w,v,seed);
    // A pair of slim downpipes flanks the stair and drains the trellis deck.
    for(const k of [-1,1]){
      block(k*.935,2.72,v-.07,.077,deck-2.72,.075,'#c9c7c2');
      block(k*4.63,0,-v+.09,.091,deck,.09,shadow);
    }
    if(!i)endWall(e,-w/2,v,-1,seed,s.a);
    if(i===doors.length-1)endWall(e,w/2,v,1,seed,s.a);
    for(let j=0;j<4;j++){
      const y=j*pitch;
      if(j)windowAt(e,0,v,y+.61,1.38,1.72,2,wallSeed(seed,j));
      windowAt(e,0,-v,y+1.24,1.15,1.19,2,wallSeed(seed,76+j),1);
      for(const k of [-1,1]){
        const id=wallSeed(seed,j,k+1),x=k*2.754,bay=k*(w*.34);
        if(!j&&gardenSteps(door.number,k))windowAt(e,k*2.182,v,.391,1.479,1.914,2,id);
        else windowAt(e,x,v,y+(j?.096:.25),2.74,j?2.36:2.08,3,id);
        windowAt(e,k*2.78,-v,y+.771,2.82,1.68,3,wallSeed(seed,20+j,k),1);
        windowAt(e,bay,-v,y+.681,2.32,1.79,3,wallSeed(seed,30+j,k),1);
        if(!j){
          windowAt(e,bay,v,.76,1.65,1.58,2,wallSeed(seed,40,k));
          if(w>22)windowAt(e,k*10.928,v,.673,2.332,1.706,3,wallSeed(seed,41,k));
          continue;
        }
        balcony(e,x,v,y,3.49,id);
        screen(e,k*5.086,v,y,.962);
        const width=w*.5-5.85,m=k*(5.69+width/2);
        block(m,y,v-.248,width,.37,.497,tile);
        block(m,y+.37,v-.248,width,2.27,.497,steel,'metal');
        block(m,y+2.64,v-.248,width,.39,.497,tile);
        if(w>22){
          // The longer block shows two banks of lights separated by
          // a broad strip of white tile, with louvres above the palm.
          block(m,y+.363,v-.477,.344,2.287,.166,tile,'schoolTile');
          for(const s of [-1,1])windowAt(e,m+s*(width+.286)/4,v-.497,y+.409,
            width/2-.205,2.18,3,wallSeed(seed,j+10,k+s));
          if(k===(i?-1:1))screen(e,k*(w/2-.357),v-.45,y,.608);
        }else windowAt(e,m,v-.497,y+.409,width-.071,2.18,4,wallSeed(seed,j+10,k));
        for(const t of [-1,1])
          windowAt(e,m+t*width/2,v-.245,y+.409,.42,2.18,1,wallSeed(seed,j+10,k),2*t);
        if(id%4===0)
          strip(e,m+width/2,v-.574,m-width/2,v-.574,y+.36,y+1.16,steel,'rail',
            [[0,0],[2,0],[2,1],[0,1]]);
        if(j===3)block(x,deck-.194,v-.89,3.53,.187,1.78,tile);
      }
    }
  }
}
