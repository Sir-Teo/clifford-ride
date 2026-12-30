// 康怡雅园. The green arrow looks south across the turn into 476.
// The freestanding pink construction notice was temporary.
import {stopBoard,markers} from './fuyi-wayfinding.js';
import {marking} from './fuyi-span.js';
import {hydrant} from './lakeview-verges.js';

function arrow(g,w,h){
  g.fillStyle='#1d5349';g.fillRect(0,0,w,h);
  g.fillStyle='#efeee4';g.textAlign='center';g.textBaseline='middle';
  g.font='bold '+h*.344+'px sans-serif';
  g.fillText('康怡雅园',w*.5,h*.335,w*.847);
  g.beginPath();
  for(const [u,v] of [[.17,.752],[.441,.585],[.441,.682],[.817,.682],[.817,.814],[.441,.814],[.441,.908]])
    g.lineTo(w*u,h*v);
  g.closePath();g.fill();
}

// A thin silver canopy seen against the trees. Keep both sides open.
// Its rear feet stand on a narrow raised extension behind the kerb.
function shelter({box,solid,ground}){
  const x=-467.3,z=505.37,y=ground(x,z)+.258;
  const alloy='#c5c5b9',dark='#626960';
  box('plain',x+.34,y-.387,z,1.154,.387,3.71,'#9b978a');
  for(const s of [-1,1]){
    // Low segmented canopy, with the seam over the centre of the frame.
    box('metal',x+s*.393,y+2.238,z,.818,.045,3.63,'#527773',0,0,-s*.166);
    box('metal',x+s*.783,y+2.123,z,.073,.096,3.693,alloy);
    const v=z+s*1.659;
    for(const side of [-1,1]){
      const a=x+.61*side;
      box('metal',a,y-.118,v,.091,.246,.093,dark);
      box('white',a,y+.114,v,.055,2.09,.056,alloy);
      box('metal',x+side*.393,y+2.201,v,.818,.061,.055,alloy,0,0,-side*.166);
      solid(a,v,.13,.13);
    }
  }
  box('metal',x,y+2.304,z,.063,.045,3.69,alloy);
}

export function boardFurniture(W){
  const {box,ground,solid,cyl,sign}=W;
  const x=-484.02,z=493.57,y=ground(x,z)+.148;
  for(const s of [-1,1]){
    box('metal',x+s*.524,y,z,.101,1.782,.158,'#554b40');
    box('metal',x+s*.524,y,z,.16,.038,.241,'#393c34');
  }
  box('metal',x,y+1.03,z,1.108,.752,.152,'#2f3d37');
  sign('',x,y+1.406,z+.079,0,1.034,.691,{draw:arrow,streetPlate:true,pixelsPerMetre:180,glow:.048});
  solid(x,z,1.19,.241);

  shelter(W);
  hydrant(W,-468.01,495.04,.26);
  stopBoard(W,-500.45,534.58);
  const post=markers(W);
  for(const b of [530.46,535.48,540.5])post(-497.75,b);
  for(let i=0;i<10;i++)marking(W,-497.23,530.76+i*1.012,1.64,.091,-.672,'#cca656');

  // 5号站. The verge is lower than the paving. Carry the foot up
  // to the path and recess the dark opening under the hood.
  const a=-500.49,b=536.26,h=ground(a,b)+.285;
  box('plain',a,h-.3,b,.81,.3,.81,'#948b7b');
  box('metal',a,h,b,.645,.042,.645,'#3c454e');
  cyl('metal',a,h+.042,b,.316,.069,'#414955',10,.292);
  cyl('metal',a,h+.111,b,.292,.43,'#303c4d',10,.275);
  cyl('metal',a,h+.541,b,.21,.169,'#11161e',10);
  cyl('metal',a,h+.71,b,.352,.055,'#252c36',10);
  cyl('metal',a,h+.765,b,.352,.194,'#455063',10,.091);
  solid(a,b,.645,.645);
}
