// West end of 湖景二十六街. See docs/hujing-shop.md for the May 2017 views.
import {noEntry} from './garden-traffic.js';

const pole=[-69.6,114.63];
export function hujingPlate(r){
  if(r.i===652&&r.n==='湖景二十六街'&&r.w===5.5&&r.p[0]?.join()==='-97.6,110')return pole;
}
export const fifteenPole=[108.86,440.57];
export const fifteenStreet=r=>r.i===669&&r.n==='湖景十五街'&&r.w===5.5&&r.p.at(-1)?.join()==='116.3,445.4';
export function hujingEnamel(g,w,h,number){
  g.scale(w/240,h/160);
  g.fillStyle='#196070';
  g.fillRect(7,7,99,146);
  g.fillRect(110,7,123,146);
  g.fillStyle='#eef2e9';
  g.font='bold 35px serif';g.fillText('湖景',56,62,88);
  g.font='bold 82px Georgia,serif';g.fillText(number,171,62,108);
  g.font='bold 17px Georgia,serif';g.fillText('LAKE VIEW',56,123,89);
  g.font='bold 21px Georgia,serif';g.fillText('STREET',155,122,77);
  g.font='bold 21px serif';g.fillText('街',210,122);
}

function entrance(W){
  const {box,sign,solid,ground}=W;
  const [x,z]=pole,y=ground(x,z),iron='#303e40';
  // Two separate posts. The disc faces the roundabout while the
  // small number plate hangs on the side facing across the lane.
  for(const [u,v] of [pole,[x-.34,z+.43]]){
    box('metal',u,y-.1,v,.065,u===x?3.12:2.62,.065,iron);
    solid(u,v,.07,.07);
  }
  box('metal',x+.41,y+2.86,z,.88,.042,.05,iron);
  box('metal',x+.451,y+2.29,z,.765,.58,.043,'#788681');
  sign('',x+.451,y+2.58,z-.025,Math.PI,.765,.58,
    {bg:'#eef2e9',draw:(g,w,h)=>hujingEnamel(g,w,h,'26'),streetPlate:true,pixelsPerMetre:245,day:.04,glow:.12});
  noEntry(W,x-.4,y+2.17,z+.43,-Math.PI/2);
}

// Short rubber strip, not a kerb or a wall. Keep both sides inside
// the lane and align the blocks to its actual eastward slope.
export function hujingStrip({ground,roadY,buf,lin},r,at){
  const [[x,z],[X,Z]]=r.p,d=Math.hypot(X-x,Z-z),c=(X-x)/d,s=(Z-z)/d;
  const along=(at-x)/c,b=buf('plain',at,z+s*along),y=roadY(r.c);
  const point=(a,v,h)=>{
    const u=x+c*(along+a)-s*v,w=z+s*(along+a)+c*v;
    return [u,ground(u,w)+y+h,w];
  };
  const step=(r.w-.26)/20;
  for(let i=0;i<20;i++){
    const v=(i-10)*step,tone=lin(i%2?'#edb545':'#323336');
    for(const side of [-1,1]){
      const p=[point(0,v,.03),point(0,v+step,.03),
        point(side*.185,v+step,-.005),point(side*.185,v,-.005)];
      if(side<0)p.reverse();
      b.quad(...p,[side*.186,.982,side*.004],uv,tone);
    }
  }
}
const uv=[[0,0],[0,1],[1,1],[1,0]];
export function hujingShelter(W){
  const {roads,box,solid,ground,buf,lin}=W;
  if(!roads[652]||!hujingPlate(roads[652]))return;
  entrance(W);
  hujingStrip(W,roads[652],-77);
  const x=-79,z=127,y=ground(x,z)+.14;
  const frame='#d5d8ce',iron='#829291';
  // Open right through the middle, on the path from the parked
  // cars to the shop doors. The poster case stands at the north end.
  const roof=buf('metal',x,z),top=lin('#68988f'),base=lin('#588079'),rim=lin(frame);
  // The post ends disappear into the paving and the case or canopy.
  function post(u,v,r,h,c){
    const corner=i=>[u+(i===0||i===3?-r:r),v+(i<2?-r:r)];
    for(let i=0;i<4;i++){
      const [a,b]=corner(i),[d,e]=corner((i+1)%4);
      roof.quad([a,y-.1,b],[a,y+h,b],[d,y+h,e],[d,y-.1,e],
        [(e-b)/(2*r),0,(a-d)/(2*r)],uv,c);
    }
  }
  for(const v of [z-1.53,z+1.53])for(const u of [x-.4,x+.4]){
    post(u,v,.0325,2.55,rim);
    solid(u,v,.07,.07);
  }
  for(const v of [z-2.59,z-1.42])post(x-.72,v,.03,.65,lin(iron));
  box('metal',x-.72,y+.62,z-2,.095,.94,1.31,iron);
  solid(x-.72,z-2,.1,1.31);

  // From the bend the blue sheet spans the upper edge and turns down
  // on the right. A green notice overlaps the left of the pale sheet.
  const paper=buf('white',x,z);
  function sheet(d,u,v,w,h,c){
    const p=(s,t)=>[x-.775-d,y+v+t,z-2+u+s];
    paper.quad(p(0,0),p(w,0),p(w,h),p(0,h),[-1,0,0],uv,lin(c));
  }
  // The pale overhanging cap and dark reveal are clearest in 4_1 from
  // 09004800011705030952398119B. Suggest print without inventing text.
  sheet(0,-.633,.646,1.266,.89,'#253639');
  sheet(.005,-.59,.69,1.18,.805,'#957a61');
  for(const u of [-.65,.615])sheet(.005,u,.634,.035,.91,frame);
  sheet(.011,-.67,1.51,1.34,.057,frame);
  sheet(.011,-.643,.635,1.286,.03,iron);
  sheet(.011,-.55,1.187,1.08,.283,'#51678d');
  sheet(.011,.304,.941,.226,.246,'#52688d');
  for(const u of [-.51,.342]){
    sheet(.016,u,1.401,u<0?.288:.155,.034,'#bdcbd7');
    for(let i=0;i<3;i++)sheet(.016,u,1.253+i*.04,u<0?.243:.134,.01,'#889ebc');
  }
  sheet(.016,-.161,.919,.465,.526,'#bcc6da');
  sheet(.021,-.499,.767,.375,.542,'#c3d3ba');
  sheet(.027,-.421,1.101,.261,.102,'#65876c');
  for(let i=0;i<4;i++)sheet(.027,-.45,.836+i*.053,i?.288:.205,.014,'#476452');
  for(let i=0;i<2;i++)sheet(.021,-.085,1.26+i*.068,.296,.016,'#5f768b');
  for(let i=0;i<5;i++)sheet(.021,-.085,.98+i*.048,i?.345:.224,.011,'#8395ac');

  // The eaves follow the roof edge. Offset the underside so that the
  // two double-sided sheets never compete for the same depth.
  const arc=i=>[x+.97*i/3,y+2.65-.35*(i/3)**2];
  const p=(i,v,h=0)=>{const [u,t]=arc(i);return [u,t+h,z+v]};
  for(const s of [-1,1]){
    // Fold the roof edge down and tie the two uprights at each end.
    const i=s*3,v=s*1.53;
    roof.quad(p(i,-s*1.72),p(i,s*1.72),p(i,s*1.72,-.1),p(i,-s*1.72,-.1),[s,0,0],uv,rim);
    const bar=(u,h)=>[x+u,y+h,z+v];
    roof.quad(bar(-s*.4,1.94),bar(s*.4,1.94),bar(s*.4,2.01),bar(-s*.4,2.01),[0,0,s],uv,rim);
  }
  // Share the arc samples and shade the roll continuously. Only the
  // skins need to remain visible beyond the close-detail range.
  const trim=W.details?.batch('metal',x,z,W.Buf,false)??roof;
  function strip(B,a,b,c,face=0,dir=1){
    let l,r;
    for(let i=-3;i<=3;i++){
      const t=Math.atan(.7*i/(3*.97));
      const n=face?[0,0,face]:[dir*Math.sin(t),dir*Math.cos(t),0];
      const vertex=f=>B.v(...f(i),...n,0,0,...c);
      const u=vertex(a),v=vertex(b);
      if(i>-3)B.tri(l,r,v,l,v,u);
      l=u;r=v;
    }
  }
  strip(roof,i=>p(i,-1.72),i=>p(i,1.72),top);
  strip(roof,i=>p(i,1.72,-.045),i=>p(i,-1.72,-.045),base,0,-1);
  for(const d of [-.56,.56])
    strip(trim,i=>p(i,d-.021,.01),i=>p(i,d+.021,.01),rim);
  for(const s of [-1,1]){
    const v=s*1.72;
    strip(trim,i=>p(i,v,s<0?-.1:0),i=>p(i,v,s<0?0:-.1),rim,s);
  }
}
