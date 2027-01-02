// Both sides of 绿怡南路 from 绿怡花园一街 to 福荫路 and the junction with
// 学院路, from the street views of May 2017. The stops, and what is
// inferred, are in docs/street-view-school.md.
import {collegeJunction} from './college-road.js';
import {southWest,southEast,northWest,island,northEast,northRuns,passages,sheets,lane,frontCars,tilt,gate} from './college-front-plan.js';
import {streetEdge,streetHedge,ironFence,goldHedge} from './street-edge.js';
import {clippedHedge} from './street-hedge.js';
import {streetBarriers} from './street-barriers.js';
import {paint,strip} from './street-marks.js';
import {terraceMosaic} from './abc-mosaic.js';
import {noEntry} from './garden-traffic.js';
import {looseStrip,looseCrown,tones} from './loose-planting.js';

const up=[0,1,0],uv=[[0,0],[0,1],[1,1],[1,0]];
const leaf=[.36,.52,.15],deep=[.2,.31,.09],turf=[.42,.45,.17],soil=[.33,.27,.18],flag=[.52,.49,.44],cement=[.8,.78,.72];
const white='#e6e3d9',cap='#c9c6b9',iron='#1d2022',slate=[.17,.17,.165];

// A strip of quads between two lines at a set height over the ground.
function sheet({buf,ground},m,tint,h,poly,f=.21){
  const n=poly.length/2;
  for(let i=1;i<n;i++){
    const q=[poly[i-1],poly[i],poly.at(-1-i),poly.at(-i)];
    let area=0;
    for(let k=0;k<4;k++){const [a,b]=q[k],[c,d]=q[(k+1)%4];area+=a*d-b*c}
    if(Math.abs(area)<.02)continue;
    if(area>0)q.reverse();
    buf(m,...q[0]).quad(...q.map(([x,z])=>[x,ground(x,z)+h,z]),up,q.map(([x,z])=>[x*f,z*f]),tint);
  }
}
const band=(a,b,z,Z,step=4)=>{
  const n=Math.max(1,Math.ceil((b-a)/step)),xs=Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
  return [...xs.map(x=>[x,z]),...xs.toReversed().map(x=>[x,Z])];
};
// The stretches between the ways through.
const split=(a,b,half=.92)=>{
  const out=[];
  let x=a;
  for(const p of [...passages.filter(p=>p>a&&p<b),b+half]){
    if(p-half-x>.5)out.push([x,p-half]);
    x=p+half;
  }
  return out;
};

export function surfaces(env){
  const worn=[.62,.57,.49];
  for(const s of sheets)sheet(env,'lane',worn,lane,s);
  // Concrete of the lane behind the booth.
  sheet(env,'lane',worn,.178,[[223.1,50],[223.05,62],[223.05,74.2],[228.55,74.2],[228.55,62],[228.6,50]]);
  // Grass, then a strip of brick and trodden earth before the terrace.
  sheet(env,'hedge',turf,.21,[...southEast.slice(6,16),...southEast.slice(6,16).toReversed().map(([x])=>[x,99.35])],.6);
  sheet(env,'pave',[.37,.33,.28],.2,band(246,401.5,99.35,100.25),.45);
  for(const [x,w] of [[286,4],[309,7],[318,3],[340,9],[362,3],[388,6]])sheet(env,'lane',soil,.216,band(x,x+w,98.9,99.5));
  for(const p of passages)sheet(env,'pave',flag,.208,[[p-.76,97.87],[p+.76,97.87],[p+.76,100.3],[p-.76,100.3]],.45);
  sheet(env,'lane',soil,.16,band(246,283,100.25,101.3));
  // Slabs between the palms and the gable, down to the next wall.
  sheet(env,'hedge',turf,.19,[[244.4,101.6],[244.4,126],[248.3,126],[248.3,101.3]],.6);
  sheet(env,'pave',flag,.2,[[246.7,100.2],[246.7,126.2],[247.4,126.2],[247.4,100.2]],.45);
  // Flags behind the hedge of the walk-ups.
  sheet(env,'pave',flag,.1,band(183,227.4,98.05,98.75),.45);
  // North bed, with the path from the school side to the zebra.
  sheet(env,'hedge',deep,.19,[[244.6,66],[244.8,70],[245.6,73.5],[247.2,76.6],[249.4,78.9],[251.3,79.8],[255.5,79.8],
    [255.5,75.9],[254.3,75.6],[252.7,72.4],[251.5,70],[250.5,68],[250.3,67.4],[250.1,66.6],[249.9,66]],.6);
  sheet(env,'pave',flag,.2,[[252.6,79.95],[252.5,77.3],[250.6,73.2],[248.8,69.6],[247.2,66],[248.6,66],[250.1,69.4],[251.9,73],[253.6,76.8],[253.8,79.95]],.45);
}

// Half rings of pebbles set in cement at the corner of 学院路.
function mosaic({buf,ground}){
  const X=243.6,Z=99.95,tint=[[.3,.28,.24],[.1,.095,.09],[.3,.25,.17],[.09,.1,.1]];
  for(let k=0;k<6;k++)for(let i=0;i<10;i++){
    const r=.3*k,R=r+.29,a=-.75*Math.PI+i*Math.PI/10*1.15,b=a+Math.PI/10*1.15;
    const p=(r,a)=>{const x=X+r*Math.cos(a)*.72,z=Z+r*Math.sin(a)*.72;return [x,ground(x,z)+.222,z]};
    buf('plain',X,Z).quad(p(r,b),p(R,b),p(R,a),p(r,a),up,uv,tint[k%4]);
  }
}

// Front gardens of the walk-ups: tile wall, lanterns on the piers, a
// screen between them, and paired iron doors under red tile hoods.
function walkupWall(env){
  const {ground,box,buf,walls,compact}=env,tile=terraceMosaic(env),z=99.2,doors=[189.5,198.95,208.4,217.87];
  const pier=(x,h=1.95,w=.4)=>{
    const y=ground(x,z);
    box(tile,x,y-.1,z,w,h+.1,w,'#dfe0da');
    box('plain',x,y+h,z,w+.16,.08,w+.16,white);box('plain',x,y+h+.08,z,w-.08,.1,w-.08,white);
    box('metal',x,y+h-.52,z-w/2-.06,.13,.26,.12,iron);
  };
  const screens=[[.07,.19,.17],[.05,.05,.055],[.3,.36,.34],[.14,.06,.035]];
  const run=(a,b,k)=>{
    const m=(a+b)/2,w=b-a,y=Math.min(ground(a,z),ground(b,z));
    box(tile,m,y-.1,z,w,1.08,.16,'#dfe0da');
    box('plain',m,y+.98,z,w,.05,.22,cap);
    const c=screens[k%4],p=(x,h)=>[x,y+h,z-.02];
    buf('plain',m,z).quad(p(a,1.04),p(a,1.82),p(b,1.82),p(b,1.04),[0,0,-1],uv,c);
    box('metal',m,y+1.8,z,w,.04,.05,iron);
    walls.push([a,z,b,z]);
  };
  let from=182.2,k=0;
  pier(from);
  for(const d of [...doors,226.4]){
    const last=d>220,end=last?224.6:d-1.72,mid=(from+end)/2;
    if(end-from>4){run(from,mid,k++);pier(mid);run(mid,end,k++)}else run(from,end,k++);
    pier(end,last?1.95:2.35,.42);
    if(last)break;
    pier(d,2.35,.42);pier(d+1.72,2.35,.42);
    const y=ground(d,z);
    for(const s of [-1,1]){
      const x=d+s*.86;
      // The leaves stand open: turned in against the side of the porch.
      const gold=k===3&&s>0;
      box('metal',x+s*.6,y+.16,z+.6,.05,1.85,1.05,gold?'#8a6a2e':iron);
      if(!compact)for(const h of [.5,1.1])box('plain',x+s*.565,y+h,z+.6,.02,.3,.7,gold?'#b08a3c':'#3a3d3f');
    }
    const q=(x,h,v)=>[d+x,y+h,z+v],red=[.2,.06,.04];
    const B=buf('plain',d,z);
    B.quad(q(2.1,2.5,-.72),q(-2.1,2.5,-.72),q(-2.1,2.98,0),q(2.1,2.98,0),[0,.83,-.55],uv,red);
    B.quad(q(-2.1,2.5,.72),q(2.1,2.5,.72),q(2.1,2.98,0),q(-2.1,2.98,0),[0,.83,.55],uv,red);
    B.quad(q(-2.1,2.5,-.72),q(2.1,2.5,-.72),q(2.1,2.5,.72),q(-2.1,2.5,.72),[0,-1,0],uv,[.5,.48,.44]);
    for(let i=0;i<=(compact?3:7);i++)box('plain',d-2.05+i*4.1/(compact?3:7),y+2.72,z-.37,.07,.06,.88,'#7a3626',0,-.588);
    from=d+1.72;
  }
  // A tall tiled wall turns down 学院路. Further on a clipped hedge
  // stands against the gable, above a bed of low shrubs.
  const x=224.6;
  for(const v of [100.4,102.8]){
    const y=ground(x,v);
    box(tile,x,y-.25,v,.18,2.35,2.4,'#dfe0da');box('plain',x,y+2.1,v,.28,.07,2.44,cap);
  }
  walls.push([x,99.2,x,104]);
  for(let v=104.4,i=0;v<124;v+=3.3,i++)
    clippedHedge(env,()=>224.5,v,Math.min(124.4,v+3.2),.75,2.02+.05*Math.sin(i*2),Object.assign([.34,.5,.15],{matched:true}),.45);
  walls.push([224.5,104.4,224.5,124.4]);
  for(const [u,h,t] of [[228.9,.34,tones.weed],[227.3,.42,tones.dark],[225.6,.6,tones.moss]])for(let v=100.6;v<126;v+=6.3)
    looseStrip(env,t=>[u,ground(u,v+t)+.05,v+t],Math.min(6.2,126-v),[1,0],{h,w:.5,tone:t,seed:Math.round(u*7+v)});
  // Hedge blocks between the openings, and a low row at the wall.
  const gaps=[[188.3,190.8],[197.7,200.2],[207.1,209.6],[216.6,219.1]];
  for(let x=183.4,i=0;x<226.6;i++){
    const w=1.05+.25*Math.sin(i*2.7),e=x+w;
    if(gaps.every(([a,b])=>e<a||x>b)){
      streetHedge(env,{a:x,b:e,z:97.68,width:.66,height:.9+.06*Math.sin(i*4.1),colour:i%4===2?leaf:[.3,.44,.13]});
      if(x<223.5)streetHedge(env,{a:x+.1,b:e-.1,z:98.93,width:.32,height:.55,colour:deep});
    }
    x=e+.12+.1*Math.sin(i*1.9);
  }
  let g=183;
  for(const [a,b] of [...gaps,[227,228]]){walls.push([g,97.68,a,97.68]);g=b}
}

// East of 学院路: boulders and ground cover, then the stepped stone
// terrace with its trees, and boulders again. White wall and bars behind.
const trunks=[287.2,293.7,298.2,305,311.6,317.7,323.3,329,333.2,341.3,347.3,352,358.6];
function terrace(env){
  const {ground,buf,box,walls}=env,rock=[.165,.132,.085],slab=terraceMosaic(env);
  const wall=(x,z,X,Z,h,tint)=>{
    const L=Math.hypot(X-x,Z-z),n=[(Z-z)/L,0,-(X-x)/L],y=ground(x,z),Y=ground(X,Z);
    // Thin slabs laid dry. The joints come from the tile sheet, drawn
    // out into courses of eight centimetres.
    // Each length keeps to one column of tiles, so only the courses show.
    const u=(Math.floor(x*3)+.3)/64,U=u+.006;
    buf(slab,x,z).quad([x,y,z],[x,y+h,z],[X,Y+h,Z],[X,Y,Z],n,[[u,0],[u,h*.2],[U,h*.2],[U,0]],tint);
  };
  for(const [a,b] of split(283.3,361.2,.95)){
    const n=Math.max(1,Math.round((b-a)/2.45)),w=(b-a)/n;
    for(let i=0;i<n;i++){
      const x=a+i*w,X=x+w,out=trunks.every(t=>t<x-.1||t>X+.1),f=out?100.32:100.78;
      const t=rock.map((v,k)=>v*(1+.16*Math.sin(i*3.1+a+k)));
      wall(x,f,X,f,.95,t);
      if(out){wall(x,100.9,x,f,.95,t);wall(X,f,X,100.9,.95,t)}
      const y=.95;
      sheet(env,'plain',slate,y,band(x-(out?.03:0),X+(out?.03:0),f-.04,101.35));
    }
    if(a>284)wall(a,101.4,a,100.3,.95,rock);
    if(b<361)wall(b,100.3,b,101.4,.95,rock);
    streetHedge(env,{a:a+.1,b:b-.1,z:101.02,width:.56,height:1.42,bottom:.93,colour:[.3,.44,.13]});
    walls.push([a,100.35,b,100.35]);
    if(b<361)walls.push([b,100.35,b,101.5]);
    if(a>284)walls.push([a,100.35,a,101.5]);
  }
  for(const x of trunks){
    // Square stone planters of the street trees.
    const y=ground(x,100.4);
    box('plain',x,y+.1,100.42,1,.2,.72,'#8b867b');
    box('plain',x,y+.3,100.42,.82,.01,.54,'#3a2f22');
  }
  for(const [x,r] of [[285.6,.28],[296.6,.2],[308.9,.3],[314.6,.24],[320.6,.18],[336.4,.22],[344.6,.26],[355.9,.22]])
    boulder(env,x,100.3,r,.5,x*3,[.4,.28,.14]);
}
function boulder({buf,ground},x,z,r,flat,turn,tint){
  // Ten faces, seated in the soil.
  const y=ground(x,z)+.18,B=buf('plain',x,z),n=6,ring=(h,k)=>i=>{
    const a=turn+i*2*Math.PI/n,w=r*k*(1+.22*Math.sin(i*2.3+turn));
    return [x+Math.cos(a)*w*1.35,y+h*r*flat*(1+.2*Math.sin(i*1.7+turn)),z+Math.sin(a)*w*.8];
  };
  const p=ring(-.3,1),q=ring(1,.72);
  for(let i=0;i<n;i++){
    const a=turn+(i+.5)*2*Math.PI/n,t=tint.map(v=>v*(.82+.3*((i*7)%5)/5));
    B.quad(p(i+1),p(i),q(i),q(i+1),[Math.cos(a)*.8,.5,Math.sin(a)*.8],uv,t);
  }
  B.quad(q(4),q(3),q(1),q(0),up,uv,tint);B.quad(q(3),q(2),q(1),q(1),up,uv,tint);B.quad(q(0),q(5),q(4),q(4),up,uv,tint);
}
function groundCover(env){
  const {compact,ground,ball}=env,gold=goldHedge(env);
  for(const [A,B] of [[245.4,282.8],[361.8,402.6]])for(const [a,b] of split(A,B,.95)){
    for(let x=a+.3,i=0;x<b-.2;i++){
      const r=.36+.1*Math.sin(i*2.9+a);
      if(x>266||i%3===0)boulder(env,x,100.36,r,(x>300?.36:.52)+.1*Math.sin(i),i*1.3+a,x>300?[.2,.17,.125]:[.36,.31,.24]);
      if(!compact&&x>266&&x<300&&i%2)boulder(env,x+.35,100.5,r*.8,1.15,i*2.1,[.33,.285,.22]);
      x+=r*2.5;
    }
    // Ivy and pothos, then shrubs up the face of the wall.
    for(let x=a;x<b-.3;x+=4){
      const e=Math.min(b,x+4);
      streetHedge(env,{a:x,b:e,z:100.95,width:.62,height:.42+.07*Math.sin(x),colour:deep});
      looseStrip(env,t=>[x+t,ground(x+t,100.7)+.12,100.7],e-x,[0,-1],{h:.42,w:.34,tone:tones.dark,seed:Math.round(x)});
      if(!compact)looseStrip(env,t=>[x+t,ground(x+t,101.1)+.35,101.1],e-x,[0,-1],{h:.6,w:.3,tone:tones.moss,gaps:.25,seed:Math.round(x)+40});
    }
  }
  // Clipped globes before the wall, two of them golden.
  for(const [x,r,k] of [[248.8,.42,0],[250.3,.36,1],[251.7,.4,1],[254.6,.46,0],[257.2,.36,0],[260.9,.44,0],[387.4,.4,0],[389,.46,0],[390.8,.42,0],[392.4,.42,0],[394.2,.46,0]])
    ball(k?gold:'hedge',x,ground(x,100.72)+.2+r*.8,100.72,r,k?[.62,.8,.5]:[.33,.47,.15],.9);
  for(const [x,h,r] of [[246.6,1.5,.9],[256,1.9,.9],[263.6,1.6,.8],[276.5,1.9,1],[370.4,1.7,.9],[397.6,1.9,1]])
    looseCrown(env,x,ground(x,100.9)+.3,100.9,r,h,x%2>1?tones.moss:tones.weed,Math.round(x));
  for(const [x,h,n] of [[249.4,2.3,7],[252.9,1.7,6],[262.3,2,7],[265.6,2.3,8],[268.4,2.1,7],[279,1.9,6],[374.6,2,7],[377,2.5,8],[379.3,2.1,7],[381.5,2.6,8],[383.9,2.2,7],[385.8,1.9,6]])bananas(env,x,100.9,h,n,x);
  // Tall shrubs inside the railing of the last garden.
  for(const [x,r,h] of [[367,1.5,2.9],[373.4,1.3,2.7],[382.6,1.5,3],[388.2,1.5,2.7],[394.6,1.4,2.5]])
    looseCrown(env,x,ground(x,102.5)+.7,102.5,r,h,[.115,.215,.05],Math.round(x));
}
function streetSign({ground,box,cyl,sign,solid}){
  // Blue estate plate on a black post beside the first garden.
  const x=246.6,z=104.9,y=ground(x,z)+.18;
  for(const s of [-.42,.42])cyl('metal',x,y-.1,z+s,.03,1.9,'#1d1f21',6);
  box('metal',x,y+1.2,z,.05,.62,.98,'#174a86');
  sign('',x-.035,y+1.51,z,-Math.PI/2,.96,.6,{streetPlate:true,glow:.1,pixelsPerMetre:170,draw:(g,w,h)=>{
    g.fillStyle='#174a86';g.fillRect(0,0,w,h);
    g.strokeStyle='#eef2f4';g.lineWidth=w*.05;g.beginPath();g.arc(-w*.32,h*1.1,w*.62,-1.4,0);g.stroke();
    g.fillStyle='#f4f6f6';g.textAlign='center';g.textBaseline='middle';
    g.font='bold '+h*.33+'px sans-serif';g.fillText('学院路',w*.62,h*.42);
    g.font=h*.12+'px sans-serif';g.fillText('COLLEGE ROAD',w*.62,h*.72);
  }});
  solid(x,z,.1,.95);
}
// Broad leaves of bananas and canna before the wall.
function bananas(env,x,z,h,n,seed){
  const {buf,ground,compact}=env,B=buf('plain',x,z),y=ground(x,z)+.2;
  for(let i=0;i<n;i+=compact?2:1){
    const a=i*2.4+seed,c=Math.cos(a),s=Math.sin(a),H=h*(.72+.28*Math.sin(i*1.7+seed)**2),r=.16*h+.1*h*(i%3),w=.1*h;
    const p=(t,e)=>[x+c*r*t-s*e,y+H*[.3,1,.86][t],z+s*r*t+c*e],g=[.022+.012*(i%3),.058+.016*(i%3),.014];
    for(const [A,C,u,v] of [[0,1,.25*w,w],[1,2,w,.2*w]]){
      const q=[p(A,-u),p(A,u),p(C,v),p(C,-v)];
      B.quad(...q,[c*.5,.8,s*.5],uv,g);B.quad(...q.toReversed(),[-c*.5,.6,-s*.5],uv,g);
    }
  }
}
function gardenFence(env){
  const {ground,buf,box,walls}=env,z=101.42;
  for(const [A,B,base,pier] of [[247.9,283.2,1.1,2.75],[283.2,361.3,1.38,3],[361.3,402.9,1.1,2.75]])
    for(const [a,b] of split(A,B))ironFence(env,{line:[[a,z],[b,z]],base,iron:1.25,pitch:8.6,pier:[.5,.5,pier],stone:'#d9d6cb',wall:'#cfccc1',tint:[.022,.024,.024]});
  // Brown slats and green cloth tied behind the bars of two gardens.
  for(const [a,b,c] of [[331,353.9,[.085,.03,.02]],[355.9,361.2,[.012,.1,.085]]]){
    const y=Math.min(ground(a,z),ground(b,z)),p=(x,h)=>[x,y+h,z-.03];
    buf('plain',(a+b)/2,z).quad(p(a,1.42),p(a,2.52),p(b,2.52),p(b,1.42),[0,0,-1],uv,c);
  }
  // Iron leaves of the ways through, standing open.
  for(const p of passages)for(const s of [-1,1]){
    const y=ground(p,z);
    for(const h of [.25,1.95])box('metal',p+s*.84,y+h,z+.5,.04,.05,.9,iron);
    for(let i=0;i<7;i++)box('metal',p+s*.84,y+.1,z+.08+i*.14,.022,1.95,.022,iron);
  }
  // The first garden turns down 学院路 for three metres. The gable
  // stands on the line of the wall after that.
  ironFence(env,{line:[[247.9,101.6],[247.9,104.6]],base:1.1,iron:1.25,pitch:3,pier:[.5,.5,2.75],stone:'#d9d6cb',wall:'#cfccc1',tint:[.022,.024,.024]});
}

// The clipped rows that turn from 绿怡南路 into 学院路 and the oval bed.
function corners(env){
  const {ground,cyl,box,solid,compact,lin}=env;
  const along=(x,a,b,w,h,c)=>{
    for(let z=a;z<b;z+=7)clippedHedge(env,x,z,Math.min(b,z+7),w,h,Object.assign([...c],{matched:true}));
    solid(x((a+b)/2),(a+b)/2,w,b-a);
  };
  along(()=>230.05,101.4,126.6,1,.78,leaf);
  along(z=>244.95+(z-101.6)*.02,101.7,125.8,1.15,.76,leaf);
  along(()=>248.15,106.2,125.6,.5,1,[.3,.45,.13]);
  for(let v=102;v<125;v+=6)looseStrip(env,t=>[245.75,ground(245.75,v+t)+.2,v+t],5.9,[-1,0],{h:.5,w:.8,tone:tones.dark,seed:Math.round(v)});
  // Narrow hedge on the island in front of the booth.
  const mixed=(a,b,c)=>clippedHedge(env,()=>230.72,a,b,.62,.72,Object.assign([...c],{matched:true}));
  for(let z=58.4,i=0;z<79.2;z+=2.1,i++)mixed(z,Math.min(79.3,z+2.1),i%4===2?[.42,.3,.13]:[.5,.66,.19]);
  looseStrip(env,t=>[230.72,ground(230.72,58.4+t)+.55,58.4+t],20.7,[1,0],{h:.36,w:.42,tone:tones.lime,both:true,seed:58});
  solid(230.72,68.8,.62,21);
  // Oval bed: a low clipped ring around ferns and a fan palm.
  const ring=[[246.2,69.4],[246.1,72],[247.1,75.2],[249,77.4],[251,78.3],[251.8,77.3],[249.9,73.5],[247.9,69.5]];
  const B=env.buf('hedge',249,74),c=[.34,.49,.14],mid=[249,74];
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],P=([x,z],k,h)=>{const X=mid[0]+(x-mid[0])*k,Z=mid[1]+(z-mid[1])*k;return [X,ground(X,Z)+h,Z]};
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/-L,0,(b[0]-a[0])/L],s=n[0]*(a[0]-mid[0])+n[2]*(a[1]-mid[1])>0?1:-1;
    const q=[P(a,1,.1),P(a,1,.68),P(b,1,.68),P(b,1,.1)];
    B.quad(...(s>0?q:q.reverse()),n.map(v=>v*s),[[0,0],[0,.6],[L,.6],[L,0]],c,undefined,s>0?[.5,1,1,.5]:[.5,1,1,.5]);
    const r=[P(a,1,.68),P(b,1,.68),P(b,.62,.62),P(a,.62,.62)];
    const f=[P(a,.62,.62),P(b,.62,.62),[mid[0],ground(...mid)+.6,mid[1]],[mid[0],ground(...mid)+.6,mid[1]]];
    const flip=(b[0]-a[0])*(a[1]-mid[1])-(b[1]-a[1])*(a[0]-mid[0])>0;
    B.quad(...(flip?r:r.reverse()),up,[[0,0],[L,0],[L,.7],[0,.7]],c.map(v=>v*1.15));
    B.quad(...(flip?f:f.reverse()),up,[[0,0],[L,0],[L/2,1],[L/2,1]],[.2,.36,.08]);
    env.walls.push([...a,...b]);
  }
}

// The garden wall, iron gate and planted tip at the mouth of 绿怡花园一街.
function gardenCorner(env){
  const {ground,buf,box,cyl,walls,solid,beam,V}=env,tile=terraceMosaic(env),z=68.1,x=221.6;
  const wall=(a,b,c,d)=>{
    const L=Math.hypot(c-a,d-b),yaw=Math.atan2(b-d,c-a),m=(a+c)/2,n=(b+d)/2,y=Math.min(ground(a,b),ground(c,d));
    box(tile,m,y-.2,n,L,.75,.18,'#dfe0da',yaw);box('plain',m,y+.55,n,L,.07,.26,cap,yaw);
    box('plain',m,y+.62,n,L,1.2,.04,'#3c4542',yaw);box('plain',m,y+1.82,n,L,.06,.1,'#8f938e',yaw);
    walls.push([a,b,c,d]);
  };
  const pier=(a,b,w=.5,h=2.2)=>{
    const y=ground(a,b);
    box(tile,a,y-.2,b,w,h+.2,w,'#dfe0da');box('plain',a,y+h,b,w+.2,.1,w+.2,cap);
  };
  for(const [a,b] of [[208.2,z],[213,z],[218.1,z],[x,z]])pier(a,b,b===z&&a>218?.72:.5);
  wall(208.4,z,212.8,z);wall(213.2,z,217.8,z);// The glazed bay runs up to the side of the house.
  wall(x,61,x,67.8);
  // Two bronze leaves over three steps.
  const g=ground(219.8,z),bronze='#4a3322';
  walls.push([218.4,z,221.3,z]);
  for(let i=0;i<=12;i++)box('metal',218.55+i*.225,g+.3,z,.026,1.5+.3*Math.sin(i*Math.PI/12),.026,bronze);
  for(const h of [.34,1,1.72])box('metal',219.9,g+h,z,2.8,.05,.035,bronze);
  for(const s of [-.68,.68])box('plain',219.9+s,g+.45,z-.03,.95,1.2,.02,'#4d2a1d');
  for(let i=0;i<2;i++)box('plain',219.9,g-.1,z+.32+.28*i,2.7,.32-.13*i,.3,'#b9b4a6');
  // Hedges at the wall foot and around the tip of the bed.
  const hedge=(x,a,b,w,h,c)=>clippedHedge(env,()=>x,a,b,w,h,Object.assign([...c],{matched:true}));
  hedge(222.78,52,67.3,.55,.62,leaf);
  for(const [a,b] of [[209.5,213.4],[213.9,217.7]])streetHedge(env,{a,b,z:68.5,width:.45,height:.5,colour:leaf});
  streetHedge(env,{a:217.9,b:222.6,z:79.35,width:.75,height:.58,colour:leaf});
  hedge(223.75,74.4,77.9,.7,.58,leaf);
  for(const [a,b] of [[209,215],[215.4,221.2]])looseStrip(env,t=>[a+t,ground(a+t,77.3)+.1,77.3],b-a,[0,1],{h:1.25,w:.8,tone:tones.dark,both:true,seed:Math.round(a)});
  walls.push([217.9,79.3,222.6,79.3]);
  // Trestle of an old barrier, and the two discs against entry.
  const q=ground(224.15,76.9)+.2,top=V(224.1,q+1.75,76.6);
  for(const [a,b] of [[223.9,77.6],[224.35,75.7],[224.35,76.9]])beam('metal',V(a,q,b),top,.035,.035,'#d8cfc6');
  for(const [a,b,h,turn] of [[223.3,77.2,2.05,.15],[222.75,67.9,1.95,Math.PI/2]]){
    const y=ground(a,b);
    cyl('metal',a,y,b,.035,h+.4,a<223?'#33302e':'#8b9291',6);noEntry(env,a+.05*Math.sin(turn),y+h,b+.05*Math.cos(turn),turn);solid(a,b,.1,.1);
  }
}

// Tall clipped blocks on the north side behind a low row, or behind
// spider lilies past the gate.
function northPlanting(env){
  const {ground,walls,compact}=env;
  // The same row closes off the railing behind the oval bed.
  clippedHedge(env,z=>251.25+(z-68)*.51,68.4,74.9,.8,2.1,Object.assign([.36,.54,.15],{matched:true}));
  looseStrip(env,t=>[254.5,ground(254.5,76+t)+.15,76+t],3.4,[-1,0],{h:.55,w:.5,tone:tones.dark,seed:9});
  for(const [A,B] of northRuns){
    const first=A<300,a=first?255.7:A+.3,b=B-(first?.5:.4);
    for(let x=a;x<b-.5;x+=6){
      const e=Math.min(b,x+6);
      if(first)streetHedge(env,{a:x,b:e,z:79.25,width:.7,height:.66,colour:deep});
      else{
        streetHedge(env,{a:x,b:e,z:78.8,width:.6,height:.34,colour:[.14,.23,.06]});
        for(const [z,h] of [[79.45,.44],[79,.56]])if(!compact||h>.5)looseStrip(env,t=>[x+t,ground(x+t,z)+.05,z],e-x,[0,1],{h,w:.34,tone:tones.dark,seed:Math.round(x*3+z)});
      }
    }
    for(let x=a+.2,i=0;x<b-.8;i++){
      const w=Math.min(b-x,1.75+.4*Math.sin(i*2.3+a)),h=2.05+.12*Math.sin(i*1.9);
      streetHedge(env,{a:x,b:x+w,z:78.25+.06*Math.sin(i*3),width:1.1,height:h,bottom:.42,colour:i%5===3?[.3,.46,.12]:[.44,.64,.18]});
      x+=w+.62+.3*Math.sin(i*4.7+1);
    }
    walls.push([a,79.6,b,79.6]);
  }
}

function markings(env){
  const draw=paint(env,[.78,.77,.73]),yellow=paint(env,[.56,.36,.07],'white');
  // The zebra runs on over both shoulders.
  for(const z of [80.86,81.81,82.76,83.71,94.16,95.11,96.06,97])draw([[250.4,z-.25],[250.4,z+.25],[253.6,z+.25],[253.6,z-.25]]);
  for(let x=262.4;x<399;x+=4.7)strip(draw,x,93.9,x+5.2,97.45,.1);
  for(let x=343;x<386;x+=4.6)strip(draw,x,81.2,x+5.6,84,.09);
  // Two single bays before the gate lean the other way.
  for(const x of [333.6,336.4,339])strip(draw,x,80.9,x+1.9,84,.09);
  // Yellow lattice where nobody may stop, either side of the zebra.
  for(const [a,b,z,Z] of [[244.8,250,97.05,97.75],[254,260.4,96.9,97.6],[254.2,264.6,80.35,81.35]]){
    const n=Math.round((b-a)/1.15),w=(b-a)/n;
    strip(yellow,a,z,b,z,.06);strip(yellow,a,Z,b,Z,.06);
    for(let i=0;i<n;i++){strip(yellow,a+i*w,z,a+(i+1)*w,Z,.055);strip(yellow,a+i*w,Z,a+(i+1)*w,z,.055)}
  }
}

function furniture(env){
  const {ground,box,cyl,solid,sign,ball,compact,buf}=env;
  const grey='#9aa09f',pale='#e4e5e1',green='#2f7465';
  // Lids in the grass: two long concrete ones, two lifted sheets, one new.
  for(const [x,z,w,d,c] of [[249.5,98.7,1.8,1,'#8d8a82'],[253.7,98.6,.9,1,'#85827a'],[317.3,98.75,1.5,.95,'#5f5a50'],[320.9,98.5,1.5,1.1,'#7b776d'],[376.3,98.6,.9,1,'#b9b6ac']]){
    const y=ground(x,z)+.2;
    box('plain',x,y,z,w,.045,d,c);box('plain',x,y+.046,z,w-.24,.004,d-.24,'#6b675e');
  }
  // Steel frames set in the slabs by the kerb, and grates.
  for(const [x,z] of [[314,95.7],[315.7,95.7],[318.9,96]])for(const [w,c,h] of [[.14,[.95,.93,.88],.01],[.03,[.07,.07,.07],.014],[0,[.62,.6,.54],.018]])
    sheet(env,'lane',c,lane+h,[[x-.45-w,z-.33-w],[x+.45+w,z-.33-w],[x+.45+w,z+.33+w],[x-.45-w,z+.33+w]]);
  for(const [x,z] of [[205.8,80.9],[211.9,80.7],[199,96.6],[206.6,96.8]])sheet(env,'lane',[.035,.035,.035],lane+.012,[[x-.34,z-.17],[x+.34,z-.17],[x+.34,z+.17],[x-.34,z+.17]]);
  // White camera posts: a plain arm and a box, or a dome at the corner.
  for(const [x,z,h,s] of [[244.75,98.8,4.6,-1],[281.6,98.7,4.3,1],[364.1,98.75,4.3,1],[403.2,98.2,5.2,-1]]){
    const y=ground(x,z);
    cyl('metal',x,y,z,.075,h,pale,compact?6:9,.055);
    box('metal',x,y+.2,z,.34,.03,.34,pale);
    box('metal',x+s*.5,y+h-.06,z,1.1,.07,.07,pale);
    box('metal',x,y+h*.58,z-.05,.32,.5,.22,'#d3d6d4');
    if(s>0)box('metal',x+.9,y+h-.02,z,.34,.14,.12,pale);
    else{cyl('metal',x-.98,y+h-.28,z,.05,.24,pale,6);ball('metal',x-.98,y+h-.36,z,.14,'#3c4549')}
    solid(x,z,.16,.16);
  }
  // Small green plates on thin stakes, and the board behind the railing.
  for(const [x,z,a] of [[247,98.6,Math.PI],[254.9,79.5,0]]){
    const y=ground(x,z)+.18;
    cyl('metal',x,y,z,.016,1.15,'#8e9391',4);
    box('plain',x,y+1.1,z,.42,.34,.02,'#2b8a72',a);
    for(const [h,w] of [[1.3,.26],[1.2,.3]])box('plain',x+Math.sin(a)*.014,y+h,z+Math.cos(a)*.014,w,h>1.25?.07:.03,.006,'#dfeae4',a);
  }
  const notice=(x,z,w,h,y0,a,rows,c)=>{
    const y=ground(x,z)+y0,s=Math.sin(a),t=Math.cos(a);
    for(const d of [-.4,.4])cyl('metal',x+d*w*t,ground(x,z),z-d*w*s,.025,y0+h,'#8b9291',5);
    box('plain',x,y,z,w,h,.04,'#dfe3e4',a);
    box('plain',x+s*.022,y+.03,z+t*.022,w-.06,h-.06,.012,c,a);
    for(const [v,u,k] of rows)box('plain',x+s*.03,y+h*v,z+t*.03,w*u,h*k,.01,'#dce4ea',a);
  };
  // Two sheets tied to the bars of the school gate, and a board of fine
  // lines that cannot be read in the pictures.
  box('plain',325.2,ground(325.2,76.8)+1.55,76.8,.5,.36,.02,'#d9d2ac');box('plain',326.1,ground(326.1,76.8)+1.25,76.8,.46,.66,.02,'#5d83ad');
  notice(249,76,.86,1.05,1.5,.25,[[.82,.66,.08],[.66,.5,.06],[.5,.74,.045],[.38,.74,.045],[.26,.6,.045],[.14,.7,.045]],'#1f5fae');
  // Hydrant, and two wheelie bins at the kerb of 学院路.
  const hx=228.1,hz=98.55,hy=ground(hx,hz);
  cyl('metal',hx,hy,hz,.1,.72,'#b3261f',compact?6:9);cyl('metal',hx,hy+.72,hz,.14,.12,'#b3261f',compact?6:9,.05);
  box('metal',hx,hy+.48,hz,.42,.13,.15,'#b3261f');solid(hx,hz,.26,.26);
  for(const [x,z,a] of [[231.45,98.9,.5],[231.4,99.65,.2]]){
    const y=ground(x,z)+.15;
    box('plain',x,y,z,.42,.84,.48,'#2a323d',a);box('plain',x,y+.84,z,.48,.07,.54,'#1d242d',a);
    solid(x,z,.44,.5);
  }
}

const barriers=[
  {type:'blocks',at:[[228.3,95],[231.9,98.4]],link:'bar'},
  {type:'blocks',at:[[243.9,96.5],[250,97.1]],link:'bar'},
  {type:'blocks',at:[[252.8,97.1],[259.9,97.15]],link:'bar'},
  {type:'blocks',at:[[244.9,76.9],[249.3,80.5]],link:'bar'},
  {type:'blocks',at:[[257.5,80.6],[262.6,80.6]],link:'bar'},
  // Striped posts on the centre line, with a plastic chain between.
  {type:'post',at:[[184.6,88.5],[190.6,88.5],[196.8,88.5],[202.4,88.6],[207.8,88.6]],link:'tape'},
  {type:'post',at:[[297.5,88.3],[306,88.35],[311.4,88.35],[315.4,88.35]],link:'tape'},
  {type:'post',at:[[343.4,88.35],[349.4,88.35],[357,88.35],[362.2,88.35],[367.2,88.35]],link:'tape'},
  {type:'cone',at:[[296.7,88.5],[369.2,88.45]]}
];

export function collegeFront(env){
  if(!env.D?.academy||!env.D?.equ||!collegeJunction(env.roads))return [];
  surfaces(env);mosaic(env);
  const e=(line,o={})=>streetEdge(env,{line,out:-1,kerb:'plain',rise:.1,walls:env.walls,...o});
  e(southWest,{out:1});e(southEast,{out:1});
  e(northWest);e(northEast);
  for(const [a,b] of northRuns)e([[a,80],[b,80],...(b>380?[[b+.7,79.3],[b+.9,77.6]]:[])]);
  e(island,{out:1});
  walkupWall(env);gardenCorner(env);gardenFence(env);terrace(env);groundCover(env);corners(env);northPlanting(env);streetSign(env);
  markings(env);furniture(env);streetBarriers(env,barriers);
  const items=frontCars();
  for(const [i,x] of trunks.entries()){
    const young=x===323.3||x===329;
    items.push({k:0,x,z:100.42,s:young?.52:.74+.07*Math.sin(i*2.1),c:young?[.62,.72,.3]:[.34,.46,.24],azimuth:i*2.4,...(young?{}:{stretch:1.08})});
  }
  for(const [x,z,s] of [[185.7,98.4,.9],[197,98.4,.95],[206.8,98.4,1],[217.1,98.4,1],[226,98.3,.85],[223.1,75.7,.95],[229.9,63.4,.9]])items.push({k:0,x,z,s,crown:1,c:[.36,.48,.24],azimuth:x});
  for(const [x,z,s] of [[229.1,100.9,1.5],[229.1,105.9,1.45],[229,111.2,1.5],[229.1,116.6,1.45],[229,122,1.5],[245.9,103.3,.9],[245.9,109.6,1.5],[245.9,115.9,1.45],[245.9,122.2,1.5],[259,100.9,.42],[268.4,100.9,.5],[279,100.9,.46],[366.6,100.9,.5],[374.2,100.9,.45],[384,100.9,.46],[399.6,100.9,.5],[250,74.6,.36]])
    items.push({k:1,x,z,s,azimuth:x*1.3});
  return items;
}

// Generated planting, lamps and cars that stood on the old footway.
export function frontItems(items,roads){
  if(!collegeJunction(roads))return;
  let write=0;
  const ghosts=[0,0,0];
  for(const t of items){
    const {x,z,k}=t;
    const south=z>92&&x>182&&x<405&&(z<102||z<127.6&&(x>224&&x<234.8||x>243&&x<248.2));
    const north=z>65.9&&z<86&&x>244.3&&x<251.6||z>58&&z<85&&x>224.8&&x<(k===4?235.2:234);
    if(k===3){
      // Lamps stand in the strip behind the kerb, as far apart as in 2017.
      const to=lamps.get(Math.round(x*10));
      if(to&&Math.abs(z-to[2])<1){
        if(!to[0])continue;
        t.x=to[0];t.z=to[1];
      }
    }else if(k<5&&k!==3&&(south||north)){
      if(k<3){if(!t.c&&t.azimuth===undefined)ghosts[k]+=1+(t.ghosts||0);continue}
      t.gone=true;
    }
    if(ghosts[k]){t.ghosts=(t.ghosts||0)+ghosts[k];ghosts[k]=0}
    items[write++]=t;
  }
  items.length=write;
}
const lamps=new Map([[2123,[212.3,97.75,94.6]],[2763,[270.6,98.7,94.5]],[3403,[0,0,94.5]],[2328,[227.8,98.1,97.6]],[2317,[227.8,98.1,97.6]],[3083,[294.7,79.1,83.5]],[3723,[344.9,79.1,83.4]],[4043,[378.4,98.7,94.4]]]);
