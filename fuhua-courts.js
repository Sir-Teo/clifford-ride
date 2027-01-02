// The outer gardens face across 福华路. The west side follows the exposed
// C gables. On the east the narrower B houses sit behind separate walls.
// See docs/fuhua-courts.md for the breaks in the two runs.
import {clippedHedge} from './street-hedge.js';
import {bquGate} from './bqu-gardens.js';
import {seventhBooth,seventhBikes,seventhCorner} from './fuhua-seventh.js';
import {endScreens} from './cqu-end-screens.js';
import {cquGate} from './cqu-gardens.js';
import {hedgeTurn} from './cqu-mouths.js';
import {looseStrip,tones} from './loose-planting.js';
import {drainSlabs,footwayAtKerb,fuhuaEdge,gableEdge,hedgeLine,openGarden} from './fuhua-edge.js';

const white='#fafbf9',coping='#e3e4df',rim='#babcb7';
export function fuhuaCourts({D,roads}){
  const r=roads[230],out=[];
  if(!D?.cqu||!D.bqu||r?.n!=='福华路'||r.w!==9||r.p[13]?.[1]!==-207.4||
     r.p[21]?.[1]!==-533.7||r.p[1]?.[1]!==297.1)return out;
  for(const side of [-1,1]){
    const west=side<0;
    const sites=west?D.cqu.sites:D.bqu.sites;
    const ends=sites.filter(s=>west?s.last&&s.x+s.width/2>590:s.first&&s.x-s.width/2<616);
    for(const north of ends){
      if(north.side>0)continue;
      const south=ends.find(s=>s.n===north.n&&s.side>0);
      if(!south)continue;
      const gate=s=>{
        const u=-side*s.width/2;
        return [s.x+u,s.z+s.slope*u+s.side*(west?cquGate(s):bquGate(s)).v];
      };
      const [x,a]=gate(north),[X,b]=gate(south);
      // The extra junction vertex between First and Second lies north
      // of these groups. Keep all offsets relative to the mapped kerb.
      const j=r.p.findIndex(([,z])=>z<a);
      if(j<=0||r.p[j-1][1]<b)continue;
      const [u,v]=r.p[j],[U,V]=r.p[j-1];
      const axis=z=>u+(U-u)*(z-v)/(V-v);
      // Taper the exposed ends of the narrow strip beside the southern C walls.
      const taper=west&&north.n>=18?1.7:0;
      out.push({side,n:north.n,a,b,x,X,north,south,axis,taper});
    }
  }
  return out;
}

// The stock 2.1 m sidewalk ends at 6.60 m from the centre line.
const setback=side=>side<0?7.32:7.55;
export function fuhuaWalk(W){
  const runs=fuhuaCourts(W);
  return (x,z)=>{
    if(x<593||x>612||z< -529||z>293)return 0;
    for(const {a,b,axis,side,taper} of runs)if(z>=a-taper&&z<=b+taper){
      const d=side*(x-axis(z));
      if(d>=6.58&&d<=setback(side)){
        if(z>=a&&z<=b)return .26;
        return .26*Math.max(0,1-Math.max(a-z,z-b)/taper);
      }
    }
    return 0;
  };
}

// Behind the cement corners the hedge bends back into the side street and
// meets the planted verge there.
const cornerHedge=(a,b)=>({a:a-1.3,b:b+1.3,bend:z=>.75*Math.max(0,a-z,z-b)**2});

function pavement(W,run){
  const {axis,side,n,a,b,taper}=run;
  const line=hedgeLine(run),inside=footwayAtKerb(run),turn=side<0&&!W.compact?(inside?cornerHedge:hedgeTurn)(a+.2,b-.2):null;
  const centre=z=>axis(z)+side*(line+(turn?turn.bend(z):0));
  // The door of the first gable opens straight on to the footway.
  const spans=n===2&&inside?[[turn?.a??a+.2,-522.85],[-521.55,turn?.b??b-.2]]:side>0&&n===3?[[-285.8,-284.5],[-281.6,b-.2]]:[turn?[turn.a,turn.b]:[a+.2,b-.2]];
  for(const [u,v] of spans){
    clippedHedge(W,centre,u,v,.7,.684+.033*Math.cos(n*2.43)+(inside?.1:0),W.lin(inside?'#93a78d':'#d0e3c8'),.12);
    W.walls.push([centre(u),u,centre(v),v]);
  }
  if(inside)drainSlabs(W,run);
  // Narrow flagstones against the side wall, including a dark run of
  // drainage slabs. Cover the exposed edge where the footway steps down.
  // On the C side this is bare soil and old cement, never a footway.
  const ground=side<0?'lane':'pave',B=W.buf(ground,centre(a),a),N=Math.ceil((b-a)/1.3);
  const point=(z,d,h=.26)=>{
    const x=axis(z)+side*d;
    return [x,W.ground(x,z)+h,z];
  };
  const outer=setback(side);
  for(const [l,r,tint,h] of side<0?[[inside?6.43:6.59,outer,inside?'#64584a':'#7d7767',.262]]:[[6.59,outer-.28,'#acb3b7',.263],[outer-.28,outer,'#808584',.26]]){
    const colour=W.lin(tint);
    for(let i=0;i<N;i++){
      const z=a+(b-a)*i/N,Z=a+(b-a)*(i+1)/N;
      const L=side>0?l:r,R=side>0?r:l;
      B.quad(point(z,L,h),point(Z,L,h),point(Z,R,h),point(z,R,h),[0,1,0],
        [[0,i*.41],[0,(i+1)*.41],[(r-l)*.32,(i+1)*.41],[(r-l)*.32,i*.41]],colour);
    }
  }
  // No path runs behind the kerbside hedge. Ground cover fills the strip up to
  // the wall (09004800121705021546076249B, …188619B, …226939B, …265919B).
  if(side<0&&!inside)for(const [d,h,tone] of [[5.75,.52,tones.dark],[6.5,.42,tones.moss]])
    looseStrip(W,t=>point(a+.3+t,d,.2),b-a-.6,[-side,0],{h,w:.42,tone,seed:n*7+d|0,both:true,gaps:.06,step:W.compact?1.6:.8});
  for(const [z,d] of [[a,-1],[b,1]]){
    const l=d===side?6.59:outer,r=d===side?outer:6.59;
    const end=z+d*taper,len=Math.hypot(taper,.26),t=len*.38;
    B.quad(point(end,l,0),point(end,r,0),point(z,r),point(z,l),[0,taper/len,d*.26/len],
      [[0,0],[.27,0],[.27,t],[0,t]],W.lin('#8b8d89'));
    if(taper){
      // The road kerb closes the inner edge. Return the garden edge below grade.
      const [u,v]=d>0?[z,end]:[end,z];
      B.quad(point(u,outer,-.04),point(v,outer,-.04),point(v,outer,v===z?.26:0),
        point(u,outer,u===z?.26:0),[-1,0,0],[[0,0],[t,0],[t,.1],[0,.1]],W.lin('#808584'));
    }
  }
}

// Tiled shelves, condensers and their short external drains.
// Mount to the end plane, away from both the stair and the stack of
// windows 3.73 m along the wall. The fan mesh is shared with the houses.
function services({box,fits},s){
  const x=s.x+s.width/2,z=s.z+s.slope*s.width/2+s.side*6.08;
  const pair=s.n===6||s.n===14,upper=s.n%3===1;
  const y=s.base+(upper?6.28:3.16);
  // Where there are two they stand one above the other, as at the seventh
  // and the fifteenth street corners. Stop 09004800121705021546076249B.
  for(const d of pair?[0,1.17]:[0]){
    const Z=z;
    box('plain',x+.248,y+d,Z,.53,.106,1.033,coping);
    if(pair)box('plain',x+.2,y+d,Z+.49,.4,d?.1:1.17,.07,coping);
    else box('plain',x+.23,y+.884,Z,.51,.083,1.061,white);
    fits.push([3,x+.01,y+.456+d,Z,Math.PI/2,1,1,[.78,.8,.78]]);
    for(const off of [-.325,.325])
      box('metal',x+.18,y+d-.117,Z+off,.41,.035,.038,'#727872',0,0,.48);
  }
  const Z=z+.609;
  box('metal',x+.083,s.base+2.71,Z,.059,y-s.base-2.14,.056,rim);
  box('metal',x+.083,y+.514,Z-.117,.061,.064,.265,rim);
}

// Raised side terrace between Sixteenth and Seventeenth. The 2017
// view shows a blue-green screen to the south and a covered drying bay.
function dryingBay({box},run){
  const {a,b,axis,north,south}=run;
  const z=(a+b)/2+1.43,x=axis(z)+7.78,y=Math.max(north.base,south.base)+3.75;
  const trim='#acb8b2';
  box('plain',x+1.08,y-.41,z,2.53,.41,8.62,coping);
  box('metal',x+.99,y+2.46,z,2.66,.094,8.82,'#689a98',0,0,.058);
  box('metal',x-.33,y+2.31,z,.093,.152,8.87,'#587977');
  for(let i=-4;i<=4;i++){
    const t=z+i*1.065;
    box('metal',x-.115,y,t,.062,2.39,.06,trim);
    if(i===4)break;
    if(i>=0){
      box('plain',x-.058,y+.064,t+.529,.028,2.214,1.037,i%2?'#407977':'#4e878d');
      box('metal',x-.119,y+1.68,t+.53,.055,.053,1.06,trim);
    }else{
      for(let j=1;j<7;j++)box('metal',x-.119,y,t+j*.152,.023,.92,.023,trim);
      box('plain',x+.24,y+1.31+.09*i,t+.47,.043,.69-.09*i,.67,
        ['#677d8e','#e3dacc','#864345','#33414f'][i+4]);
    }
  }
  box('metal',x-.12,y+.91,z,.067,.054,8.58,trim);
  box('metal',x+.24,y+1.97,z-2.12,.04,.049,4.36,trim);
  for(const t of [z-4.2,z])box('metal',x+.06,y+1.97,t,.4,.04,.043,trim);
  for(const d of [-1,1])box('metal',x+1,y+2.32,z+d*4.24,2.36,.083,.06,trim,0,0,.058);
}

function boundary(W,run){
  const {box,ground,walls,mats}=W;
  const {north,south,n,side,x,X,a,b,axis}=run;
  const west=side<0,tile=mats.bquTile?'bquTile':'plain';
  // Stepped coping. The two houses can be on different levels, even
  // though their end walls look continuous from across the road.
  const edge=z=>axis(z)+side*setback(side);
  const mid=(a+b)/2,angle=Math.atan((edge(b)-edge(a))/(b-a));
  const green=!west&&(n===3||n===4||n===5);
  for(const s of [north,south]){
    // On the C side the blank gable itself stands behind the hedge, as in the
    // views of 2 May 2017. Only the mouth of the rear alley is walled.
    const start=s===north?(west?north.z-.1:a):mid,end=s===north?mid:west?south.z+.1:b;
    const pos=s===north?a:b,house=s===north?x:X;
    const limit=west?s.base+2.94:s.base+(n===9?3.67:3.06);
    const top=green&&s===south?ground(edge(pos),pos)+1.28:limit;
    const foot=Math.min(ground(edge(start),start),ground(edge(end),end))-.24;
    const z=(start+end)/2,w=edge(z),len=end-start;
    if(openGarden(run,s))continue;
    box(tile,w,foot,z,.176,top-foot,len,west?'#dcdcd4':white,angle);
    box('plain',w,top,z,.208,.064,len,coping,angle);
    if(green&&s===south){
      box('hedge',w+.22,top-.28,z,.648,1.73,len-.05,[.71,.89,.68],angle);
    }
    if(west&&(s.seed%3||n===6||n===14))services(W,s);
    // Return to the existing garden post without crossing its gate.
    const d=edge(pos);
    if(!west){
      const l=Math.abs(house-d),H=Math.min(top,s.base+2.32);
      box(tile,(d+house)/2,foot,pos,l+.076,H-foot,.175,white);
      box('plain',(d+house)/2,H,pos,l+.098,.064,.209,coping);
    }
    walls.push([d,pos,house,pos]);
  }
  if(footwayAtKerb(run))for(const s of [north,south])gableEdge(W,run,s);
  if(west&&n>=18&&n<=20)endScreens(W,run,edge);
  if(!west&&n===9)dryingBay(W,run);
  walls.push([edge(a),a,edge(b),b]);
}

export function fuhuaFronts(W){
  const runs=fuhuaCourts(W);
  fuhuaEdge(W,runs);
  for(const run of runs){
    pavement(W,run);
    boundary(W,run);
    if(seventhCorner(run)){
      seventhBooth(W,run);
      directions(W,run.axis(run.a)-6.92,-376.35,Math.PI/2);
    }
    if(run.side<0&&run.n===14)sixteenth(W,run);
  }
}

// Replace only the legacy planting in fitted strips. Keep the gap at
// the shorter C row, the trees by the school and the opposite park.
export function fuhuaTrees(W,items){
  const rows=fuhuaCourts(W);
  if(!rows.length)return;
  if(rows.some(seventhCorner))seventhBikes(items);
  const lamps=items.filter(t=>t.k===3&&t.x>594&&t.x<612);
  let keep=0;
  for(const t of items){
    // A map shrub sat directly on the corner footway. Keep its foliage
    // on the narrow grass between the chain and the pavement.
    if(t.k===2&&t.x===597.7&&t.z===80.2){t.x=595.94;t.s=.61}

    if(t.k<=2&&t.x>592&&t.x<612&&rows.some(({a,b,side,axis})=>{
      if(t.z<a-.55||t.z>b+.55)return false;
      const q=(t.x-axis(t.z))*side;
      return q>4.5&&q<7.52;
    }))continue;
    items[keep++]=t;
  }
  items.length=keep;
  for(const run of rows){
    const {a,b,axis,n,side}=run,line=hedgeLine(run);
    // Behind the footway north of 七街 the trunks stand further apart, and
    // the railed gable of 二街 has none.
    const few=footwayAtKerb(run),count=few?3:(n*7+side)%5===0?5:4;
    for(let i=0;i<(few&&n===2?0:count);i++){
      let z=a+2.14+(b-a-4.28)*i/(count-1)+.53*Math.sin(i*6.91+n*11);
      const x=axis(z)+side*line;
      const lamp=lamps.find(t=>Math.abs(t.x-x)<.76&&Math.abs(t.z-z)<1.55);
      if(lamp)z=lamp.z+(lamp.z<(b+a)/2?1.68:-1.68);
      const scale=.66+.072*Math.sin(z*12);
      items.push({x:axis(z)+side*line,z,k:0,lift:.26,s:scale,
        crown:i===2&&n%4===0?0:1,stretch:(.99+.088*Math.cos(z*4))/scale,
        azimuth:z*3.41,c:[.82,.98,.74]});
    }
  }
}

// Standing in the cross street looking south, east is on the left.
// The plate in the 2021 close-up points to 福华路 on that side.
function sixteenth({ground,box,cyl,sign,walls},run){
  const z=run.a-1.04,x=run.x-.62,y=ground(x,z)+.07;
  const pole='#a6adae',blue='#126da5';
  cyl('metal',x,y-.16,z,.045,2.51,pole,10);
  cyl('metal',x,y+1.54,z,.05,.43,blue,10);
  for(let j=0;j<5;j++)cyl('metal',x,y+1.942+j*.034,z,.053,.015,'#505659',10);
  box('metal',x,y+1.903,z-.066,1.84,.54,.033,pole);
  walls.push([x-.067,z,x+.067,z]);
  sign('',x,y+2.173,z-.09,Math.PI,1.84,.54,{streetPlate:true,bg:blue,day:.04,glow:.12,
    draw(g,w,h){
      g.scale(w/368,h/108);
      g.fillStyle='#f2f4e9';g.fillRect(1,77,366,30);
      g.strokeStyle='#e3f1ee';g.lineWidth=3;g.strokeRect(1.5,1.5,365,105);
      const type='"PingFang SC","Noto Sans SC",sans-serif';
      g.font='600 27px '+type;
      [...'祈福福华十六街'].forEach((t,i)=>g.fillText(t,44+i*46.5,26));
      g.font='600 18px sans-serif';g.fillText('QIFU   FUHUA   16   JIE',184,60);
      g.fillStyle='#185f89';g.font='700 18px '+type;
      g.fillText('←   福 华 路',70,92);g.fillText('福 荫 路   →',298,92);
    }});
  // The earlier panorama shows the small red hydrant at the foot
  // of the paired round plates, outside the clipped return.
  const X=run.axis(run.a)-5.16,Z=run.a-.43;
  directions({ground,cyl,walls,sign},X,Z,Math.PI);
  const u=X+.156,v=Z-.35,H=ground(u,v)+.26,red='#bc3728';
  for(const [base,height,r,R] of [[-.07,.29,.131,.115],[.22,.046,.153,.153],
    [.266,.33,.102,.102],[.596,.065,.128,.12],[.661,.084,.113,.062],[.745,.046,.041,.041]])
    cyl('metal',u,H+base,v,r,height,red,10,R);
  box('metal',u,H+.397,v,.363,.124,.126,red);
  for(const d of [-1,1])box('metal',u+d*.182,H+.382,v,.05,.154,.15,'#963126');
  walls.push([u-.178,v,u+.178,v]);
}

function directions({ground,cyl,walls,sign},X,Z,yaw){
  const Y=ground(X,Z);
  cyl('metal',X,Y-.11,Z,.036,2.7,'#357a62',9);
  walls.push([X-.055,Z,X+.055,Z]);
  sign('',X+.05*Math.sin(yaw),Y+1.975,Z+.05*Math.cos(yaw),yaw,.562,1.186,{day:.03,glow:.11,streetPlate:true,
    draw(g,w,h){
      g.scale(w/56,h/118);
      const disk=(y,r,c)=>{
        g.fillStyle=c;g.beginPath();g.arc(28,y,r,0,2*Math.PI);g.fill();
      };
      disk(28,28,'#dfdeda');disk(28,26,'#1952a2');
      g.beginPath();g.moveTo(28,8);
      for(const [u,v] of [[40,25],[32,25],[32,46],[24,46],[24,25],[16,25]])g.lineTo(u,v);
      g.closePath();g.fillStyle='#f7f6ee';g.fill();
      disk(90,28,'#b93125');disk(90,23,'#f4f3ec');
      g.fillStyle='#202425';g.font='bold 27px sans-serif';g.fillText('20',28,91);
    }});
}
