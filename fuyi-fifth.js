// Two boarding points on 福怡路 south of 康怡三街. Evidence and
// position estimates in docs/fuyi-fifth.md.
import {markers,stopBoard} from './fuyi-wayfinding.js';
import {marking} from './fuyi-span.js';
import {kornvillePanel} from './kangyi-stone.js';
import {border} from './huoli-greens.js';

const alloy='#c6c9c1',rim='#8d918a';

function shelter({ground,box,solid}){
  // The painted tube hoops are open. Short chords follow the raised
  // centre of the roof and wrap down over the two edge rails.
  const x=-467.99,z=653.23,y=ground(x,z)+.26;
  const n=10,r=1.286,arc=.752;
  for(let j=0;j<n;j++){
    const a=arc*(2*(j+.5)/n-1),u=x+r*Math.sin(a),h=y+1.306+r*Math.cos(a);
    const chord=2*r*Math.tan(arc/n);
    box('metal',u,h,z,chord+.009,.029,4.03,'#688582',0,0,-a);
    for(const side of [-1,1])box('metal',u,h-.02,z+side*2.009,chord+.016,.075,.068,alloy,0,0,-a);
    if(j===1||j===8)box('white',u,h+.024,z,.051,.029,4.04,rim);
  }
  for(const s of [-1,1]){
    const Z=z+s*1.927;
    box('metal',x+s*.874,y+2.198,z,.074,.098,4.08,alloy);
    for(const v of [-.729,.729]){
      const a=x+v,b=ground(a,Z)+.217;
      box('metal',a,b,Z,.068,y+2.361-b,.069,alloy);
      box('metal',a,b,Z,.121,.139,.12,rim);
      solid(a,Z,.14,.14);
    }
    for(const h of [1.524,2.194])box('metal',x,y+h,Z,1.47,.052,.056,alloy);
  }
}

function bulletin({ground,box,solid}){
  const x=-467.22,z=656.66,y=ground(x,z)+.26;
  for(const s of [-1,1]){
    box('metal',x,y-.093,z+s*.666,.075,1.872,.067,'#b6a68c');
    box('metal',x,y-.091,z+s*.666,.13,.206,.124,'#79776b');
  }
  box('metal',x,y+.637,z,.111,1.079,1.282,'#957d5a');
  box('metal',x,y+1.708,z,.283,.048,1.544,'#827563');
  for(const h of [.596,1.668])box('metal',x,y+h,z,.137,.063,1.41,alloy);
  // The colours and relative sizes of several overlapping sheets
  // are visible but their text cannot be recovered.
  for(const [v,h,w,H,c] of [[-.316,1.126,.548,.486,'#dde4df'],[-.366,.761,.441,.328,'#d1cec3'],
    [.061,.804,.347,.48,'#e2d595'],[.391,1.127,.34,.462,'#cf9386']]){
    box('plain',x-.063,y+h,z+v,.007,H,w,c);
    box('metal',x-.072,y+h+H-.039,z+v,.011,.022,.022,rim);
  }
  box('plain',x-.071,y+.877,z+.06,.007,.124,.222,'#8b854c');
  for(let i=0;i<5;i++)box('plain',x-.069,y+1.209+i*.054,z-.325,.005,.013,i===4?.212:.431,'#a0a9a5');
  solid(x,z,.139,1.412);
}

export function fifthStops(W){
  shelter(W);
  bulletin(W);
  border(W,[[-466.54,650.71],[-466.54,657.74]],.58,.57);

  stopBoard(W,-500.64,654.3);
  for(let i=1;i<=7;i++)kornvillePanel(W,-502.74,642.91+i*4,0,4);
  border(W,[[-502.01,642.96],[-502.01,670.87]],.86,.381);

  // The two groups of portable markers flank the boarding space.
  // They stand on the shoulders, outside both through lanes.
  const post=markers(W);
  for(const z of [652.17,654.71,657.09,659.7])post(-497.34,z);
  for(const z of [650.61,655.21,658.36,661.36])post(-469.65,z);
  for(let i=0;i<8;i++)marking(W,-496.997,652.458+i*.979,1.467,.079,-.665,'#bd9b57');

  // Clipped tree centres recur on either side of the noticeboard in
  // successive views. Keep the trunks between the opposing bumpers.
  clippedColumns(W,[651.19,658.98,666.86]);
}

export function clippedColumns({box,cyl,ground,solid},stations){
  for(const z of stations){
    const x=-484.89+(z-100)*.0028,y=ground(x,z)+.148;
    cyl('metal',x,y,z,.072,.974,'#685844',7,.04);
    cyl('hedge',x,y+.493,z,.318,.375,[.64,.81,.493],10,.578);
    cyl('hedge',x,y+.853,z,.571,1.29,[.76,.87,.454],10,.589);
    cyl('hedge',x,y+2.139,z,.59,.139,[.833,1,.597],10,.439);
    box('hedge',x,y-.018,z,.295,.21,2.14,[.61,.81,.462]);
    solid(x,z,.15,.15);
  }
}
