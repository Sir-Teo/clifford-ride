import {gardenTrees} from './huoli2-court.js';
// 活力花园二期 across from Food Street 3, see docs/huoli-layout.md.
// The 2019 survey car turned east here. Use the 2022 post office fascia.
const north=-766,south=-722,landing=24.88;
const drive=(x,z)=>x<=221.3&&x>=(z< -750?197:207.4)&&z>=north&&z<=south;
export function bankLift(x,z,ground){
  if(x<197||x>223.4||z<north||z>south)return 0;
  if(x<=210.1&&x>=200.8&&z>=-750&&z<=-726){
    if(z>=-731&&x>=208.85)return landing-ground(x,z)-.5*(x-208.85);
    return landing-ground(x,z);
  }
  if(z< -756&&x>221.3)return .254;
  return drive(x,z)?.142:0;
}

export function huoliVerge(items){
  gardenTrees(items);
  let bush=0,tree=0;
  for(const t of items){
    const {x,z,k}=t;
    if(z< -768||z>=-719||x<194||x>225)continue;
    // Reuse existing shrubs and trees in their original order. Keep
    // two metres of pavement between the hedge and the carriageway.
    if(k===2){
      t.x=219.92;t.z=-754.4+1.34*bush++;t.s=.76;t.lift=.54;
    }else if(k<2){
      if(tree<5){t.x=219.98;t.z=-753.1+6.76*tree;t.s=.26;t.lift=.49}
      else if(tree<9){t.x=200+(tree-5)*5;t.z=-768.8;t.s=.58}
      else{t.x=193.6;t.z=-762+3.65*(tree-9);t.s=.56}
      tree++;
    }else if(k===4&&x===224.1&&z===-761.5){
      t.z=-752.1;t.x=224.23;
    }
  }
  for(const [i,c] of [[0,[.08,.08,.09]],[1,[.46,.06,.025]],[3,[.025,.047,.09]],
    [4,[.38,.4,.44]],[7,[.08,.085,.095]],[8,[.38,.29,.2]],[11,[.065,.08,.11]],[13,[.2,.025,.04]]])
    items.push({x:217.96,z:-752.48+i*1.16,k:5,s:1.46+i%3*.11,c});
}

// East side of the north tower, including the short north return. Keep
// solid boundaries at the raised terrace and behind the scooter rail.
export function bankFront({box,lin,buf,ground,solid,sign}){
  const stone='#5d4941',ink='#34302d',metal='#363538',lime='#9ab34c';
  const uv=[[0,0],[1,0],[1,1],[0,1]],up=[0,1,0];
  const y=landing;
  const block=(x,z,w,d,lo,h,c,m='plain')=>box(m,x,lo,z,w,h,d,c);
  const panel=(a,b,c,d,low,h,m,col,repeat=1)=>{
    const L=Math.hypot(c-a,d-b);
    buf(m,a,b).quad([a,low,b],[c,low,d],[c,low+h,d],[a,low+h,b],[(b-d)/L,0,(c-a)/L],
      [[0,0],[repeat,0],[repeat,1],[0,1]],lin(col));
  };
  // The two-storey stone corner wraps over the easternmost tower notch.
  block(204.42,-737,6.86,22,21.95,8.88,stone);
  solid(204.42,-737,6.86,22);
  block(204.42,-737,7.22,22.34,30.72,.24,ink);
  block(207.92,-737, .29,22.25,y+2.95,.16,metal);
  for(let j=0;j<10;j++){
    const z=-727.2-j*2.16;
    panel(207.865,z+.53,207.865,z-.53,y+3.8,1.41,'foyer','#7a7979');
    block(207.9,z,.104,.059,y+3.8,1.41,metal);
    if(j===3||j===4){
      panel(207.865,z+.35,207.865,z-.35,y+.6,1.49,'foyer','#817974');
    }else{
      panel(207.865,z+.97,207.865,z-.97,y+.02,2.84,'foyer','#656c71');
      block(207.94,z,.084,.066,y,2.84,metal);
      block(207.937,z,.087,1.98,y+2.23,.068,metal);
    }
  }
  block(208.39,-742.3,1.17,11.78,y+2.87,.15,ink);
  sign(['中国邮政     中国邮政储蓄银行','CHINA POST     POSTAL SAVINGS BANK OF CHINA'],
    209.006,y+3.41,-742.3,Math.PI/2,11.78,1.24,
    {bg:'#075745',draw:postalPanel,glow:.52});
  block(209.012,-742.3,.04,11.78,y+2.8,.085,lime);
  // Stone landing, stepped access and the dark crossed railing.
  block(208.34,-737,1.02,22,22.91,y-22.91,'#c9b597','pave');
  block(209.47,-740.5,1.26,19,22.91,y-22.91,'#c9b597','pave');
  block(204.83,-749,8.06,2,22.51,y-22.51,'#c9b597','pave');
  for(let j=0;j<4;j++)block(209.01+j*.32,-728.5,.32,5,23.2,y-23.2-.16*(j+1),'#c6bbb0','pave');
  const rail=(x,z,X,Z,dx,dz)=>{
    panel(x,z,X,Z,y,1.02,'crossRail','#fff',Math.round(Math.hypot(X-x,Z-z)/3.6));
    solid((x+X)/2,(z+Z)/2,dx,dz);
  };
  rail(210.06,-731,210.06,-749.95,.09,19);
  rail(210.06,-749.95,200.83,-749.95,9.23,.09);
  solid(200.84,-748.1,.12,3.8);
  solid(208.48,-726,1.47,.1);
  // Paving and pale inlaid courses follow the terrain across the drive.
  function floor(a,b,c,d,col,h=.142){
    const n=Math.ceil((d-b)/4.5),m=Math.ceil((c-a)/4.5);
    const point=(i,j)=>{
      const x=a+(c-a)*i/m,z=b+(d-b)*j/n;
      return [x,ground(x,z)+h,z];
    };
    for(let i=0;i<m;i++)for(let j=0;j<n;j++){
      const q=[point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j)];
      buf('pave',a,b).quad(...q,up,q.map(([x,,z])=>[x*.49,z*.49]),lin(col));
    }
  }
  const red='#b5685d',trim='#cfbfa8';
  floor(197,north,221.3,-750,red);
  floor(207.4,-750,221.3,south,red);
  floor(221.3,north,223.1,-756,red,.254);
  for(let z=-763;z< -722;z+=6)floor(211,z,219.48,z+.31,trim,.162);
  floor(215.58,-753.7,215.74,south,trim,.17);
  for(let j=0;j<15;j++)floor(216.3,-753.11+j*1.16,219.47,-753+j*1.16,trim,.176);
  function arrow(x,z,s){
    const p=(u,d)=>[x+u*s,ground(x+u*s,z+d*s)+.179,z+d*s];
    const face=(...q)=>buf('plain',x,z).quad(...q,up,uv,lin('#f3e9da'));
    face(p(-.095,-1.44),p(-.095,.99),p(.095,.99),p(.095,-1.44));
    for(const k of [-1,1])face(p(0,1.49),p(.67*k,.18),p(.33*k,.37),p(0,.83));
  }
  arrow(213.15,-740.2,-1);
  arrow(213.15,-729.5,1);
  // Raised planting strips. Short spans stay close to the sloping drive.
  function bed(x,z,w,d,h){
    const low=ground(x,z);
    block(x,z,w,d,low-.17,h+.17,'#bd987b');
    block(x,z,w+.04,d+.04,low+h,.069,ink);
    block(x,z,w-.06,d-.06,low+h+.069,.29,lime,'hedge');
    solid(x,z,w,d);
  }
  for(let i=0;i<5;i++)bed(210.49,-733.18-i*3.77,.73,3.77,.43);
  for(let i=0;i<8;i++)bed(219.98,-724.04-i*4.08,1.01,4.08,.57);
  // Short open-ended rail beside the parked scooters.
  for(let j=0;j<4;j++){
    const z=-753+j*4.35;
    panel(216.27,z+4.35,216.27,z,ground(216.27,z)+.2,.66,'rail','#373938',3);
  }
  solid(216.27,-744.3,.1,17.4);
}

// Both lockups share the existing lit panel. The English lines have
// different widths, and each starts under its own Chinese name.
function postalPanel(g,w,h){
  g.save();
  g.scale(w/1178,h/124);
  g.fillStyle='#075745';
  g.fillRect(0,0,1178,124);
  for(const [x,name,en,width] of [[98,'中国邮政','CHINA POST',215],
    [482,'中国邮政储蓄银行','POSTAL SAVINGS BANK OF CHINA',506]]){
    g.fillStyle='#b7cc48';
    for(let i=0;i<4;i++){
      const u=x+30-10*i,v=28+16*i;
      g.fillRect(u,v,42,6);
      g.fillRect(u,v,6,16);
    }
    g.fillRect(x,91,42,6);
    g.fillRect(x+36,65,6,30);
    g.fillRect(x+36,65,28,6);
    g.fillStyle='#faf7e9';
    g.textAlign='left';
    g.font='bold 51px "PingFang SC", sans-serif';
    g.fillText(name,x+88,47,width);
    g.font='bold 28px sans-serif';
    g.fillText(en,x+88,86,width);
  }
  g.restore();
}
