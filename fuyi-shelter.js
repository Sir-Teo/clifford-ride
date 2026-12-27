// The white shelter and black gate facing the northern of the two crossings
// off the east side of 福怡路. See the December 2022 links in docs/fuyi.md.
import {fuyiSouth} from './fuyi-crossings.js';

const cream='#efefe5',ink='#2f3430',lime='#c6bba3';
const gate=-406,entrance=-467.56,stop=-399.05;
export function fuyiApron(x,z){
  return x>=-471.51&&(x<=entrance+.2&&Math.abs(z-gate)<=2.44||
    x<=-470.29&&Math.abs(z-stop)<=2.46);
}
export function fuyiLanding(x,z){
  return x> -488.1&&x< -484.44&&(Math.abs(z-gate)<=2.26||Math.abs(z+274)<=2.26);
}

// A pale sheet with a coloured map area and a pattern of timetable rows.
// Lettering in the street photographs cannot be read with confidence.
function board(g,w,h){
  g.save();g.scale(w/240,h/250);
  const block=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
  block(0,0,240,250,'#eae7d8');
  block(6,6,228,106,'#33836a');
  for(let i=0;i<4;i++)block(17,24+17*i,[205,139,185,98][i],6,'#b1cbbb');
  block(9,119,222,14,'#386c8c');
  for(let j=0;j<7;j++){
    block(13,141+15*j,210,2,'#afae9f');
    for(let i=0;i<4;i++)block(14+i*52,146+15*j,25+9*((i+j)%3),4,'#686d68');
  }
  g.restore();
}
function notice(g,w,h){
  g.save();g.scale(w/210,h/200);
  g.fillStyle='#324672';g.fillRect(0,0,210,200);
  g.fillStyle='#bacbd7';g.fillRect(14,14,182,18);
  g.strokeStyle='#a7b9cc';g.lineWidth=5;
  g.beginPath();g.moveTo(33,78);g.lineTo(164,78);
  g.lineTo(164,118);g.lineTo(87,118);g.lineTo(87,154);g.stroke();
  for(const [x,y] of [[33,78],[93,78],[164,78],[164,118],[87,118],[87,154]]){
    g.beginPath();g.arc(x,y,7,0,2*Math.PI);g.fill();
  }
  g.restore();
}
function shelter(W){
  // Set back the end frames to keep a walking line on the kerb side.
  const x=-471.21,z=stop,y=W.ground(x,z)+.26;
  const tiles=W.buf('metal',x,z),white=W.lin(cream),green=W.lin('#27534a');
  // Curved sheets, edged with a rolled lip and sheltered by five cross ribs.
  const point=(i,v,h=0)=>{
    const a=-.78+i*.156;
    return [x+1.2*Math.sin(a),y+1.315+1.2*Math.cos(a)+h,z+v];
  };
  for(let i=0;i<10;i++){
    const a=-.78+(i+.5)*.156,n=[Math.sin(a),Math.cos(a),0];
    const uv=[[0,0],[0,1],[1,1],[1,0]];
    const strip=(h,d,e)=>[point(i,d,h),point(i,e,h),point(i+1,e,h),point(i+1,d,h)];
    tiles.quad(...strip(0,-2.23,2.23),n,uv,green);
    tiles.quad(...strip(-.02,-2.23,2.23).reverse(),n.map(v=>-v),uv,W.lin('#243d36'));
    for(const b of [-2.22,-1.11,0,1.11,2.22]){
      tiles.quad(...strip(.023,b-.032,b+.032),n,uv,white);
      if(!b)continue;
      const s=Math.sign(b),v=b+s*.032;
      const face=[point(i,v,-.057),point(i+1,v,-.057),point(i+1,v,.023),point(i,v,.023)];
      if(s<0)face.reverse();
      tiles.quad(...face,[0,0,s],uv,white);
    }
  }
  for(const s of [-1,1]){
    const Z=z+s*2.046;
    for(const u of [-.61,.61]){
      const X=x+u,h=W.ground(X,Z)+.22;
      W.box('metal',X,h,Z,.079,y-h+2.356,.081,cream);
      W.box('metal',X,h,Z,.123,.15,.127,'#aaa998');
    }
    for(const v of [.708,1.84,2.275])W.box('metal',x,y+v,Z,1.226,.061,.071,cream);
    W.box('metal',x,y+.76,Z,1.17,1.084,.048,s>0?'#34486d':'#447d64');
    W.sign?.('',x,y+1.31,Z+.03,0,1.093,1.013,{bg:'#d8dcca',glow:.09,draw:s>0?notice:board});
    W.box('metal',x+s*.834,y+2.111,z,.081,.094,4.52,cream);
    W.walls.push([x-.612,Z,x+.612,Z]);
    W.box('metal',x+.409,y-.103,z+1.31*s,.307,.52,.099,'#a3a592');
  }
  for(let j=0;j<3;j++)W.box('metal',x+.271+j*.15,y+.395,z,.138,.053,3.32,'#dedbc8');
  W.walls.push([x+.417,z-1.66,x+.417,z+1.66]);
}

function courtyard(W){
  const x=entrance,z=gate,y=W.ground(x,z)+.23;
  for(const s of [-1,1]){
    const Z=z+s*2.18;
    W.box('kerb',x,y-.301,Z,.44,2.56,.45,lime);
    W.box('kerb',x,y+2.17,Z,.572,.148,.573,'#e5d6b9');
    W.box('kerb',x,y+2.318,Z,.46,.064,.46,lime);
    for(const h of [.167,.38,1.777,1.949])
      W.box('metal',x,y+h,z+s*.99,.083,.064,1.976,ink);
    for(let i=0;i<13;i++){
      const h=2.077+.233*Math.cos(i*Math.PI/12);
      W.box('metal',x,y+.116,z+s*(.062+i*.154),.041,h,.044,ink);
    }
    for(let j=0;j<5;j++){
      const a=Z+s*(1.54+j*2.72),b=W.ground(x,a);
      for(let u=0;u<12;u++)W.box('metal',x,b+.96,a+(u-5.5)*2.72/12,.04,1.1,.043,ink);
      W.box('metal',x,b+1.91,a,.068,.062,2.744,ink);
      W.box('hedge',x-.406,b-.15,a,.974,1.725+.07*Math.sin(j*3),2.764,[.52,.69,.49]);
      W.box('hedge',x-.388,b+1.42,a,.845,.226,2.671,[.78,.87,.55]);
    }
  }
  W.walls.push([x-.81,z-16,x-.81,z-2.18],[x,z-2.18,x,z+2.18],[x-.81,z+2.18,x-.81,z+16]);
}

export function fuyiShelter(W){
  if(!fuyiSouth(W.roads))return;
  const paving=(x0,x1,z0,z1,h,c)=>{
    const tiles=W.buf('pave',x0,z0);
    const p=(u,v)=>{const x=x0+(x1-x0)*u/5,z=z0+(z1-z0)*v/5;return [x,W.ground(x,z)+h,z]};
    for(let i=0;i<5;i++)for(let j=0;j<5;j++){
      const row=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)];
      tiles.quad(...row,[0,1,0],row.map(([x,y,z])=>[x*.45,z*.45]),c);
    }
  };
  paving(-471.51,-470.29,stop-2.46,stop+2.46,.23,[.92,.91,.88]);
  paving(-471.51,entrance+.2,gate-2.44,gate+2.44,.23,[.67,.62,.54]);
  for(const z of [gate,-274])paving(-488.1,-484.44,z-2.26,z+2.26,.23,[.76,.37,.35]);
  courtyard(W);
  shelter(W);
}
