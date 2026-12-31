// Street-level returns of the glazed tower facing 迎福路. The narrow
// frontage and the main hotel entrance have their own model in northPlaza.
import {MeshStandardMaterial,DoubleSide} from './lib/three.module.min.js';

function displayGlass({mats,cv,tx,night}){
  if(!mats||!cv)return;
  if(mats.suitesWindow)return;
  // Reflected building silhouettes sit above the line of road traffic.
  // A second map lights the display shelving without lighting the street.
  const [sheet,g]=cv(512,128),[light,l]=cv(256,64);
  l.scale(.5,.5);
  const fill=(p,x,y,w,h,c)=>{p.fillStyle=c;p.fillRect(x,y,w,h)};
  const sky=g.createLinearGradient(0,0,0,128);
  for(const [u,c] of [[0,'#4e6a7e'],[.4,'#96aab1'],[.62,'#354952'],[.8,'#152329'],[1,'#697078']])sky.addColorStop(u,c);
  fill(g,0,0,512,128,sky);
  fill(l,0,0,512,128,'#241d14');
  for(const [x,w,y] of [[-11,65,14],[66,69,41],[186,37,34],[219,53,17],[331,86,28],[456,25,49]]){
    fill(g,x,y,w,78-y,'#40515f');
    for(let i=x+2;i<x+w-3;i+=8)for(let j=y+3;j<77;j+=7)
      fill(g,i,j,5,4,'#2a3944');
    fill(g,x,y,w*.21,78-y,'#a0aba852');
  }
  for(let j=0;j<8;j++){
    const x=j*64;
    for(const p of [g,l]){
      const on=p===l;
      fill(p,x+7,13,50,3,on?'#ffe8bb':'#e9d5a355');
      fill(p,x+17,27,30,2,on?'#e2bd88':'#d7d0ba3b');
      fill(p,x+1,29,61,67,on?j%3?'#8f744e':'#404948':'#332b234a');
      if(j===1||j===2){
        // View through paired leaves to the back of the lobby.
        fill(p,x,31,64,65,on?'#5d4a36':'#40382e4d');
        fill(p,x+2,46,60,46,on?'#263a40':'#18242f69');
        fill(p,x+30,46,2,46,on?'#948567':'#a9c4d16f');
        fill(p,x+2,65,60,2,on?'#817568':'#c1d3da37');
      }else if(j===5){
        fill(p,x+6,49,52,45,on?'#35261a':'#251e1b5a');
        fill(p,x+9,55,46,24,on?'#9b7569':'#8a58403d');
        fill(p,x+7,54,50,2,on?'#f3bb77':'#e9dab551');
      }else for(let y=56;y<91;y+=15){
        for(let k=0;k<7;k++){
          const i=(k+j+Math.floor(y/15))%4;
          fill(p,x+6+7*k,y-6-i,5,6+i,on?['#afad8f','#813932','#c27a52','#534937'][i]:'#c6ac7c38');
        }
        fill(p,x+3,y,54,2,on?'#c49f75':'#ddd7ae48');
      }
      fill(p,x,97,64,4,on?'#322b21':'#131f29');
      fill(p,x+6,107,52,3,on?'#755937':'#cfb79633');
    }
    fill(g,x+2,0,2,128,'#d5ebeb38');
    fill(g,x+8,0,23,128,'#bce4ee12');
  }
  const m=mats.suitesWindow=new MeshStandardMaterial({map:tx(sheet),side:DoubleSide,vertexColors:true,
    roughness:.17,metalness:.21,emissive:0xffe1b1,emissiveIntensity:.09,emissiveMap:tx(light)});
  // A little light from the shops catches the outer face of the
  // under-canopy fascia. Its lettering cannot be read in the panoramas.
  const board=mats.suitesFascia=new MeshStandardMaterial({vertexColors:true,
    roughness:.5,emissive:0xffdfbb,emissiveIntensity:0});
  board.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=diffuseColor.rgb;');
  };
  board.customProgramCacheKey=()=>'emissive-diffuse';
  night.push([m,.74,.08],[board,.43,0]);
}

export function suitesShops(tower,site){
  if(tower?.p?.length!==4)return [];
  const {ground,buf,box,cyl,solid,mats}=site;
  // Use the two southernmost vertices in west-to-east order. Clipping
  // and compact conversion can reverse the order of the four corners.
  const [[x,z],[X,Z]]=[...tower.p].sort((a,b)=>b[1]-a[1]).slice(0,2).sort((a,b)=>a[0]-b[0]);
  const L=Math.hypot(X-x,Z-z);
  if(L<24||Math.abs(Z-z)>L*.1)return [];
  displayGlass(site);
  const c=(X-x)/L,s=(Z-z)/L,yaw=Math.atan2(-s,c);
  const P=(u,y,d)=>[x+c*u-s*d,y,z+s*u+c*d];
  const G=(u,d)=>ground(x+c*u-s*d,z+s*u+c*d);
  const block=(u,y,d,w,h,b,t,m='metal')=>box(m,...P(u,y,d),w,h,b,t,yaw);
  const stop=(u,d,w,b)=>{const [a,,v]=P(u,0,d);solid(a,v,w,b,yaw)};
  const ink='#222e37',brass='#9e9277',silver='#a1aaad',granite='#3e4148',crimson='#b31d21';
  const material=mats?.suitesWindow?'suitesWindow':'foyer';
  const roof=tower.lo+8.97,head=Math.max(G(0,0),G(L,0))+4.88;
  const bays=Math.round(L/6.1),span=L/bays;
  const pane=(a,b,y,Y,d,top,u,v)=>{
    buf(top?'foyer':material,x,z).quad(P(a,y,d),P(b,y,d),P(b,Y,d),P(a,Y,d),
      [-s,0,c],[[u,0],[v,0],[v,1],[u,1]],top?[.52,.65,.86]:[.94,1,1]);
  };
  for(let i=0;i<bays;i++){
    const a=i*span,b=a+span,u=a+span/2;
    const g=G(u,.6),sill=g+.17;
    const red=i===Math.floor(bays*.26)||i===Math.floor(bays*.26)+1||i===bays-3||i===bays-2;
    const panel=red?crimson:i%3===0?'#263842':'#425461';
    // Large blue-grey transoms are behind the projecting fins. Bring
    // the lower shop windows forward of the tower's 0.52 m corner piers.
    pane(a,b,head+.24,roof,.583,true,0,1);
    for(let j=0;j<4;j++){
      const l=a+j*span/4,r=l+span/4,k=(4*i+j)%8;
      const door=i%2===0&&(j===1||j===2);
      pane(l,r,g-.2,head-1.13,door?.559:.621,false,k/8,(k+1)/8);
      block(l,g-.21,.667,.069,head-g-.87,.141,ink);
      if(door){
        block(u+(j===1?-.106:.106),g+.81,.75,.043,1.15,.05,brass);
        block((l+r)/2,g+1.21,.676,r-l,.041,.027,'#c2d6d7','white');
      }
      block(l,head+.23,.64,.064,roof-head-.23,.128,ink);
    }
    block(u,g-.38,.629,span,.55,.19,granite,'plain');
    block(u,sill,.648,span,.047,.15,brass);
    block(u,g+2.87,.705,span,.13,.13,ink);
    block(u,head-1.17,.78,span-.016,1.16,.48,panel,mats?.suitesFascia?'suitesFascia':'plain');
    block(u,head-1.18,1.02,span,.051,.07,red?'#e3b77e':silver);
    if(red){
      block(u,head-.11,1.024,span,.059,.041,'#762422');
      for(let j=-1;j<=1;j++)block(u+span*j/3,head-1.12,1.023,.018,.997,.012,'#781e22');
    }
    block(a,g-.21,.769,.21,roof-g+.19,.342,ink);
    block(a,g+.16,.956,.082,head-g-1.31,.041,silver);
    // Flat, dark projecting canopy with an exposed silver nose,
    // paired ceiling lamps and a folded edge over the upper windows.
    block(u,head,1.54,span,.206,1.99,ink);
    block(u,head+.012,2.552,span,.138,.087,silver);
    block(a,head+.034,1.55,.14,.214,2.039,'#445560');
    block(u,roof-.152,1.02,span,.137,1.36,ink);
    block(u,roof-.092,1.723,span,.063,.07,silver);
    for(const j of [-1,1])block(u+span*j*.27,head-.059,1.66,.68,.064,.135,'#ffdfab','poolLamp');
    if(i%2===0){
      const d=2.06,y=G(a,d);
      cyl('metal',...P(a,y-.12,d),.144,head-y+.132,silver,10);
      cyl('plain',...P(a,y-.13,d),.206,.56,granite,10);
      stop(a,d,.41,.41);
    }
  }
  stop(L/2,.45,L,.72);
  // Extend the dark podium around the two corners. The existing main
  // driveway canopy occupies the middle 20 metres of the east elevation.
  const depth=Math.min(...tower.p.map(([u,v])=>v));
  const run=Math.min(6,((Math.min(z,Z)-depth)-20)/2-.35);
  if(run>1)for(const side of [-1,1]){
    const edge=side===1?L:0;
    const g=G(edge,0);
    block(edge+side*.289,g-.37,.337,.82,roof-g+.36,.795,ink);
    for(let i=0;i<3;i++){
      const d=-run*i/3,D=d-run/3;
      for(const [y,h,m] of [[g-.17,head+.17,material],[head+.22,roof,'foyer']]){
        const at=(v,y)=>P(edge+side*.595,y,v);
        buf(m,x,z).quad(at(d,y),at(D,y),at(D,h),at(d,h),[side*c,0,side*s],
          [[0,0],[.25,0],[.25,1],[0,1]],[.69,.83,1]);
      }
      block(edge+side*.63,g-.19,D,.183,roof-g+.19,.11,ink);
    }
    block(edge+side*1.22,head,-run/2,2.3,.21,run,ink);
    block(edge+side*1.21,head,.455,2.25,.204,.91,ink);
    block(edge+side*2.39,head+.03,-run/2+.46,.083,.132,run+.92,silver);
    stop(edge+side*.41,-run/2,.61,run);
  }

  const trees=[];
  const plant=(u,d,k,size,lift)=>{
    const [a,,b]=P(u,0,d);
    trees.push({x:a,z:b,k,s:size,lift});
  };
  // The dark stone bed rounds the corner under a group of short palms.
  // Two shorter sections leave the glazed entrances open to the pavement.
  const bed=(u,d,w,b,palms)=>{
    const y=G(u,d);
    block(u,y-.42,d,w,.884,b,granite,'plain');
    block(u,y+.464,d,w+.054,.084,b+.063,'#727579','plain');
    block(u,y+.548,d,w-.19,.215,b-.16,'#709146','hedge');
    stop(u,d,w,b);
    for(let i=0;i<Math.floor(w);i++){
      const v=u-w/2+(i+.56)*w/Math.floor(w);
      plant(v,d+.21*Math.sin(i),2,.51+.085*(i%3),y+.519-G(v,d));
    }
    for(const [a,size] of palms)plant(u+a,d,1,size,y+.53-G(u+a,d));
  };
  if(L>42){
    bed(span,5.4,4.88,1.53,[]);
    bed(L*.45,5.4,5.7,1.52,[]);
  }
  bed(L-4.6,5.32,13.3,1.94,[[-4.47,.78],[-1.19,.87],[3.03,.72],[5.64,.81]]);
  bed(L+1.41,2.12,1.24,4.29,[]);
  for(let i=0;i<3;i++){
    const u=L-3+i*1.66,d=3.56,h=11.77+(i===1?.63:0),g=G(u,d);
    cyl('metal',...P(u,g-.17,d),.084,h+.17,silver,10,.052);
    cyl('metal',...P(u,g-.16,d),.173,.63,'#7d8385',10);
    stop(u,d,.35,.35);
    const cloth=buf('white',x,z);
    const flag=(k,t)=>P(u-.047-k*.36,g+h-.19-t-.066*k+.118*Math.sin(k+i),d+.19*Math.sin(1.37*k));
    for(let k=0;k<5;k++)cloth.quad(flag(k,0),flag(k+1,0),flag(k+1,1.04),flag(k,1.04),[-s,0,c],
      [[0,0],[1,0],[1,1],[0,1]],i===1?[.68,.024,.016]:i?[.045,.073,.25]:[.74,.74,.69]);
  }
  return trees;
}
