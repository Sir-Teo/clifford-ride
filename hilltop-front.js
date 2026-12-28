// The west entry and the conspicuous glazed return at the other end
// of the kindergarten. All the small details share the site materials.
import {wallSeed} from './architecture.js';

const white='#f3f3ed',ink='#22272a',trim='#dadbd5',silver='#adad9f';

export function roundel({disk,panel},u,y){
  // The mark is an approximation of the colours and relief only.
  disk(u,y,.045,.78,'#345e8f',24);
  disk(u,y,.067,.64,'#c3d1d7',24);
  disk(u,y,.085,.58,'#457cb2',24);
  for(const s of [-1,1]){
    disk(u+s*.21,y+.06,.102,.239,'#f0f0e9');
    disk(u+s*.21,y+.06,.117,.165,'#4274a1');
    panel(u+s*.13,y-.27,.141,.077,.38,white);
    panel(u+s*.58,y-.68,.155,.48,.14,'#cc9b3e');
  }
  panel(u,y-.59,.162,.91,.14,'#e3b855');
}

export function twinShelf({panel,slab,disk},u,y){
  const ivory='#deded5';
  slab(u,y-.27,.28,2.23,.095,.65,silver);
  for(const side of [-1,1]){
    const x=u+.52*side;
    slab(x,y-.175,.28,.957,.63,.484,ivory,'metal');
    slab(x,y-.52,.051,.054,.25,.06,ink,'metal');
    if(side<0){
      panel(x,y-.114,.531,.82,.513,'#58615e');
      for(let j=0;j<8;j++)panel(x,y-.087+j*.06,.542,.82,.023,silver);
    }else{
      disk(x-.095,y+.14,.536,.248,'#383f43');
      disk(x-.095,y+.14,.548,.08,'#85857b',8);
      for(let j=-2;j<=2;j++)panel(x-.095,y+.14+.079*j,.561,.46-.034*j*j,.012,silver);
      panel(x+.293,y-.109,.541,.025,.485,silver);
    }
  }
}

export function stairReturn({w,panel,slab,disk},i,base,pitch){
  const rust='#92503f',left=i===4?1.03:0,right=i===4?w:10.8;
  const n=i===4?3:5,W=(right-left)/n,u=(left+right)/2;
  for(let h=0;h<3;h++){
    const y=base+pitch*h;
    panel(u,y,.023,right-left,3.21,'#3b474c');
    for(let j=0;j<n;j++){
      const x=left+(j+.5)*W;
      panel(x,y+.054,.04,W-.068,3.08,'#4c6068','dquPane',wallSeed(8500,i,j*4+h));
      for(const d of [-.5,0])panel(x+d*W,y,.092,.063,3.24,trim);
    }
    for(const offset of [.85,2.53])panel(u,y+offset,.098,right-left,.069,trim);
    slab(u,y+3.17,.08,right-left,.48,.267,h===2?rust:trim);
    if(i===5){
      panel(13.29,y+.73,.032,2.45,2.22,'#586769','dquPane',wallSeed(8500,i,29+h));
      for(let j=-1;j<=1;j++)panel(13.29+1.21*j,y+.73,.07,.065,2.22,trim);
      panel(13.29,y+2.36,.083,2.45,.08,trim);
    }
  }
  for(const x of [left+.063,right-.063])slab(x,base,.111,.187,pitch*3,.254,rust);
  if(i===4){
    slab(.54,base+10.04,.262,.85,.61,.48,trim,'metal');
    disk(.42,base+10.35,.52,.229,ink);
  }
}

function rail(e,a,b,base,height,edge,gate=false){
  const {w,slab,panel}=edge(e,a,b);
  e.walls.push([...a,...b]);
  panel(w/2,base+.075,0,w,height-.1,ink,'rail');
  for(const d of [.075,height-.06])slab(w/2,base+d,0,w,.061,.069,ink,'metal');
  const n=gate?1:Math.ceil(w/2.4);
  for(let i=0;i<=n;i++)slab(i*w/n,base,0,.065,height,.07,ink,'metal');
  if(gate)slab(w/2,base+.96,0,w,.053,.071,ink,'metal');
}

function pavers(e,y){
  // Flat inlays in the concrete pavers. Leave the last strip solid
  // where the apron meets the transverse crossing.
  const b=e.buf('plain',-987,110),g=e.lin('#6d6e53'),m=e.lin('#8b856d');
  const p=(x,z)=>[x,y+.019,z],uv=[[0,0],[0,1],[1,1],[1,0]];
  e.box('plain',-986.7,y,110.39,33.8,.011,3.1,'#a7a195');
  for(let k=0;k<89;k++)for(let j=0;j<8;j++){
    const x=-1003.53+.38*k,z=108.94+.38*j;
    b.quad(p(x,z),p(x,z+.24),p(x+.24,z+.24),p(x+.24,z),[0,1,0],uv,(j+3*k)%7<4?g:m);
  }
}

export function hilltopGate(e,y,edge){
  const {box,cyl,walls}=e;
  // Low rail on the lane approach, two taller leaves parked open to
  // either side. The primary school sliding gate is across the road.
  rail(e,[-1012.9,103.1],[-1012.9,114.26],y-.03,1.31,edge);
  rail(e,[-1012.9,107.41],[-1009.88,107.41],y,1.82,edge);
  for(const x of [-1009.88,-1005.45]){
    const u=x+(x< -1007?.22:-.22);
    rail(e,[u,107.41],[u,105.45],y,1.84,edge,true);
    cyl('metal',u,y+.91,105.58,.082,.12,silver,7);
  }
  box('plain',-1009.88,y,107.41,.31,1.94,.37,white);
  // Street-side notices and an intercom on the hinge pier. No invented copy.
  for(const [x,w,c] of [[-1005.45,.23,'#a39f70'],[-1003.55,1.45,'#6598ad'],[-1001.62,.67,'#98927e']]){
    box('metal',x,y+.87,107.625,w+.069,.78,.062,white);
    box('plain',x,y+.92,107.667,w,.64,.037,c);
    for(let j=0;j<3;j++)box('plain',x,y+1.07+j*.134,107.69,w*.62,.036,.021,trim);
  }
  // Short camera arm at the white corner.
  box('metal',-1006.29,y+2.91,102.72,.61,.077,.084,silver);
  box('plain',-1006.61,y+2.97,102.72,.47,.14,.18,white,.39);
  box('metal',-1006.83,y+2.955,102.82,.081,.115,.14,ink,.39);
  for(const x of [-1012.51,-1010.83,-1009.1,-1006.31,-1005.42]){
    const z=113.87;
    cyl('metal',x,y-.04,z,.055,.81,'#d7d8cf',9);
    cyl('metal',x,y+.73,z,.062,.056,silver,9);
    walls.push([x-.055,z,x+.055,z]);
  }
  // The hedge sweeps around the outside of the right gate. Keep the
  // north end of the zebra crossing open to the paved forecourt.
  const points=[[-1004.72,108.18],[-1005.1,108.66],[-1005.09,109.42],
    [-1004.72,110.15],[-1004.08,110.85],[-1003.69,111.57]];
  for(let j=1;j<points.length;j++){
    const a=points[j-1],b=points[j],{w,slab}=edge(e,a,b);
    slab(w/2,y,0,w+.08,.145,.85,'#928d7e');
    slab(w/2,y+.141,0,w+.16,.52+.015*j,.77,[.73,.99,.59],'hedge');
    walls.push([...a,...b]);
  }
  pavers(e,y);
  const x=-1003.05,z=111.62;
  box('plain',x,y,z,.38,.052,.38,ink);
  for(let i=0;i<5;i++)cyl('plain',x,y+.052+i*.135,z,.158-i*.022,.135,
    i%2?'#852b46':white,8,.136-i*.022);
  walls.push([x-.145,z,x+.145,z]);
}
