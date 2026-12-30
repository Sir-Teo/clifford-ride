// Entrance between the two shallow basins on 454 / 456. Both pairs of
// leaves stand open parallel to traffic, as in the May 2017 panoramas.
import {MeshStandardMaterial,DoubleSide} from './lib/three.module.min.js';

const ivory='#e9e8dd',stone='#ab8374',ink='#292a26',gold='#d1ac62';

// One shared cutout for the undulating bars, half sun and ribbon. Keep
// the ties broad enough to survive the quarter-sized phone canvas.
function ironwork({mats,cv,tx}){
  const [c,g]=cv(448,352);
  const wave=(x,y)=>y+11*Math.sin(x*.029);
  const stroke=(colour,width)=>{g.strokeStyle=colour;g.lineWidth=width;g.stroke()};
  const trace=y=>{
    g.beginPath();
    for(let x=0;x<=448;x+=4)g.lineTo(x,wave(x,y));
  };
  for(let x=18;x<448;x+=24){
    for(const start of [0,160]){
      g.beginPath();
      for(let y=start;y<=start+160;y+=4)
        g.lineTo(x+10*Math.sin(.035*y+x*.023),wave(x,18+y));
      stroke(start||x<224?ink:gold,4);
    }
  }
  for(const y of [15,332,173]){
    trace(y);
    stroke(gold,y===173?46:8);
    stroke(ink,y===173?39:3);
  }
  for(let j=-6;j<=6;j++){
    const a=j*.23;
    g.beginPath();g.moveTo(448,177);g.lineTo(448-84*Math.cos(a),177+84*Math.sin(a));stroke(gold,4);
  }
  for(const r of [86,50]){
    g.beginPath();g.arc(448,177,r,0,Math.PI*2);stroke(gold,5);
    if(r===50){g.fillStyle=gold;g.fill()}
  }
  // Dark crescent pull on the brass plate at the free edge.
  g.beginPath();g.arc(448,177,29,2.17,4.11);stroke(ink,4);
  mats.haiqingScroll=new MeshStandardMaterial({map:tx(c),alphaTest:.36,side:DoubleSide,roughness:.49});
}

export function haiqingCheckpoint(kit){
  const {ground,box,face,walls}=kit;
  const X=-707.77,Z=109.6,H=ground(X,Z)+.13;
  const block=(x,y,z,w,h,d,c,m='plain')=>box(m,X+x,H+y,Z+z,w,h,d,c);
  ironwork(kit);
  threshold(kit);
  gateShade(kit);
  block(0,-.4,0,2.34,.44,2.92,'#988371');
  block(0,.04,0,2.14,2.78,2.72,ivory);
  block(0,2.68,0,2.32,.13,2.9,'#d7d6cc');
  // Flared tile eaves over the window and return.
  const ring=(u,v,y)=>[[-u,-v],[u,-v],[u,v],[-u,v]].map(([x,z])=>[X+x,H+y,Z+z]);
  const low=ring(1.13,1.42,2.81),high=ring(1.56,1.85,3.19);
  for(const [i,[x,,z]] of low.entries()){
    const j=(i+1)%4;
    const [u,,v]=low[j],d=Math.hypot(u-x,v-z);
    face('plain',low[i],low[j],high[j],high[i],[(v-z)/d*.66,-.75,(x-u)/d*.66],ivory);
    walls.push([x,z,u,v]);
  }
  block(0,3.19,0,3.19,.13,3.77,ivory);
  for(const side of [-1,1]){
    // Windows on the drives. The glass door faces the fountain.
    const pane=(y,w,h,d,c)=>block(side*1.083,y,0,d,h,w,c,'white');
    const glass=(y,w,h,x,c,shift=0)=>{
      const pt=(z,v)=>[X+x*side,H+v,Z+z+shift];
      face('white',pt(-w/2,y),pt(w/2,y),pt(w/2,y+h),pt(-w/2,y+h),[side,0,0],c);
    };
    // The dark lower sliders overlap under the fixed transom. Keep the
    // backing flat against the booth and reuse its hidden faces for trim.
    glass(.77,1.72,1.62,1.113,'#b3b4a9');
    glass(.85,1.59,1.46,1.12,'#233b3a');
    glass(.85,.77,.95,1.124,'#304746',-.4);
    glass(.85,.019,.95,1.133,'#768078',-.036);
    glass(1.09,.048,.119,1.138,ink,-.676);
    glass(.828,1.62,.024,1.14,'#848881');
    pane(.75,1.94,.105,.26,ivory);
    pane(2.35,1.94,.12,.28,ivory);
    glass(1.8,1.69,.062,1.136,ivory);
    glass(.83,.051,1,1.135,ivory);
    block(side*.29,.06,1.39,.54,2.15,.067,'#485953','metal');
    const door=(y,w,h,z,c)=>{
      const pt=(x,v)=>[X+side*.29+x,H+v,Z+z];
      face('white',pt(-w/2,y),pt(w/2,y),pt(w/2,y+h),pt(-w/2,y+h),[0,0,1],c);
    };
    door(.44,.48,1.68,1.443,'#243732');
    door(1.03,.54,.08,1.468,ivory);
    // A raised boom and yellow winch on each approach.
    const p=X+side*2.51,b=ground(p,108);
    box('metal',p,b-.08,108,.38,1.04,.42,'#d09636');
    box('white',p,b+.92,108,.087,3.45,.082,ivory);
    // A flat red stripe on the white boom, visible from both lanes.
    for(const dir of [-1,1])for(let j=0;j<5;j++){
      const pt=(u,v)=>[p+u,b+1.23+j*.68+v,108+.044*dir];
      face('white',pt(-.032,0),pt(.032,0),pt(.032,.21),pt(-.032,.21),[0,0,dir],'#982c29');
    }
    walls.push([p-.18,108,p+.18,108]);
    for(const offset of [1.51,8.44]){
      const x=X+side*offset,z=110.1,y=ground(x,z);
      box('plain',x,y-.13,z,.43,2.91,.48,stone);
      box('plain',x,y+2.63,z,.59,.17,.64,'#ceb394');
      box('metal',x,y+2.8,z,.19,.21,.18,ink);
      for(const dir of [-1,1]){
        const pt=(u,v)=>[x+u,y+2.84+v,z+.096*dir];
        face('white',pt(-.07,0),pt(.07,0),pt(.07,.13),pt(-.07,.13),[0,0,dir],'#e9cd91');
      }
      if(offset===1.51){
        box('metal',x,y+2.101,z-.301,.039,.029,.151,ink);
        lantern(face,x,y,z);
        const hinge=(u,v)=>[x+side*.218,y+v,z+u];
        face('metal',hinge(.11,2.27),hinge(.19,2.27),hinge(.19,2.49),hinge(.11,2.49),[side,0,0],ink);
      }
      for(const v of [z+.18,z+3.61])box('metal',x,y+.12,v,.046,2.51,.045,gold);
      const pt=(v,h)=>[x,y+h,z+v];
      face('haiqingScroll',pt(.18,.1),pt(3.61,.1),pt(3.61,2.72),pt(.18,2.72),
        [1,0,0],'#ffffff',[[0,0],[1,0],[1,1],[0,1]]);
      walls.push([x,z-.22,x,z+3.61]);
    }
  }
}

// White-banded markers along the inside approach and thin curved tracks
// in the concrete where the outer rollers travel when the gates swing.
function threshold({face,box,ground,walls}){
  for(const z of [104,105.39,106.77]){
    const x=-710.21,y=ground(x,z)+.142;
    box('plain',x,y-.06,z,.408,.132,.408,ink);
    box('plain',x,y+.631,z,.089,.021,.089,'#232939');
    walls.push([x-.142,z,x+.142,z]);
    for(let i=0;i<4;i++){
      const a=Math.PI*.5*i,c=Math.cos(a),s=Math.sin(a);
      const pt=(j,k)=>{
        const r=.148-.021*j;
        return [x+r*(c+k*s),y+.07+.113*j,z+r*(s-k*c)];
      };
      for(let j=0;j<5;j++)
        face('plain',pt(j,-1),pt(j,1),pt(j+1,1),pt(j+1,-1),[c,.18,s],j%2?ivory:'#232939');
    }
  }
  const up=[0,1,0];
  // The low chartreuse border follows the slope beneath the red foliage.
  const bed=z=>{
    const y=ground(-707.84,z);
    return [[-708.56,y+.12,z],[-708.56,y+.49,z],[-707.12,y+.49,z],[-707.12,y+.12,z]];
  };
  for(let i=0;i<4;i++){
    const a=bed(97.7+i*2.48),b=bed(97.7+(i+1)*2.48);
    for(const [j,n] of [[0,[-1,0,0]],[1,up],[2,[1,0,0]]])
      face('hedge',a[j],b[j],b[j+1],a[j+1],n,'#ffffb7',[[0,0],[1.8,0],[1.8,.57],[0,.57]]);
    if(i===0)face('hedge',...a,[0,0,-1],'#ffffb7');
    if(i===3)face('hedge',...b.reverse(),[0,0,1],'#ffffb7');
  }
  for(const side of [-1,1]){
    // The two slabs fall in opposite directions on either side of the booth.
    const x=-707.77+side*4.975;
    const point=(u,z)=>[u,ground(u,z)+.186,z];
    for(const sign of [-1,1]){
      const arc=(i,d)=>point(x+sign*(3.465-d*Math.sin(i*Math.PI/20)),110.1+d*Math.cos(i*Math.PI/20));
      for(let i=0;i<10;i++){
        const p=[arc(i,3.24),arc(i,3.307),arc(i+1,3.307),arc(i+1,3.24)];
        if(sign>0)p.reverse();
        face('plain',...p,up,'#4d4842');
      }
    }
  }
}

// The lanterns by the sliding panes are separate from the square
// floodlights. Each flared shade meets the north face of its pier.
function lantern(face,x,y,z){
  const ring=(h,r)=>[[-r,-r],[r,-r],[r,r],[-r,r]].map(([u,v])=>[x+u,y+h,z-.351+v]);
  const shade=[ring(1.76,.013),ring(1.83,.069),ring(2.014,.098),ring(2.03,.118),ring(2.103,.017)];
  face('metal',...shade[0],[0,-1,0],ink);
  for(let i=0;i<4;i++){
    const j=(i+1)%4,[a,b]=[[0,-1],[1,0],[0,1],[-1,0]][i];
    for(const [k,tilt] of [-.8,-.16,-1,.99].entries()){
      const low=shade[k],high=shade[k+1],d=Math.hypot(1,tilt);
      face('metal',low[i],low[j],high[j],high[i],[a/d,tilt/d,b/d],
        k===1?'#cab793':k===3?'#8e7950':ink);
    }
  }
}

// Both May 2017 return views show one temporary station on the west
// side of the divider, beyond the end of the open grille.
function gateShade({box,face,ground,walls}){
  const X=-709.58,Z=115.05,H=ground(X,Z)+.175;
  const put=(x,y,z,w,h,d,c)=>box('white',X+x,H+y,Z+z,w,h,d,c);
  const frame='#b4b2a3',wood='#3e342d';
  for(const s of [-1,1]){
    // The two rear chair legs continue up around the dark back pad.
    put(.18,-.04,.38+s*.2,.027,.95,.027,frame);
    put(-.21,-.04,.38+s*.2,.027,.47,.027,frame);
    for(const t of [-1,1])put(.157*t,-.04,-.45+s*.157,.031,.46,.031,wood);
    put(0,.13,-.45+s*.157,.3,.027,.02,wood);
  }
  put(.18,.61,.38,.032,.3,.4,frame);
  put(.16,.64,.38,.014,.225,.34,ink);
  put(-.015,.405,.38,.42,.046,.42,'#9e4540');
  put(0,.403,-.45,.382,.035,.382,wood);
  put(0,.438,-.45,.314,.007,.235,'#d6dbe4');
  walls.push([X,114.43,X,115.62]);

  // A leaning shaft and eight folds. Draw the underside for walkers
  // looking up from the lane and the upper skin for the aerial view.
  const peak=[X-.07,H+2.42,Z+.23];
  for(let i=0;i<4;i++){
    const a=(i+.5)*Math.PI/2;
    const p=(j,t)=>[X+.13-.2*t+.018*Math.cos(j*Math.PI/2),
      H-.04+2.51*t,Z+.23*t+.018*Math.sin(j*Math.PI/2)];
    face('metal',p(i,0),p(i,1),p(i+1,1),p(i+1,0),
      [Math.cos(a),0,Math.sin(a)],ink);
  }
  const ring=(i,r,y)=>{
    const a=i*Math.PI/4,u=r*Math.cos(a),v=r*Math.sin(a);
    return [peak[0]+u,peak[1]-y+.08*u-.1*v,peak[2]+v];
  };
  for(let i=0;i<8;i++){
    const a=(i+.5)*Math.PI/4,c=Math.cos(a),s=Math.sin(a);
    const A=ring(i,.022,0),B=ring(i+1,.022,0),C=ring(i+1,1.01,.365),D=ring(i,1.01,.365);
    const n=[c*.4-.08,1,s*.4+.1],l=Math.hypot(...n);
    face('white',A,B,C,D,n.map(v=>v/l),i%2?'#e4e3df':'#d8d9d9');
    face('white',D,C,B,A,n.map(v=>-v/l),'#acaeae');
    face('white',D,C,ring(i+1,.99,.51),ring(i,.99,.51),[c,0,s],'#cdcac6');
  }
}
