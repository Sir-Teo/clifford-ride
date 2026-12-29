// A static display model of the school's bicycle project, based on the
// exterior seen at 00:30–36 and 02:18–19 in the March 2026 feature.
import {pi,pearl,steel} from './school-fittings.js';

const tire='#22232b',rim='#373f4d',silver='#bdc6c9',mint='#378761',dark='#171b26';
export function projectBike(W,X,Z){
  const yaw=2.18,c=Math.cos(yaw),s=Math.sin(yaw);
  const at=(u,v,w)=>W.V(X+u*c+w*s,.796+v,Z-u*s+w*c);
  const rod=(a,b,r,col=dark,m='metal',joined=false)=>W.beam(m,at(...a),at(...b),r,r,col,joined);
  const block=(x,y,z,w,h,d,col,m='metal',rx=0,rz=0)=>
    W.box(m,...at(x,y-h/2,z).toArray(),w,h,d,col,yaw,rx,rz);
  // Build round profiles about the hub axis for the tyres, rims,
  // brake discs, chainring and wheel hubs. Distances are local metres.
  function round(x,y,z,r,t,colour,n=36,sides=7){
    const mesh=W.buf('metal'),start=mesh.nv,col=W.lin(colour);
    for(let i=0;i<n;i++){
      const a=i*2*pi/n,u=Math.cos(a),v=Math.sin(a);
      for(let j=0;j<sides;j++){
        const b=j*2*pi/sides,d=r+t*Math.cos(b),h=Math.sin(b);
        const nx=u*Math.cos(b),ny=v*Math.cos(b);
        const p=at(x+d*u,y+d*v,z+t*h);
        mesh.v(p.x,p.y,p.z,nx*c+h*s,ny,h*c-nx*s,0,0,...col);
        const A=start+i*sides,B=start+(i+1)%n*sides,k=(j+1)%sides;
        mesh.tri(A+j,B+j,B+k,A+j,B+k,A+k);
      }
    }
  }

  block(0,-.019,0,1.296,.037,.416,'#969fa7');
  block(0,.001,0,1.284,.003,.407,'#bec5c9');
  // The 00:31.68 close-up shows two stacked grey cases and a small
  // yellow item between the stands. The marks are decorative.
  for(const y of [.044,.127]){
    block(.045,y,-.083,.154,.08,.128,'#b8c9c6');
    block(.045,y,-.016,.139,.064,.009,'#dcdfda');
    block(.094,y+.008,-.01,.017,.018,.008,dark);
  }
  for(let i=0;i<3;i++)block(-.003+i*.024,.116,-.01,.014,.014,.011,'#bb4238');
  block(.061,.014,.125,.102,.023,.058,'#eaa72a','plain');
  const h=.302,r=.207;
  for(const x of [-.38,.38]){
    for(const k of [-1,1]){
      // Both A-frames terminate in a transverse bar at each end.
      const foot=x+k*.146;
      rod([foot,.015,-.149],[foot,.015,.149],.019);
      for(const j of [-1,1]){
        rod([foot,.015,j*.128],[x,h,j*.065],.016);
        block(foot,.011,j*.134,.041,.021,.041,rim);
      }
    }
    round(x,h,0,r,.021,tire,48,8);
    round(x,h,0,.185,.011,rim);
    for(const j of [-1,1]){
      round(x,h,j*.01,.186,.003,silver,36,4);
      round(x,h,j*.025,.017,.006,rim,12,4);
    }
    for(let i=0;i<24;i++){
      const a=i*pi/12,b=a+(i%2?1:-1);
      rod([x+.016*Math.cos(b),h+.016*Math.sin(b),i%2?.023:-.023],
        [x+.182*Math.cos(a),h+.182*Math.sin(a),0],.0026,steel,'metal',true);
    }
    rod([x,h,-.075],[x,h,.075],.024,silver);
    round(x,h,.035,.049,.005,silver,24,4);
    for(let i=0;i<6;i++){
      const a=i*pi/3;
      rod([x,h,.035],[x+.049*Math.cos(a),h+.049*Math.sin(a),.035],.006,silver);
    }
  }

  // Front fork, stem and flat bar. The head tube has a green accent.
  for(const j of [-1,1]){
    rod([-.38,h,.048*j],[-.325,.529,.049*j],.026,pearl);
    rod([-.325,.529,.049*j],[-.312,.561,0],.029,pearl);
    rod([-.362,.786,j*.119],[-.363,.786,j*.194],.022,tire);
    rod([-.369,.785,j*.101],[-.39,.768,j*.164],.009,rim);
  }
  rod([-.318,.548,0],[-.291,.663,0],.049,mint);
  rod([-.296,.642,0],[-.273,.773,0],.026,rim);
  rod([-.273,.768,0],[-.362,.786,0],.023,dark);
  rod([-.362,.786,-.17],[-.362,.786,.17],.015,dark);
  // Brake housings loop under the grips. A curved silver guard follows
  // the top of the back wheel below the rack.
  for(const j of [-1,1]){
    const p=t=>[-.369+.06*t-.053*Math.sin(pi*t),.778-.191*t-.035*Math.sin(pi*t),.104*j*(1-t)];
    for(let i=0;i<12;i++)rod(p(i/12),p((i+1)/12),.004,dark);
  }
  for(let i=0;i<19;i++){
    const a=.376+.119*(i+.5);
    block(.38+.247*Math.cos(a),h+.247*Math.sin(a),0,.031,.006,.051,silver,'metal',0,a-pi/2);
  }
  // White folding frame with a dark hinge, paired stays and seat post.
  rod([-.298,.596,0],[.047,.471,0],.056,pearl);
  rod([-.071,.513,0],[-.051,.506,0],.059,rim);
  rod([-.253,.596,.029],[-.128,.55,.029],.008,dark);
  rod([-.25,.581,.029],[-.179,.555,.029],.004,mint);
  rod([-.013,.273,0],[.077,.545,0],.044,pearl);
  rod([.069,.527,0],[.11,.666,0],.024,rim);
  block(.08,.55,0,.047,.025,.053,dark);
  for(const j of [-1,1]){
    rod([-.014,.271,.03*j],[.38,h,.05*j],.027,pearl);
    rod([.055,.481,.014*j],[.38,h,.05*j],.017,pearl);
    rod([.38,h,.056*j],[.467,.605,.073*j],.012,dark);
    rod([.38,h,.056*j],[.25,.605,.073*j],.011,dark);
  }
  for(let i=0;i<9;i++){
    const d=[.036,.041,.049,.064,.084,.112,.129,.127,.092][i];
    block(.008+i*.019,.664+.003*Math.abs(i-3),0,.02,.031,d,tire);
  }
  // Crank, chain and two pedals on opposite sides.
  round(-.013,.273,.059,.063,.007,rim,28,5);
  round(.38,h,.06,.032,.008,steel,18,5);
  for(let i=0;i<5;i++)rod([-.013,.273,.059],
    [-.013+.061*Math.cos(i*.4*pi),.273+.061*Math.sin(i*.4*pi),.059],.01,rim);
  for(const j of [-1,1]){
    rod([-.013,.273+j*.067,.061],[.38,h+j*.038,.061],.005,dark);
    rod([-.013,.273,.072*j],[-.013-.061*j,.273-.078*j,.085*j],.016,silver);
    block(-.013-.061*j,.273-.078*j,.113*j,.063,.016,.067,tire);
    block(-.013-.061*j,.273-.078*j,.148*j,.029,.008,.004,'#da9a3d');
  }
  // Outer rack and enclosed exhibit box. Two green readouts are
  // decorative seven-segment strokes with no live values or controls.
  block(.371,.602,0,.362,.019,.171,dark);
  block(.371,.626,0,.346,.023,.194,'#c9a77f','plain');
  block(.371,.7,0,.329,.126,.187,'#e5dfcc','plain');
  for(const j of [-1,1]){
    const z=.098*j;
    const segment=(u,v,w,h)=>{
      const p=(a,b)=>at(u+a*w/2,v+b*h/2,.109*j).toArray();
      W.buf('glow').quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),[s*j,0,c*j],
        [[0,0],[1,0],[1,1],[0,1]],W.lin('#4aed9a'));
    };
    for(const x of [.259,.339]){
      block(x,.701,z,.067,.049,.012,tire);
      block(x,.701,.105*j,.056,.039,.004,'#132738');
      for(let i=0;i<3;i++){
        const u=x+(i-1)*.016*j;
        const one=x>.3&&!i;
        for(const k of [-1,0,1])if(!one&&(i!==2||k))
          segment(u,.701+k*.012,.011,.002);
        for(const k of [-1,1])for(const q of [-1,1])if(one?q===j:i===2||k===q*j)
          segment(u+q*.005,.701+k*.006,.002,.01);
      }
      segment(x+.008*j,.689,.002,.002);
    }
    for(const x of [.416,.471]){
      block(x,.701,z,.032,.042,.017,rim);
      block(x,.705,.11*j,.021,.025,.008,dark);
    }
    for(const y of [.648,.75])for(const x of [.219,.522])block(x,y,z,.009,.009,.006,steel);
  }
}

// A lightbox behind the exhibit recalls the rows of little group photos
// with original illustrated project cards in their place.
export function projectDisplay(W,z){
  W.art('projectCards',448,256,(g,w,h)=>{
    const navy='#344f7b';
    g.fillStyle='#f8fafb';g.fillRect(0,0,w,h);
    g.fillStyle=navy;g.textAlign='center';g.font='bold 21px sans-serif';
    g.fillText('科技创新作品展',224,29);
    g.fillStyle='#78bad2';g.fillRect(20,40,408,3);
    for(let i=0;i<8;i++){
      const x=17+i%4*105,y=56+Math.floor(i/4)*97;
      g.fillStyle=['#dbe6f4','#cee4e0','#c2d8e6'][i%3];
      g.fillRect(x,y,95,59);
      g.fillStyle='#d4dce3';g.fillRect(x+5,y+78,84,3);
      g.fillStyle='#7b8aa1';g.fillRect(x+21,y+67,52,4);
      g.fillStyle=navy;
      for(const k of [-1,1]){
        g.beginPath();g.arc(x+48+k*19,y+43,10,0,pi*2);g.fill();
        g.fillStyle=pearl;g.beginPath();g.arc(x+48+k*19,y+43,4,0,pi*2);g.fill();
        g.fillStyle=navy;
      }
      g.fillRect(x+21,y+31,54,8);
      g.fillStyle=['#579aae','#677fa2','#439984','#d0a33c'][i%4];
      g.fillRect(x+28+i*2,y+14+i%3*4,33-i,18-i%3*4);
      g.fillStyle=navy;g.fillRect(x+24+i*2,y+10+i%3*4,17+i,7);
    }
  },true);
  W.box('metal',-4.137,1.149,z,.243,1.113,1.942,silver);
  W.panel('projectCards',-4.012,1.176,z,1.897,1.061,pi/2);
}
