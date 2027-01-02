// The mouths of the C区 streets on 福荫路 and 福华路, and the notice
// boards beside the stair doors. Every plate and disc below was read from
// the street views of 2 May 2017. See docs/cqu-corners.md.
import {DoubleSide,MeshStandardMaterial,SphereGeometry} from './lib/three.module.min.js';
import {vergeKerb,cquPoint,cquRoads} from './cqu-site.js';
import {cquCars,cquTrees} from './cqu-parking.js';
import {cquGables} from './cqu-gables.js';
import {gardenGrowth} from './cqu-growth.js';
import {cuiyiHydrant} from './cuiyi-east.js';

const ordinal={1:'FIRST',2:'SECOND',3:'THIRD',5:'FIFTH',6:'SIXTH',7:'SEVENTH',8:'EIGHTH',
  9:'NINTH',10:'TENTH',11:'ELEVENTH',12:'TWELFTH',13:'THIRTEENTH',15:'FIFTEENTH',
  16:'SIXTEENTH',17:'SEVENTEENTH',18:'EIGHTEENTH',19:'NINETEENTH',20:'TWENTIETH',
  21:'TWENTY-FIRST',22:'TWENTY-SECOND',23:'TWENTY-THIRD',25:'TWENTY-FIFTH'};
export const streets=Object.keys(ordinal).map(Number);
const zh=n=>'第'+(n<10?'':n<20?'十':'二十')+(n%10?'一二三四五六七八九'[n%10-1]:'')+'街';

// One way streets alternate. Discs on the south corner unless marked N.
// up = blue arrow, 20 = the limit below it, no = no entry.
export const west={2:'no',3:'N up',5:'no',7:'no',8:'up 20',9:'N no',10:'up 20',11:'no',
  12:'up 20',13:'no',15:'up 20',16:'N no',18:'no',20:'no',21:'up 20',22:'no',23:'up 20',25:'no'};
export const east={1:'S up',2:'N up 20',3:'no',5:'N up',6:'N no',8:'N no',9:'up 20',10:'no',11:'up 20',12:'no',13:'up 20',15:'no',
  17:'no',18:'up 20',20:'up 20',21:'no',22:'up 20',23:'no',25:'up 20'};
const hydrants=[2,5,7,9,11,13,16],eastHydrants=[13,18];

// A single sheet, 512 units square. Plates above, discs and boards below.
const cell={up:[0,352,78,78],20:[78,352,78,78],no:[0,432,78,78],kids:[78,432,78,78],
  board:[158,352,116,102],board1:[276,352,116,102],board2:[394,352,116,102],
  bell:[158,458,34,52],pink:[196,458,40,52],red:[240,458,40,52],avenue:[256,290,128,58],avenue2:[384,290,128,58],
  back:[300,470,8,8],green:[330,470,8,8],c25:[350,458,70,52],
  n25:[424,458,40,24],n26:[468,458,40,24],lawn:[424,484,40,26],yield:[472,485,25,25]};
const plate=n=>{const i=streets.indexOf(n);return [i%4*128,(i>>2)*58,128,58]};
const uv=([x,y,w,h],e=1)=>[[x+e,y+h-e],[x+w-e,y+h-e],[x+w-e,y+e],[x+e,y+e]].map(([u,v])=>[u/512,1-v/512]);

function paint(cv,size){
  const [canvas,g]=cv(size,size);
  const font='"Noto Sans SC","Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif';
  g.scale(size/512,size/512);
  g.fillStyle='#8b8f8b';g.fillRect(0,0,512,512);
  g.textAlign='center';g.textBaseline='middle';
  const green='#138061',pale='#e2efe4';
  const base=([x,y,w,h])=>{
    g.fillStyle=green;g.fillRect(x,y,w,h);
    g.strokeStyle=pale;g.lineWidth=1.6;g.strokeRect(x+2.5,y+2.5,w-5,h-5);
    g.fillStyle=pale;
  };
  for(const n of streets){
    const c=plate(n),[x,y]=c;
    base(c);g.fillRect(x+31,y+3,1.3,52);
    // The linked diamonds of the estate over the district letter.
    g.lineWidth=2.3;
    for(const d of [-4.5,4.5]){
      g.beginPath();g.moveTo(x+17+d,y+9);g.lineTo(x+24.5+d,y+17);g.lineTo(x+17+d,y+25);g.lineTo(x+9.5+d,y+17);g.closePath();g.stroke();
    }
    g.font='800 19px sans-serif';g.fillText('C',x+17,y+41);
    const text=zh(n);
    g.font='700 '+(text.length>4?19:22)+'px '+font;
    g.fillText(text.split('').join(text.length>4?'':'\u2009'),x+79,y+21,86);
    g.font='800 12.5px sans-serif';g.fillText(ordinal[n],x+79,y+44,86);
  }
  for(const [c,t,e] of [[cell.avenue,'福荫路','FU YIN ROAD'],[cell.avenue2,'福华路','FU HUA ROAD']]){
    const [x,y]=c;
    base(c);g.font='700 24px '+font;g.fillText(t,x+64,y+21);
    g.font='800 12.5px sans-serif';g.fillText(e,x+64,y+44);
  }
  const disc=([x,y,w],rim,fill,r=31)=>{
    for(const [q,c] of [[39,rim],[r,fill]]){g.fillStyle=c;g.beginPath();g.arc(x+w/2,y+w/2,q,0,7);g.fill()}
    return [x+w/2,y+w/2];
  };
  let [X,Y]=disc(cell.up,'#d8dcdc','#1d62b0',37);
  g.fillStyle='#f4f5f0';g.beginPath();
  for(const [u,v] of [[0,-28],[15,-9],[6,-13],[6,27],[-6,27],[-6,-13],[-15,-9]])g.lineTo(X+u,Y+v);
  g.fill();
  [X,Y]=disc(cell[20],'#c0342c','#f1efe8',30);
  g.fillStyle='#232425';g.font='800 34px sans-serif';g.fillText('20',X,Y+2);
  [X,Y]=disc(cell.no,'#cfd2cf','#c62f2a',37);
  g.fillStyle='#f4f1e9';g.fillRect(X-27,Y-6,54,12);
  // Warning triangle with two walking children.
  const [tx,ty]=cell.kids;
  g.fillStyle='#8b8f8b';g.fillRect(tx,ty,78,78);
  for(const [q,c] of [[0,'#26241f'],[5,'#e7b62b']]){
    g.fillStyle=c;g.beginPath();g.moveTo(tx+39,ty+4+2*q);g.lineTo(tx+76-1.7*q,ty+70-q);g.lineTo(tx+2+1.7*q,ty+70-q);g.fill();
  }
  g.fillStyle='#26241f';g.strokeStyle='#26241f';g.lineWidth=3.4;
  for(const [u,s] of [[31,1],[46,.86]]){
    const v=ty+63-25*s;
    g.beginPath();g.arc(tx+u,v-3,3.5*s,0,7);g.fill();
    g.beginPath();g.moveTo(tx+u,v);g.lineTo(tx+u,v+13*s);g.lineTo(tx+u-5,v+24*s);g.moveTo(tx+u,v+13*s);g.lineTo(tx+u+5,v+24*s);
    g.moveTo(tx+u-6,v+9);g.lineTo(tx+u+6,v+6);g.stroke();
  }
  // Blue header and footer, a dark field and three or four typed sheets.
  for(const [i,c] of [cell.board,cell.board1,cell.board2].entries()){
    const [x,y,w,h]=c;
    g.fillStyle='#1c5ca8';g.fillRect(x,y,w,h);
    g.fillStyle='#3d4650';g.fillRect(x+3,y+17,w-6,h-32);
    g.fillStyle='#dfe9f2';g.font='700 10px '+font;g.fillText('祈福新邨公告栏',x+w/2,y+9);
    g.fillRect(x+12,y+h-9,w-24,2);g.fillRect(x+26,y+h-5,w-52,1.4);
    const sheets=[[[7,25,29,42],[42,20,29,40],[76,22,32,39],[48,65,24,15]],
      [[6,20,32,44],[41,22,31,42],[75,20,34,46]],
      [[8,22,44,31],[8,57,30,25],[58,20,32,44],[92,24,18,26]]][i];
    for(const [j,[u,v,a,b]] of sheets.entries()){
      g.fillStyle=i===0&&j===3?'#c9a17c':i===2&&j===1?'#e7b9bd':'#e9ebe6';g.fillRect(x+u,y+v,a,b);
      g.fillStyle='#8d949a';g.fillRect(x+u+a*.25,y+v+3,a*.5,2);
      for(let k=8;k<b-3;k+=3.4)g.fillRect(x+u+3,y+v+k,(a-6)*(k>b-8?.5:.93-(k*7%5)*.05),1);
    }
  }
  const [bx,by]=cell.bell;
  g.fillStyle='#4a4d4f';g.fillRect(bx,by,34,52);g.fillStyle='#2b2d2e';g.fillRect(bx+4,by+4,26,15);
  g.fillStyle='#b4b6b2';for(let i=0;i<12;i++)g.fillRect(bx+6+i%3*8,by+23+(i/3|0)*6.4,5.4,4);
  for(const [c,a,b] of [[cell.pink,'#dd9fa6','#a65d68'],[cell.red,'#b32a22','#e0ae55']]){
    const [x,y,w,h]=c;
    g.fillStyle=a;g.fillRect(x,y,w,h);g.fillStyle=b;
    if(c===cell.red){g.font='700 27px '+font;g.fillText('福',x+w/2,y+h/2)}
    else for(let k=8;k<h-5;k+=5)g.fillRect(x+6,y+k,w-12-(k*3%7),1.6);
  }
  g.fillStyle='#39806a';g.fillRect(326,466,16,16);
  {const [x,y]=cell.c25;g.fillStyle='#24506f';g.fillRect(x,y,70,52);g.fillStyle='#e9eee9';
    g.font='800 15px sans-serif';g.fillText('C',x+35,y+12);g.fillText('25',x+35,y+28);g.font='700 10px sans-serif';g.fillText('Street',x+35,y+43)}
  // Booth numbers in red and the small green board on the corner lawn.
  for(const [c,t] of [[cell.n25,'25'],[cell.n26,'26']]){
    const [x,y,w,h]=c;
    g.fillStyle='#ece7d8';g.fillRect(x,y,w,h);g.fillStyle='#b5342c';g.font='800 21px sans-serif';g.fillText(t,x+w/2,y+h/2+1);
  }
  {const [x,y]=cell.yield;g.fillStyle='#e9e7e0';g.fillRect(x,y,25,25);g.fillStyle='#232425';g.font='800 23px '+font;g.fillText('让',x+12.5,y+13.5)}
  {const [x,y]=cell.lawn;g.fillStyle='#2c7d6c';g.fillRect(x,y,40,26);g.fillStyle='#e3efe6';
    g.font='800 11px '+font;g.fillText('C区',x+20,y+9);g.fillRect(x+5,y+17,30,1.6);g.fillRect(x+9,y+21,22,1.4)}
  return canvas;
}

export function cquSheet({mats,cv,tx},compact){
  mats.cquBoards??=new MeshStandardMaterial({map:tx(paint(cv,compact?256:640)),vertexColors:true,roughness:.47,side:DoubleSide});
}
export const sheetUV=(name,e)=>uv(cell[name],e);

// Two faced steel plate. (dx,dz) runs along its length.
export function card(W,[x,y,z],dx,dz,w,h,c,back=c){
  if(typeof c==='string')c=cell[c];
  if(typeof back==='string')back=cell[back];
  const b=W.buf('cquBoards',x,z),one=[1,1,1],p=(s,t,d)=>[x+dx*s-dz*d,y+t,z+dz*s+dx*d],a=w/2;
  b.quad(p(-a,0,.012),p(a,0,.012),p(a,h,.012),p(-a,h,.012),[-dz,0,dx],uv(c),one);
  b.quad(p(a,0,-.012),p(-a,0,-.012),p(-a,h,-.012),p(a,h,-.012),[dz,0,-dx],uv(back),one);
  const edge=uv(cell.back),col=[.75,.75,.75];
  b.quad(p(-a,h,.012),p(a,h,.012),p(a,h,-.012),p(-a,h,-.012),[0,1,0],edge,col);
  for(const s of [-a,a])b.quad(p(s,0,-.012*s/a),p(s,0,.012*s/a),p(s,h,.012*s/a),p(s,h,-.012*s/a),[dx*s/a,0,dz*s/a],edge,col);
}
// Face towards (nx,nz). The rear is bare galvanised steel.
export function disc(W,x,y,z,nx,nz,r,name,tri,turn=0){
  const b=W.buf('cquBoards',x,z),c=cell[name],g=[cell.back[0]+4,cell.back[1]+4],one=[1,1,1],N=tri?3:20;
  const ring=(d,back)=>{
    const m=b.v(x+nx*d,y,z+nz*d,back?-nx:nx,0,back?-nz:nz,
      (back?g[0]:c[0]+39)/512,1-(back?g[1]:c[1]+39)/512,...one);
    for(let i=0;i<=N;i++){
      const a=2*Math.PI*i/N,u=Math.sin(a)*r,v=Math.cos(a)*r,U=Math.sin(a-turn)*38,T=Math.cos(a-turn)*38;
      b.v(x+nz*u+nx*d,y+v,z-nx*u+nz*d,back?-nx:nx,0,back?-nz:nz,
        (back?g[0]:c[0]+39+U)/512,1-(back?g[1]:c[1]+39-T)/512,...one);
      if(i)back?b.tri(m,m+i,m+i+1):b.tri(m,m+i+1,m+i);
    }
    return m;
  };
  if(tri){
    const p=(u,v,d)=>[x+nz*u+nx*d,y+v,z-nx*u+nz*d],q=[[-r,-r*.9],[r,-r*.9],[0,r*.95],[0,r*.95]];
    const t=[[2,70],[76,70],[39,4],[39,4]].map(([u,v])=>[(c[0]+u)/512,1-(c[1]+v)/512]);
    b.quad(...q.map(([u,v])=>p(u,v,.01)),[nx,0,nz],t,one);
    b.quad(...[1,0,2,2].map(i=>p(...q[i],-.01)),[-nx,0,-nz],uv(cell.back),one);
  }else{ring(.011);ring(-.011,true)}
}

const paintGreen='#39806a';
function gooseneck(W,x,z,dx,dz,c,lift){
  const {cyl,beam,V,ground,walls}=W,y=ground(x,z)+lift,top=2.56,r=.15;
  cyl('metal',x,y-.3,z,.036,top-r+.3,paintGreen,9);
  cyl('metal',x,y-.02,z,.058,.05,'#2f6a58',9);
  let p=V(x,y+top-r,z);
  for(let i=1;i<=4;i++){
    const a=i*Math.PI/8,d=r*(1-Math.cos(a)),q=V(x+dx*d,y+top-r+r*Math.sin(a),z+dz*d);
    beam('metal',p,q,.066,.066,paintGreen);p=q;
  }
  beam('metal',p,V(x+dx*1.13,y+top,z+dz*1.13),.066,.066,paintGreen);
  for(const d of [.29,.93])beam('metal',V(x+dx*d,y+top-.02,z+dz*d),V(x+dx*d,y+top-.135,z+dz*d),.018,.018,'#3c4642');
  card(W,[x+dx*.61,y+top-.535,z+dz*.61],dx,dz,.9,.41,c);
  walls.push([x-.05,z,x+.05,z]);
}
function post(W,x,z,nx,nz,faces,lift){
  const {cyl,ground,walls}=W,y=ground(x,z)+lift,two=faces.length>1,top=two?2.72:2.45;
  cyl('metal',x,y-.3,z,.031,top+.3,paintGreen,8);
  for(const [i,f] of faces.entries()){
    const h=top-.27-i*.6;
    disc(W,x+nx*.046,y+h,z+nz*.046,nx,nz,f==='no'?.31:.285,f);
    W.box('metal',x+nx*.018,y+h-.012,z+nz*.018,.05,.03,.05,'#6d756f');
  }
  // Streets closed to cars from 福华路 give way to it, on the same post. Seen at
  // 三街, 六街 and 十街 (1612367089B, 1615097049B, 1626267999B).
  if(nx>0&&faces.includes('no'))giveWay(W,x-.05,y+top-.3,z);
  walls.push([x-.045,z,x+.045,z]);
}
function giveWay({buf},x,y,z){
  const B=buf('cquBoards',x,z),t=(r,d,c)=>{
    const g=[cell.back[0]+4,cell.back[1]+4].map((v,i)=>i?1-v/512:v/512),p=(u,v)=>[x-d,y+v*r,z-u*r];
    B.quad(p(0,-1),p(-.87,.5),p(.87,.5),p(.87,.5),[-1,0,0],[g,g,g,g],c);
  };
  t(.42,0,[1.5,.16,.12]);t(.31,.004,[2.4,2.4,2.3]);
  B.quad(...[[-.5,-.45],[.5,-.45],[.5,.55],[-.5,.55]].map(([u,v])=>[x-.008,y+v*.25,z+u*.25]),[-1,0,0],uv(cell.yield),[1,1,1]);
}

// Opal ball on a slim black pole, standing in the kerb hedge.
let ball;
export function lamp(W,x,z,lift){
  const {cyl,ground,put,at,canopyLamps,walls,mats,night}=W,y=ground(x,z)+lift;
  if(!mats.cquGlobe){
    mats.cquGlobe=new MeshStandardMaterial({vertexColors:true,roughness:.36,emissive:0xffd9a0,emissiveIntensity:0});
    night.push([mats.cquGlobe,1.5,0]);
  }
  ball??=new SphereGeometry(.215,W.compact?8:11,W.compact?5:7);
  W.box('metal',x,y-.3,z,.105,.55,.105,'#20211f');
  cyl('metal',x,y+.24,z,.034,2.42,'#262725',W.compact?5:6);
  cyl('metal',x,y+2.63,z,.05,.1,'#20211f',6,.12);
  put('cquGlobe',ball,at(x,y+2.91,z),'#f4f1e6');
  // An opal ball throws sideways as well, so its pool reaches the beds.
  canopyLamps?.push({x,z,h:y+2.91-ground(x,z),spread:1.24});
  walls.push([x-.06,z,x+.06,z]);
}

// Wheelie bins in a row, lids towards the wall.
const blue='#2a5fae',dark='#33373b';
export function bins(W,x,z,side,lift,colours=[blue]){
  for(const [i,c] of colours.entries()){
    const X=x+i*.64+.02*Math.sin(x),y=W.ground(X,z)+lift,a=.04*Math.sin(X*3.1);
    W.box('white',X,y+.07,z,.49,.83,.5,c,a);
    W.box('white',X,y+.9,z-side*.01,.56,.055,.6,c,a);
    W.box('white',X,y+.955,z-side*.03,.47,.035,.44,c,a);
    W.box('metal',X,y+.83,z+side*.31,.46,.035,.04,'#1f2224',a);
    W.box('metal',X,y,z+side*.19,.52,.19,.17,'#1b1c1d',a);
    W.solid(X,z,.55,.6);
  }
}

export function cquCorners(W){
  const {roads,ground,D}=W,sites=D.cqu?.sites;
  if(!sites)return [];
  cquSheet(W,W.compact);
  const axis=r=>{
    const p=r.p.find((q,i)=>i&&q[0]>595)??r.p.at(-1),a=r.p[0],b=p;
    return x=>a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
  };
  for(const [i,id] of cquRoads.entries()){
    const n=streets[i],r=roads[id],row=sites.filter(s=>s.road===id);
    if(!r||id===4||!row.length)continue;
    const fwd=r.p[0][0]<r.p.at(-1)[0]?r:{...r,p:[...r.p].reverse()},z=axis(fwd);
    for(const end of [-1,1]){
      const on=side=>{
        const xs=row.filter(s=>s.side===-side).flatMap(s=>s.p.map(p=>p[0]));
        return xs.length?end<0?Math.min(...xs):Math.max(...xs):null;
      };
      const S=on(1)??on(-1),N=on(-1)??on(1);
      // The south row of 十二街 and the north row of 十三街 stop at the
      // garden, but the signs stand out on 福华路.
      const garden=end>0&&(n===12||n===13),far=Math.max(S,N);
      // At 一街 and north of 二街 the rows end early, and the signs stand at
      // the corner of the lawn by 福华路 (1545261839B, 1545312359B).
      const lawn=side=>end>0&&(n===1&&side>0||n===2&&side<0);
      // Posts stand at the end of the planted verge where there is one.
      const beds=side=>!garden&&!lawn(side)&&row.some(s=>s.side===-side);
      const at=(side,d,bed)=>{if(lawn(side)){const x=593.9-d;return [x,z(x)+side*(r.w/2+2.5)]}const x=(garden?far:side>0?S:N)+end*(bed?bed-.9:d);return [x,z(x)+side*(r.w/2+(bed?2.14:.3))]};
      const faces=((end<0?west:east)[n]??'').split(' ').filter(Boolean);
      let side=end<0?1:-1;
      if(faces[0]==='N'||faces[0]==='S')side=faces.shift()==='N'?-1:1;
      // Plates run into the street from the corner. Those of 25th stand
      // at its north side, where the C区 houses are.
      if(!(n===16&&end>0)){
        const q=n===25?-1:1,bed=beds(q)&&.55,[x,Z]=at(q,.12,bed);
        gooseneck(W,x,Z,-end,0,plate(n),bed?.2:.07);
      }
      if(faces.length){const bed=beds(side)&&.8,[x,Z]=at(side,.78,bed);post(W,x,Z,end,0,faces,bed?.2:.07)}
      if(n===25&&end<0){
        // A small plate of its own on a black post.
        const [x,Z]=at(1,1.5),y=ground(x,Z)+.07;
        W.cyl('metal',x,y-.3,Z,.03,2.5,'#26292a',8);
        card(W,[x-.03,y+1.72,Z],0,1,.58,.44,'c25','back');
        W.walls.push([x-.045,Z,x+.045,Z]);
      }
      if(n===9&&end<0){const [x,Z]=at(-1,1.3);gooseneck(W,x,Z-2.6,0,-1,cell.avenue,.07)}
      if(n===13&&end<0){
        const [x,Z]=at(-1,1.35),q=Z-3.1,y=ground(x,q)+.07;
        W.cyl('metal',x,y-.3,q,.031,2.62,paintGreen,8);
        disc(W,x-.045,y+2.02,q,-1,0,.37,'kids',true);
        W.walls.push([x-.045,q,x+.045,q]);
      }
      if((end<0?hydrants:eastHydrants).includes(n)){const [x,Z]=at(-1,1.5);cuiyiHydrant(W,x,Z-.45)}
    }
  }
  const spots=[...cquTrees(),...cquCars()];
  const open=(x,z,r)=>!spots.some(t=>t.k!==2&&Math.hypot(t.x-x,t.z-z)<(t.k===4?r+1.4:r));
  for(const [i,id] of cquRoads.entries()){
    if(id===4)continue;
    const n=streets[i],row=sites.filter(s=>s.road===id);
    // Lamps stand on the line between two homes, clear of both gates.
    for(const side of [-1,1]){
      let last=side<0?402:424;
      for(const s of row)if(s.side===side){
        const u=s.width/2-.28,[x,z]=cquPoint(s,u,(vergeKerb(s)||s.kerb(u))-.3);
        if(x-last<38||!open(x,z,.95))continue;
        lamp(W,x,z,vergeKerb(s)?.2:.07);last=x;
      }
    }
    // Service cable stapled along each free gable, slack between fixings.
    if(!W.compact)for(const s of row)for(const d of [-1,1])if(d<0?s.first:s.last){
      const B=W.buf('plain',s.x,s.z),black=W.lin('#2b2b2a'),h=s.base+(s.pitched?3.7:4.75);
      for(let k=0;k<5;k++){
        const p=(t,y)=>{const [x,z]=cquPoint(s,d*(s.width/2+.035),.3+10.9*t/5);return [x,h+y-.05*(t%2)-.1*Math.sin(t*2+s.index),z]};
        B.quad(p(k,0),p(k+1,0),p(k+1,.035),p(k,.035),[d,0,0],[[0,0],[.1,0],[.1,.1],[0,.1]],black);
      }
    }
    // One dark and one blue bin by the gaps between the blocks.
    const north=row.filter(s=>s.side>0&&s.last);
    for(const s of north.slice(0,-1)){
      const u=s.width/2+(s.group?.5:1.5),[x,z]=cquPoint(s,u,(vergeKerb(s)||s.kerb(u)-.68)+.34);
      if(open(x+.3,z,1.25))bins(W,x,z,1,.12,(n*5+s.group)%4?[blue,dark]:[blue]);
    }
  }
  // Discs across 福华路 at the mouths of 八街, 九街 and 十街, facing it. Stops
  // 09004800121705021546136809B, ...546226939B and ...546304049B.
  for(const [x,z,f] of [[608.8,-326.1,['up','20']],[608.9,-284.9,['no']],[610,-244.3,['up','20']]])post(W,x,z,-1,0,f,.1);
  cquGables(W);
  return gardenGrowth(W);
}
