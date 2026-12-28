// A planted end, gap and return frame the turn on 福怡路. The
// flanking striped poles sit inside the concrete median apron.
import {markers} from './fuyi-wayfinding.js';
import {medianLamp} from './fuyi-third.js';
import {clippedColumns} from './fuyi-fifth.js';
import {kornvillePanel} from './kangyi-stone.js';
import {border} from './huoli-greens.js';

function rail({V,beam,solid,ground},x,z,angle){
  const c=Math.cos(angle),s=Math.sin(angle),y=ground(x,z)+.149;
  const p=(u,h,v=0)=>V(x+u*c+v*s,y+h,z-u*s+v*c);
  const dark='#292d28',yellow='#d2ad4f';
  const pipe=(a,b,col=dark)=>beam('metal',a,b,.034,.034,col);
  for(const side of [-1,1]){
    const u=.776*side;
    for(const v of [-.193,.193]){
      const b=ground(x+u*c+v*s,z-u*s+v*c)+.14-y;
      pipe(p(u,b,v),p(u,.133,v*.56));
      pipe(p(u,.133,v*.56),p(u,.167));
    }
    pipe(p(u,.153),p(u,.782));
    for(let i=0;i<4;i++){
      const arc=j=>p(side*(.541+.235*Math.cos(j*Math.PI/8)),.782+.235*Math.sin(j*Math.PI/8));
      pipe(arc(i),arc(i+1),i<2?dark:yellow);
    }
  }
  for(const u of [-.546,0,.546])pipe(p(u,.294),p(u,1.012));
  for(let j=-1;j<=1;j++){
    pipe(p(.36*j-.18,1.017),p(.36*j+.18,1.017),j?dark:yellow);
    pipe(p(.52*j-.26,.298),p(.52*j+.26,.298),j?yellow:dark);
  }
  solid(x,z,1.587,.267,angle);
}

export function medianGap(W){
  const {box,solid,ground}=W;
  for(let i=1;i<=13;i++)kornvillePanel(W,-502.74,670.91+4*i,0,4);
  kornvillePanel(W,-502.74,727.81,0,4.9);
  border(W,[[-502.01,670.94],[-502.01,727.52]],.857,.397);
  clippedColumns(W,[676.8,684.04,692.36,699.5,707.2,714.6,737.39,744.81]);
  medianLamp(W,-483.13,722.52);

  // The clipped beds widen around the lamp and the southern rail.
  // Leave the concrete edges low at both noses.
  for(const [z,dir] of [[723.59,-1],[732.24,1]]){
    const x=-483.13,y=ground(x,z)+.149;
    box('kerb',x,y-.061,z,3.38,.153,.114,'#c4b7a8');
    box('hedge',x,y-.047,z+.791*dir,3.18,.231,1.43,[.733,.916,.405]);
    solid(x,z+.746*dir,3.36,1.54);
  }
  const post=markers(W);
  for(const [x,z] of [[-484.95,723.81],[-484.6,724.25],[-484.22,724.51],[-482.14,724.49],
    [-481.71,724.34],[-481.41,723.92],[-481.38,723.39],[-481.78,731.57],[-484.8,731.91],[-485.25,732.02]])post(x,z);
  // Only the back of a small sign can be resolved. No legible text.
  const x=-484.22,z=724.51,y=ground(x,z)+.148;
  box('metal',x,y+.85,z,.052,.318,.05,'#505049');
  box('metal',x,y+1.063,z,.046,.34,.495,'#c1bcb0',-.29);
  rail(W,-483.94,731.51,.16);
  rail(W,-481.78,731.34,1.05);
}
