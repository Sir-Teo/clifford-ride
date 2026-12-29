// Main Clifford School entrance on 学院路. Cameras and placement notes
// in docs/academy-entrance.md. Local x looks into the school, +z is south.
import {at as roadAt,roadCell} from './road-surface.js';
import {walkAxis} from './academy-drive-grade.js';
import {schoolBorder,topiary} from './xueyuan-planting.js';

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
    box('plain',X,Y-.096,Z,.754,.247,.754,'#b3ab9c');
    box('white',X,Y+.55,Z,.812,.124,.812,edge);
    cyl('white',X,Y+.674,Z,.306,h+3.624-Y,white,12);
    cyl('white',X,Y+.672,Z,.364,.116,trim,12,.317);
    cyl('white',X,h+4.18,Z,.316,.122,trim,12,.376);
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
  box('plain',X,y-.313,Z,width+.026,.529,depth+.023,'#ada99f');
  box('glass',X,y+.95,Z,width-.081,1.428,depth-.08,[.66,.83,.91]);
  box('metal',X,y+.971,Z,width+.05,.063,depth+.04,'#637171');
  box('metal',X,y+1.98,Z,width+.036,.054,depth+.033,'#627674');
  box('metal',X,y+2.306,Z,width+.056,.053,depth+.049,'#4d5a59');
  box('white',X,y+.854,Z,width+.184,.142,depth+.214,white);
  box('white',X,y+2.351,Z,width,.9,depth,white);
  box('white',X,y+3.231,Z,width+1.37,.228,depth+1.41,trim);
  box('white',X,y+3.445,Z,width+1.62,.157,depth+1.62,white);
  box('metal',X,y+3.414,Z,width+1.427,.034,depth+1.453,'#867e70');
  for(const dir of both){
    for(let i=-2;i<=2;i++){
      box('metal',X+dir*(width/2-.011),y+.99,Z+i*.91,.069,1.37,.049,'#657072');
      box('metal',X+i*.8,y+.99,Z+dir*(depth/2-.013),.049,1.37,.069,'#657072');
    }
    cyl('white',X-width/2-.098,y-.38,Z+dir*(depth/2-.228),.22,3.63,white,10);
    box('white',X+width/2-.204,y-.203,Z+dir*(depth/2-.114),.43,3.44,.33,white);
    // The inner reveals of the ribbon windows are visible from both
    // ends of the drive. Keep the small projecting sills on the booth.
    for(const s of both){
      box('metal',X+s*(width/2-.27),y+1.014,Z+dir*depth/2,.054,1.313,.057,'#5e6b6a');
      box('metal',X+dir*width/2,y+1.014,Z+s*(depth/2-.29),.057,1.313,.059,'#5e6b6a');
    }
  }
  solid(X,Z,width+.32,depth);
}

// Keep the leaves retracted beside both driveways. The middle opening
// continues across the drop-off lawn to the administration entrance.
function ironwork({ground,box,solid,buf,lin}){
  // Eight pale ovals stand out against the black iron in the 2026
  // newspaper photograph. The subjects are too small to read. Use a
  // simple open book, built into the same metal batch as the pickets.
  const plate=buf('metal',x,z);
  const colors=['#7b776a','#e6e5d5','#fcf9ec','#39606d','#759e93'].map(c=>lin(c));
  function oval(Z){
    const Y=ground(x,Z)+1.083;
    for(const s of both){
      const p=(u,v,d)=>[x+s*d,Y+v,Z-s*u];
      const q=(a,b,c,d,i)=>plate.quad(a,b,c,d,[s,0,0],uv,colors[i]);
      const pt=(i,r)=>p(.603*r*Math.cos(i*Math.PI/8),.395*r*Math.sin(i*Math.PI/8),.059);
      for(let i=0;i<16;i++){
        q(pt(i,.925),pt(i,1),pt(i+1,1),pt(i+1,.925),0);
        if(!(i%2))q(p(0,0,.059),pt(i,.925),pt(i+1,.925),pt(i+2,.925),1);
      }
      q(p(-.179,-.229,.068),p(.179,-.229,.068),p(.179,.232,.068),p(-.179,.232,.068),3);
      for(const sign of both){
        const a=.018*sign,b=.137*sign;
        q(p(a,-.145,.076),p(b,-.08,.076),p(b,.091,.076),p(a,.044,.076),2);
        q(p(a,.111,.076),p(b,.146,.076),p(b,.184,.076),p(a,.149,.076),4);
      }
    }
  }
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
    for(const d of [4.08,8.23,13.51,17.76])oval(z+dir*d);
    for(const h of [.24,1.74]){
      box('metal',x+.054,ground(x,z+dir*2.15)+h,z+dir*2.16,.067,.113,.374,'#55524c');
      box('metal',x+.054,ground(x,z+dir*10.3)+h,z+dir*10.293,.079,.131,.38,'#615c54');
    }
    const Z=z+dir*20.12,Y=ground(x,Z);
    box('white',x,Y-.288,Z,.6,2.646,.587,white);
    box('white',x,Y+2.35,Z,.75,.134,.764,edge);
    solid(x,Z,.619,.59);
    // Folded leaf, hinge, and stop wheel on the approach side.
    span(x-.302,18.24,19.89);
    box('metal',x-.33,Y+.092,Z-dir*1.89,.089,.178,.181,dark);
  }
}

function beds(W){
  const {ground,box,solid,cyl}=W;
  for(const dir of both){
    // Clipped green and burgundy rows, low enough to see between the crowns.
    if(!schoolBorder(W,z,dir))for(let i=0;i<12;i++){
      const Z=z+dir*(3.08+i*1.425),X=247.85+.38*Math.max(0,i-10);
      box('hedge',X,ground(X,Z)-.088,Z,.886,.946,1.448,'#8fa340');
      box('hedge',X+.855,ground(X+.855,Z)-.12,Z,.947,1.267,1.46,'#7e3740');
    }
    solid(248.28,z+dir*10.97,1.855,17.24);
    for(const d of [5.3,15.64]){
      const X=249.735,Z=z+dir*d,Y=ground(X,Z);
      cyl('plain',X,Y-.085,Z,.116,1.387,'#584c38',8);
      topiary(W,X,Y+1.528,Z,.858);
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
  // Pick up the courtyard's warm border and the cooler pavement colour
  // at the public end. Close the exposed sides of the path through the lawn.
  const paving=buf('pave',x,z),grey=lin('#c7d1df'),sand=lin('#e4e6df'),rim=lin('#baa482');
  const courses=[-1.74,-1.625,-1.417,-.945,-.472,0,.472,.945,1.417,1.625,1.74];
  for(let i=0;i<16;i++){
    const a=246.8+i*.46,b=a+.46;
    const P=(x,d,h=.122)=>{
      const v=walkAxis(x)+d;
      return [x,ground(x,v)+h,v];
    };
    for(let j=0;j<courses.length-1;j++){
      const d=courses[j],D=courses[j+1];
      const C=j===0||j===9||i===8?rim:j===1||j===8?sand:grey;
      const c=C.map(t=>t*(.926+.042*Math.cos(18.7*j+7*i)));
      paving.quad(P(a,d),P(b,d),P(b,D),P(a,D),up,
        [[a*.45,d*.45],[b*.45,d*.45],[b*.45,D*.45],[a*.45,D*.45]],c);
    }
    for(const dir of both){
      const d=dir*1.74;
      paving.quad(P(a,d,-.037),P(b,d,-.037),P(b,d),P(a,d),[0,0,dir],uv,rim);
    }
  }
  // The northern box is much fainter. Both sit on the straight ends of
  // road 409, between the gate track and the main road.
  const r=W.roads[409];
  boxGrid(9,2.2,'#dab35c');
  boxGrid(r.len-9.62,2.14,'#cda963');
  function boxGrid(midpoint,radius,tint){
    const paint=buf('kerb',247,-129),yellow=lin(tint);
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
    const start=midpoint-radius,end=midpoint+radius;
    for(const sign of both){
      line(midpoint+radius*sign,-radius,midpoint+radius*sign,radius);
      line(start,radius*sign,end,radius*sign);
      for(let i=-3;i<=3;i++){
        const k=i*radius/2;
        line(start+Math.max(k,0),sign*(-radius+Math.max(-k,0)),
          end+Math.min(k,0),sign*(radius-Math.max(k,0)));
      }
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
