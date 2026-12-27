// April 2017 opening photographs (Wang Feng / 番禺日报).
// https://www.sohu.com/a/132622339_711690
// The pavement reads towards the bore. The north ramp shows a plain
// portal and a single cantilever at its outer end, facing departing cars.
import {MeshStandardMaterial} from './lib/three.module.min.js';

const steel='#8c9699',pale='#d3d6d2',dark='#374043',ivory='#f5f4ec';
const uv=[[0,1],[1,1],[1,0],[0,0]];
const font='"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif';

// Offset o to the driver's right. Positive d points along the route.
// The plates and all posts are referenced to the local tangent.
function frame(W,q){
  const point=(o,y,d=0)=>[q.x-q.v*o+q.u*d,y,q.z+q.u*o+q.v*d];
  const box=(o,y,d,w,h,t,c,m='metal')=>W.box(m,...point(o,y,d),w,h,t,c,-q.h);
  const cyl=(o,y,d,r,h,c)=>W.cyl('metal',...point(o,y,d),r,h,c,10);
  return {point,box,cyl};
}

// The two road inscriptions use one narrow stencil, cut into the
// asphalt grade. Both arrows in the opening photograph point forwards.
function laneMarks(W,route,compact){
  const {mats,cv,tx,buf,lin}=W;
  if(!mats.hongfuText){
    const k=compact?96:144,[canvas,g]=cv(k,4*k);
    g.fillStyle='#ece9de';g.font='500 '+.84*k+'px '+font;
    g.textBaseline='middle';g.textAlign='center';
    Array.from('用专车客').forEach((glyph,i)=>g.fillText(glyph,k/2,k*(i+.525)));
    mats.hongfuText=new MeshStandardMaterial({map:tx(canvas),alphaTest:.45,
      roughness:.91,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  }
  const q=route.sample(19),normal=[.05*q.u,.999,.05*q.v];
  const p=(s,o)=>{const {x,y,z,u,v}=route.sample(s);return [x-v*o,y+.012,z+u*o]};
  const ink=buf('hongfuText',q.x,q.z),paint=buf('white',q.x,q.z);
  for(const o of [-1.57,1.57]){
    const at=(s,w)=>p(s,o+w);
    ink.quad(at(23.2,-.67),at(23.2,.67),at(13.2,.67),at(13.2,-.67),normal,uv,lin(ivory));
    const color=lin('#e7e4d9');
    paint.quad(at(26.85,-.106),at(26.85,.106),at(24,.106),at(24,-.106),normal,uv,color);
    paint.quad(at(27.84,-.014),at(27.84,.014),at(26.61,.391),at(26.61,-.391),normal,uv,color);
  }
}

function warning(g,w,h){
  g.scale(w/100,h/134);
  const triangle=(inset,color)=>{
    g.beginPath();
    g.moveTo(50,inset);g.lineTo(99-inset,83-inset*.5);
    g.lineTo(1+inset,83-inset*.5);g.closePath();
    g.lineJoin='round';g.strokeStyle=g.fillStyle=color;
    g.lineWidth=2;g.stroke();g.fill();
  };
  triangle(2,'#e39414');triangle(5,'#20201e');triangle(13,'#ffb51d');
  g.fillStyle='#171915';g.font='900 29px '+font;g.fillText('慢',50,57);
  g.fillStyle='#faf8ea';g.fillRect(8,87,84,46);
  g.fillStyle='#1950a0';g.fillRect(10,89,80,42);
  g.fillStyle='#f9fbf4';g.fillRect(13,92,34,36);
  g.beginPath();g.moveTo(14,127);g.lineTo(46,109);g.lineTo(46,127);g.closePath();
  g.fillStyle='#174788';g.fill();
  g.font='bold 15px sans-serif';g.fillText('5%',28,104);
  g.fillStyle='#fffef7';g.font='bold 18px '+font;
  g.fillText('陡坡',68,101);g.fillText('慢行',68,121);
}

function gradeSign(W,route){
  // Turn the panel into the ramp. Even the high edge of the triangle
  // stays over the concrete wall between the two carriageways.
  const q=route.sample(23.8),{point,cyl}=frame(W,q),yaw=-q.h-1.1;
  const [x,,z]=point(3.4,0),cap=W.ground(x,z)+1;
  cyl(3.463,cap-.26,.032,.044,1.44,steel);
  cyl(3.463,cap-.02,.032,.089,.124,dark);
  const pos=d=>[x+d*Math.sin(yaw),z+d*Math.cos(yaw)];
  const [X,Z]=pos(-.058);
  W.box('metal',X,cap+.478,Z,.54,.303,.044,steel,yaw);
  const side=(o,y)=>[x+o*Math.cos(yaw)-.018*Math.sin(yaw),cap+y,z-o*Math.sin(yaw)-.018*Math.cos(yaw)];
  W.buf('metal',x,z).quad(side(-.326,.81),side(.326,.81),side(.005,1.351),side(-.005,1.351),
    [-Math.sin(yaw),0,-Math.cos(yaw)],uv,W.lin(steel));
  W.sign('',x,cap+.906,z,yaw,.68,.9112,
    {draw:warning,glow:.46,pixelsPerMetre:219,gateNotice:true});
}

// January 2021 and December 2022 street panoramas show diagonal black
// and yellow strips along the top of the southern approach wall.
function cautionRail(W,route){
  const q=route.sample(0),B=W.buf('white',q.x,q.z),normal=[q.v,0,-q.u];
  const at=(s,h)=>{
    const {x,z,u,v}=route.sample(s),y=W.ground(x-v*3.2,z+u*3.2);
    return [x-v*3.4,y+1+h,z+u*3.4];
  };
  const yellow=W.lin('#efb735'),black=W.lin('#292d2e');
  for(let j=0;j<108;j++){
    const a=.075+j*.175,b=a+.175;
    B.quad(at(a,.335),at(b,.335),at(b+.192,.147),at(a+.192,.147),normal,uv,j%2?black:yellow);
  }
}

// Five square suspension frames, each holding a small round projector.
// Model the dark lens and a pinpoint glint without strobing the rider.
function portal(W,route,compact){
  const q=route.sample(route.entry),{point,box}=frame(W,q);
  const base=q.y+4.85,available=W.ground(q.x,q.z)+1-base;
  const middle=base+available*.54;
  const ink={fg:'#432925',weight:800,day:.055,glow:.28,pixelsPerMetre:compact?96:146};
  W.sign('鸿  福  隧  道',...point(0,middle+.353,-.025),-q.h,4.27,.875,{...ink,fill:.85});
  W.sign('Grand Tunnel',...point(0,middle-.359,-.025),-q.h,3.57,.635,{...ink,fill:.86});
  const B=W.buf('metal',q.x,q.z);
  const normal=[-q.u,0,-q.v];
  for(const i of [-2,-1,0,1,2]){
    const o=i*1.285,y=base+.037+.015*(4-i*i);
    for(const x of [-.158,.158])box(o+x,y,-.083,.042,.391,.107,pale);
    for(const h of [0,.352])box(o,y+h,-.082,.293,.039,.107,ivory);
    box(o,y+.391,-.067,.136,.052,.21,steel);
    box(o,y+.046,-.104,.109,.08,.119,steel);
    const at=(j,r,d)=>point(o+r*Math.cos(j*Math.PI/6),y+.188+r*Math.sin(j*Math.PI/6),d);
    for(let j=0;j<12;j++){
      const t=(r,d,R,D,c,n=normal)=>B.quad(at(j,r,d),at(j+1,r,d),
        at(j+1,R,D),at(j,R,D),n,uv,W.lin(c));
      const a=(j+.5)*Math.PI/6;
      t(.092,-.035,.092,-.215,pale,[-q.v*Math.cos(a),Math.sin(a),q.u*Math.cos(a)]);
      t(.092,-.215,.076,-.228,ivory);
      t(.076,-.228,0,-.252,j>1&&j<5?'#343f4c':'#202532');
    }
    box(o+.034,y+.193,-.251,.026,.023,.021,ivory,'white');
  }
}

// Mesh panels follow the western wall. Use fine wires in the same
// batches as the green posts so each bay meets both changes of grade.
function northFence(W,route,compact){
  const a=route.exit+4,b=route.length-15,n=Math.round((b-a)/2.6);
  const green='#27563e',wire=W.lin('#44644e');
  let last;
  for(let i=0;i<=n;i++){
    const q=route.sample(a+(b-a)*i/n),{point,box}=frame(W,q);
    const [x,,z]=point(-3.39,0),cap=W.ground(x,z)+1;
    box(-3.39,cap-.17,0,.094,1.89,.089,green);
    box(-3.39,cap-.044,0,.164,.115,.174,steel);
    if(last){
      const B=W.buf('metal',x,z),normal=[-q.v,0,q.u];
      const p=(t,h)=>[last.x+t*(x-last.x),last.cap+t*(cap-last.cap)+h,last.z+t*(z-last.z)];
      const strip=(t,T,h,H)=>B.quad(p(t,h),p(T,h),p(T,H),p(t,H),normal,uv,wire);
      for(const y of [.05,1.67])strip(0,1,y,y+.039);
      const rows=compact?6:9,cols=compact?12:18;
      for(let j=1;j<rows;j++)strip(0,1,1.6*j/rows+.07,1.6*j/rows+.083);
      for(let j=1;j<cols;j++)strip(j/cols-.0026,j/cols+.0026,.073,1.69);
    }
    last={x,z,cap};
  }
}

// A single galvanised mast with two cameras and a pair of square
// lights, just beyond the final green wire panel.
function northArm(W,route){
  const q=route.sample(route.length-8),{point,box,cyl}=frame(W,q);
  const [x,,z]=point(-3.4,0),cap=W.ground(x,z)+1;
  const high=Math.max(q.y+5.2,cap+1.74);
  cyl(-3.4,cap-.41,0,.11,high-cap+.71,steel);
  cyl(-3.4,cap-.047,0,.168,.156,dark);
  cyl(-3.4,high+.28,0,.019,.45,steel);
  box(-3.387,cap+.23,-.154,.237,.529,.213,pale);
  box(-3.387,cap+.585,-.27,.138,.04,.023,dark);
  for(const y of [-.13,.031,.19])cyl(-3.4,high+y,0,.154,.042,dark);
  box(-3.212,high-.098,0,.27,.225,.202,steel);
  box(.01,high,0,6.38,.13,.137,steel);
  box(.01,high+.127,0,6.38,.019,.103,pale);
  for(const i of [-2.39,-1.19,.714,2.09]){
    cyl(i,high+.126,0,.036,.13,steel);
    const camera=i===-2.39||i===.714;
    box(i,high+.223,0,.159,.149,camera?.363:.116,dark);
    box(i,high+.36,0,.178,.031,camera?.386:.124,pale);
    box(i,high+.24,camera?-.184:-.062,.124,.119,.022,camera?'#192127':ivory,'white');
  }
}

export function hongfuGantry(W,route,compact=false){
  if(!route)return;
  laneMarks(W,route,compact);
  gradeSign(W,route);
  cautionRail(W,route);
  portal(W,route,compact);
  northFence(W,route,compact);
  northArm(W,route);
}
