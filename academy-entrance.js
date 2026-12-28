// Main Clifford School entrance on 学院路. Cameras and placement notes
// in docs/academy-entrance.md. Local x looks into the school, +z is south.
import {at as roadAt,roadCell} from './road-surface.js';
import {walkAxis} from './academy-drive-grade.js';

const x=251.5,z=-154.45,white='#f0efea',edge='#cccac3',trim='#e6e3d9',dark='#343435';
const uv=[[0,0],[1,0],[1,1],[0,1]],up=[0,1,0];
const both=[-1,1];

// The outer ring and central monogram can be seen in the close street view.
// The tiny text on the rim is indistinct. Use a plain gold arc there.
function roundel(g,w,h){
  g.scale(w/120,h/120);
  for(const [r,c] of [[54,'#b0924c'],[50,'#343e78'],[37,'#dbbe78'],[32,'#304f85']]){
    g.fillStyle=c;g.beginPath();g.arc(60,56,r,0,2*Math.PI);g.fill();
  }
  g.fillStyle='#ede2b3';g.font='bold 37px Georgia,serif';g.fillText('CS',60,56,61);
  g.beginPath();g.moveTo(5,94);g.quadraticCurveTo(60,77,115,94);g.lineTo(115,108);
  g.quadraticCurveTo(60,93,5,108);g.fillStyle='#d8af54';g.fill();
}

function portico({box,cyl,solid,ground,sign}){
  const h=ground(x,z)+.39;
  // Pairs of round columns at the two returns and on each side of the
  // pedestrian entrance. Keep their capitals on a common horizontal line.
  for(const dir of both)for(const u of [10.7,16.85,18.73])for(const d of [-1.13,1.13]){
    const X=x+d,Z=z+dir*u,Y=ground(X,Z);
    box('white',X,Y-.18,Z,.737,.73,.737,trim);
    box('white',X,Y+.55,Z,.812,.124,.812,edge);
    cyl('white',X,Y+.674,Z,.306,h+3.624-Y,white,12);
    box('white',X,h+4.286,Z,.794,.181,.794,trim);
    solid(X,Z,.816,.816);
  }
  for(const [w,H,y,d,c] of [[3.3,.63,4.46,39.1,edge],[3.89,.186,5.08,40.66,white],
    [3.38,1.142,5.261,39.6,white],[3.671,.16,5.305,40.06,trim]])
    box('white',x,h+y,z,w,H,d,c);
  const ridge=(u,v,y,Y,w,H,c)=>{
    const a=-Math.atan2(Y-y,v-u),L=Math.hypot(Y-y,v-u);
    box('white',x,h+(y+Y-H)/2,z+(u+v)/2,w,H,L+.036,c,0,a);
  };
  for(const dir of both){
    box('white',x,h+6.36,z+dir*15.24,3.23,1.01,9.12,trim);
    box('white',x,h+7.34,z+dir*18.15,3.58,.217,3.964,edge);
    box('white',x,h+7.544,z+dir*18.34,3.966,.194,4.446,white);
    // Open triangle above the names, with three projecting courses.
    for(const [H,w,a,c] of [[.76,3.21,0,white],[.183,3.59,.426,edge],[.184,3.94,.587,white]]){
      ridge(Math.min(0,dir*16.21),Math.max(0,dir*16.21),
        (dir<0?7.074:11.442)+a,(dir<0?11.442:7.074)+a,w,H,c);
    }
    box('white',x,h+7.3,z+dir*11.97,3.17,.57,2.62,white);
    for(const u of [3.4,10,16.92])
      cyl('metal',x-1.59,h+5.021,z+u*dir,.131,.071,'#87857a',8);
    const yaw=dir*Math.PI/2,X=x+dir*1.716;
    const opts={fg:'#23282a',serif:true,weight:600,glow:.29,fill:.79,pixelsPerMetre:68};
    sign('祈福英语实验学校',X,h+5.943,z+dir*6.05,yaw,9.64,1.063,opts);
    sign('CLIFFORD SCHOOL',X,h+5.943,z-dir*6.05,yaw,9.68,1.035,opts);
    sign('',X,h+6.18,z,yaw,2.015,2.015,{draw:roundel,pixelsPerMetre:78,glow:.19});
  }
}

function lodge({box,ground,solid,cyl},X,Z,width,depth){
  const y=ground(X,Z);
  box('white',X,y-.488,Z,width,1.444,depth,trim);
  box('glass',X,y+.95,Z,width-.081,1.428,depth-.08,[.66,.83,.91]);
  box('white',X,y+.854,Z,width+.184,.142,depth+.214,white);
  box('white',X,y+2.351,Z,width,.9,depth,white);
  box('white',X,y+3.231,Z,width+1.37,.228,depth+1.41,trim);
  box('white',X,y+3.445,Z,width+1.62,.157,depth+1.62,white);
  for(const dir of both){
    for(let i=-2;i<=2;i++){
      box('metal',X+dir*(width/2-.011),y+.99,Z+i*.91,.069,1.37,.049,'#657072');
      box('metal',X+i*.8,y+.99,Z+dir*(depth/2-.013),.049,1.37,.069,'#657072');
    }
    cyl('white',X-width/2-.098,y-.38,Z+dir*(depth/2-.228),.22,3.63,white,10);
    box('white',X+width/2-.204,y-.203,Z+dir*(depth/2-.114),.43,3.44,.33,white);
  }
  solid(X,Z,width+.32,depth);
}

// Keep the leaves retracted beside both driveways. The middle opening
// continues across the drop-off lawn to the administration entrance.
function ironwork({ground,box,solid}){
  function rail(X,a,b){
    const n=Math.ceil((b-a)/.241),g=ground(X,(a+b)/2);
    for(let j=0;j<=n;j++){
      const Z=a+j*(b-a)/n,t=j===0||j===n?.086:.032;
      box('metal',X,g+.084,Z,t,1.924,t,dark);
    }
    for(const h of [.139,1.689,1.941])box('metal',X,g+h,(a+b)/2,.069,.067,b-a,dark);
    solid(X,(a+b)/2,.08,b-a);
  }
  for(const dir of both){
    const span=(X,a,b)=>rail(X,Math.min(z+dir*a,z+dir*b),Math.max(z+dir*a,z+dir*b));
    span(x,2.013,10.3);span(x,10.33,19.86);
    const Z=z+dir*20.12,Y=ground(x,Z);
    box('white',x,Y-.288,Z,.6,2.646,.587,white);
    box('white',x,Y+2.35,Z,.75,.134,.764,edge);
    solid(x,Z,.619,.59);
    // Folded leaf, hinge, and stop wheel on the approach side.
    span(x-.302,18.24,19.89);
    box('metal',x-.33,Y+.092,Z-dir*1.89,.089,.178,.181,dark);
  }
}

function beds({ground,box,solid,cyl,ball}){
  for(const dir of both){
    // Clipped green and burgundy rows, low enough to see between the crowns.
    for(let i=0;i<12;i++){
      const Z=z+dir*(3.08+i*1.425),X=247.85+.38*Math.max(0,i-10);
      box('hedge',X,ground(X,Z)-.088,Z,.886,.946,1.448,'#8fa340');
      box('hedge',X+.855,ground(X+.855,Z)-.12,Z,.947,1.267,1.46,'#7e3740');
    }
    solid(248.28,z+dir*10.97,1.855,17.24);
    for(const d of [5.3,15.64]){
      const X=249.735,Z=z+dir*d,Y=ground(X,Z);
      cyl('plain',X,Y-.085,Z,.116,1.387,'#584c38',8);
      ball('hedge',X,Y+1.643,Z,1.012,'#4f702d');
      solid(X,Z,.37,.37);
    }
  }
}

// Small number marker and bin beside the northern gate. On the other
// arm, move the striped cones to the margins of the marked box.
function furniture({ground,box,cyl,solid,sign,buf,lin},booths){
  const X=249.6,Z=booths.north+2.38,Y=ground(X,Z);
  cyl('metal',X,Y-.19,Z,.031,1.67,'#82908e',7);
  box('metal',X,Y+1.058,Z,.071,.449,.786,'#aec1bd');
  sign('2号门',X-.039,Y+1.292,Z,-Math.PI/2,.734,.404,{bg:'#17615d',fg:'#ecefe9',gateNotice:true,glow:.07,fill:.62});
  solid(X,Z,.086,.09);
  box('plain',X-.653,Y-.06,Z-.65,.532,.884,.503,'#383e42');
  box('plain',X-.653,Y+.821,Z-.65,.613,.084,.557,'#242d31');
  solid(X-.653,Z-.65,.55,.53);
  const B=buf('kerb',246,-129),red=lin('#a23432'),silver=lin('#e2ddcb'),rubber=lin('#212528');
  for(const dir of both){
    const X=246.62,Z=-128.68+dir*3.138,Y=ground(X,Z);
    box('plain',X,Y-.026,Z,.35,.115,.35,'#25282a');
    solid(X,Z,.336,.336);
    for(let j=0;j<8;j++){
      const p=(k,i)=>{
        const a=i*Math.PI/4;
        const h=.088+.089*k+(k&&k<7?.046*Math.sin(a):0),r=.18-.211*h;
        return [X+r*Math.cos(a),Y+h,Z+r*Math.sin(a)];
      };
      const a=(j+.5)*Math.PI/4;
      for(let k=0;k<7;k++)
        B.quad(p(k,j),p(k+1,j),p(k+1,j+1),p(k,j+1),[.978*Math.cos(a),.207,.978*Math.sin(a)],uv,
          k===0||k===6?rubber:k%2?red:silver);
    }
  }
}

function pavement(W){
  const {buf,lin,ground,compact=false}=W;
  const paving=buf('pave',x,z),tint=lin('#c6c6bc');
  for(let i=0;i<=16;i++)for(let j=0;j<=4;j++){
    const X=246.8+i*.46,Z=walkAxis(X)+(j-2)*.87;
    const k=paving.v(X,ground(X,Z)+.122,Z,0,1,0,X*.45,Z*.45,...tint);
    if(i&&j)paving.tri(k-6,k-1,k,k-6,k,k-5);
  }
  // Yellow box outside the south vehicle gate. The longitudinal limits
  // fall inside the first straight on road 409, away from the 192 junction.
  const paint=buf('kerb',247,-129),yellow=lin('#dab35c'),r=W.roads[409];
  const P=(d,v)=>{
    const mid=Math.floor(d/3)*3+1.5;
    const at=(u,v)=>{
      const [X,Z,a,b]=roadAt(r,mid+u);
      return [X-b*v,Z+a*v];
    };
    return roadCell(at,r.w,(X,Z)=>ground(X,Z)+.13,compact)(d-mid,v,.015);
  };
  const line=(a,b,c,d)=>{
    const h=Math.hypot(a-c,b-d),U=.048*(d-b)/h,V=.048*(a-c)/h;
    const n=Math.ceil(h/.64);
    for(let j=0;j<n;j++){
      const q=(i,s)=>P(a+(c-a)*i/n+s*U,b+(d-b)*i/n+s*V);
      paint.quad(q(j,-1),q(j,1),q(j+1,1),q(j+1,-1),up,uv,yellow);
    }
  };
  for(const sign of both){
    line(9+2.2*sign,-2.2,9+2.2*sign,2.2);
    line(6.8,2.2*sign,11.2,2.2*sign);
    for(let i=-3;i<=3;i++){
      const k=i*1.1;
      line(6.8+Math.max(k,0),sign*(-2.2+Math.max(-k,0)),
        11.2+Math.min(k,0),sign*(2.2-Math.max(k,0)));
    }
  }
}

export function academyEntrance(W,booths){
  if(!W.D?.academy||W.roads[409]?.w!==5.5)return;
  portico(W);
  for(const Z of [booths.north,booths.south])lodge(W,booths.x,Z,booths.width,booths.depth);
  ironwork(W);
  beds(W);
  furniture(W,booths);
  pavement(W);
}
