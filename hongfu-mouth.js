// Gate of 绿怡东路 at 鸿福路, and the white house end beside it, from the
// street views of 28 December 2022. See docs/street-view-hongfu.md.
import {denseTree} from './street-planting.js';
import {paint,strip,disc} from './street-marks.js';
const half=Math.PI/2;
const number=(text,diagonal)=>(g,w,h)=>{
  g.save();g.scale(w/100,h/100);
  const ring=(r,c)=>{g.beginPath();g.arc(50,50,r,0,7);g.fillStyle=c;g.fill()};
  ring(49,'#b3262c');ring(38,'#eceae4');g.fillStyle='#1b1d20';
  g.textAlign='center';g.textBaseline='middle';
  if(text){g.font='bold 48px Arial,sans-serif';g.fillText(text,50,53)}
  else{g.fillRect(24,43,16,14);g.beginPath();g.moveTo(40,50);g.lineTo(76,32);g.lineTo(76,68);g.fill()}
  if(diagonal){g.strokeStyle='#b3262c';g.lineWidth=7;g.beginPath();g.moveTo(23,24);g.lineTo(77,76);g.stroke()}
  g.restore();
};

export function streetMouth(env){
  const {box,cyl,ground,solid,sign,walls,items}=env,level=.165;
  const at=(x,z)=>ground(x,z);
  // White line between the kerbs, with the slab joint beside it.
  const white=paint(env,[.7,.7,.66]);
  for(let i=0;i<7;i++)strip(white,95.2+i*1.4,-579.5,96.2+i*1.4,-579.4,.1);
  // Two islands with cabinets. They stand on the lane edges of the game's
  // street, and the arms are up so that cars keep both lanes.
  for(const [x,dir] of [[99.8,1],[94.55,1]]){
    const z=-570,y=at(x,z)+level;
    for(let i=0;i<8;i++)box('plain',x,y-.1,z-1.6+i*.46,.62,.26,.46,i%2?'#2a2a2b':'#c98f2b');
    box('plain',x,y+.15,z,.5,.03,3.6,'#a9a498');
    box('metal',x,y+.15,z-1,.36,1.12,.36,'#c9c8c2');box('metal',x,y+.15,z+.7,.36,1.3,.34,'#7f8383');
    box('white',x,y+.95,z+.52,.26,.12,.02,'#3fcf86');box('white',x,y+1.05,z-1.19,.24,.1,.02,'#3fcf86');
    for(let i=0;i<9;i++)box('white',x+.24*dir,y+1.1+i*.42,z-1,.09,.42,.05,i%3===1?'#b8402f':'#e9e7df',0,0,-.06);
    solid(x,z,.64,3.7);
  }
  // Round mirror and the white camera mast on the east side.
  for(const [x,z,h,c] of [[105.3,-570.6,3.1,'#e6e4dc'],[104.9,-566.4,5.4,'#d9d9d3']]){
    cyl('metal',x,at(x,z),z,.06,h,c,7);
  }
  disc(env,105.3,at(105.3,-570.6)+2.6,-570.66,.42,[.46,.44,.2]);
  box('white',104.9,at(104.9,-566.4)+4.6,-566.6,.3,.9,.22,'#efeee8');
  // Guard booth in cream brick with a shallow tiled roof.
  {
    const x=107.3,z=-570.4,y=at(x,z)+.1;
    box('plain',x,y-.2,z,2.3,1.15,2.3,'#bba88a');
    box('metal',x,y+.95,z,2.2,1.15,2.2,'#4b5558');
    for(const u of [-1.08,0,1.08])for(const v of [-1.1,1.1])box('white',x+u,y+.95,z+v,.1,1.2,.08,'#d8d2c4');
    box('plain',x,y+2.1,z,2.9,.14,2.9,'#d6cbb8');
    cyl('plain',x,y+2.24,z,1.95,.55,'#9c5b47',4,.5);
    for(let i=0;i<9;i++)box('white',x-1.1+i*.27,y-.1,z-1.55,.05,.75,.04,'#e9e7e0');
    solid(x,z,2.4,2.4);
  }
  // Blue notice on white legs in front of the gate, text not readable.
  {
    const x=98.3,z=-578.1,y=at(x,z)+level;
    for(const s of [-.33,.33])box('white',x+s,y,z,.05,1.12,.05,'#e6e6e0',0,.1);
    box('white',x,y+.52,z-.03,.66,.52,.03,'#2f6ea6');
    for(const h of [.66,.78,.9])box('white',x,y+h,z-.055,.5,.035,.01,'#dbe6ec');
    walls.push([x-.35,z,x+.35,z]);
  }
  // Speed limit over no horn on the corner of the house, 30 to the east.
  const plates=(x,z,rows)=>{
    const y=at(x,z)+.1;
    cyl('metal',x,y-.1,z,.035,rows[0][0]+.35,'#b4b6b2',6);
    for(const [h,draw] of rows)sign('',x,y+h,z-.05,Math.PI,.62,.62,{draw,streetPlate:true,glow:.04});
    solid(x,z,.1,.1);
  };
  plates(92.3,-575.2,[[3.05,number('20')],[2.42,number('',true)]]);
  plates(113.3,-582.1,[[2.75,number('30')]]);
  // East flank of the corner house: boxed air units, drain pipes in the
  // cream recess, and the stain below each ledge.
  {
    const x=91.16,y=at(91.5,-572);
    for(const z of [-575.3,-570.6])cyl('white',x+.1,y,z,.055,9.4,'#e4e2da',6);
    for(const [z,h] of [[-577.4,2.3],[-577.6,5.3],[-578,8.4],[-567.9,2.4],[-568.3,5.5],[-567.8,8.5]]){
      box('white',x+.34,y+h,z,.64,.1,1.05,'#d8d5cb');box('white',x+.34,y+h+.1,z,.38,.6,.85,'#e7e5de');
      box('metal',x+.54,y+h+.17,z-.1,.02,.46,.46,'#6a6f6e');box('white',x+.34,y+h+.95,z,.72,.08,1.15,'#d8d5cb');
      for(const s of [-.5,.5])box('white',x+.6,y+h+.1,z+s,.04,.85,.04,'#d8d5cb');
      box('plain',x+.02,y+h-.75,z+.1,.02,.72,.9,'#cfc8b6');
    }
    for(const h of [3.5,6.6])for(const [a,b] of [[-580.6,-575],[-570.9,-565.4]])
      box('plain',x+.06,y+h,(a+b)/2,.2,.2,b-a,'#d6caae');
    box('plain',88.3,y-.1,-581.45,1.9,2.1,.05,'#2f8f45');box('metal',88.3,y+2,-581.45,2,.3,.03,'#33383a');
    walls.push([87.3,-581.45,89.3,-581.45]);
  }
  // Shafts and a pipe run up the street front of the two corner houses.
  for(const [x,z,w,d] of [[68.8,-580.66,.78,.34],[71.7,-580.6,.38,.22],[58.45,-580.26,.16,.16]])
    box('plain',x,at(x,z)-.2,z,w,12.2,d,'#dcd6c8');
  // Square pier with a flower pot where the railings end.
  {
    const x=89.9,z=-581.6,y=at(x,z);
    box('plain',x,y-.2,z,.55,2.7,.55,'#dcd3bd');box('plain',x,y+2.5,z,.78,.16,.78,'#e5dfce');
    cyl('plain',x,y+2.66,z,.16,.3,'#a7553c',8,.2);solid(x,z,.55,.55);
    items.push({k:2,x,z,s:.72,lift:2.95,c:[1.2,1.3,.6],azimuth:1});
  }
  // Tiled bed at the east corner with its white lamp.
  {
    const x=106.2,z=-579.1,y=at(x,z);
    box('plain',x,y-.2,z,2.2,1.5,1.9,'#cdbf9d');box('plain',x,y+1.25,z,2.3,.09,2,'#e0d8c2');solid(x,z,2.2,1.9);
    for(let i=1;i<7;i++)box('plain',x,y-.1+i*.19,z,2.215,.012,1.915,'#a5987c');
    for(const s of [-.7,0,.7])items.push({k:2,x:x+s,z,s:1.05,lift:1.35,c:[.9,1.05,.5],azimuth:s*3});
    const X=104.9,Z=-580.7,Y=at(X,Z);
    cyl('white',X,Y,Z,.085,7.2,'#e6e5df',8,.055);
    box('white',X,Y+7.05,Z-.6,.1,.09,1.4,'#e6e5df',0,.12);
    // Cameras and small arrow plates share the lamp.
    for(const [h,d] of [[5.2,.3],[4.9,-.35]])box('white',X+d,Y+h,Z,.34,.13,.14,'#e9e9e4');
    for(const h of [2.75,2.95,3.15])box('white',X+.34,Y+h,Z,.5,.13,.03,'#e2ded2',0,0,.1);
    solid(X,Z,.2,.2);
  }
  // Two long notices on one tall pole behind the hedge, too far to read.
  {
    const x=108.7,z=-581,y=at(x,z);
    cyl('metal',x,y-.1,z,.06,6.9,'#a9aca8',7);
    box('white',x-.42,y+3.15,z-.06,.6,2.2,.05,'#dedbd2');box('white',x+.4,y+3.05,z-.06,.56,2.05,.05,'#4f8f95');
    for(let i=0;i<6;i++){
      box('white',x-.42,y+3.4+i*.31,z-.095,.36,.05,.01,'#a7837c');
      if(i<5)box('white',x+.4,y+3.2+i*.38,z-.095,.48,.24,.01,i===0?'#a9a66a':'#8fbcc0');
    }
    solid(x,z,.2,.2);
  }
  // Dark crowns over both footways of the street behind.
  const green=[.5,.64,.4];
  for(const [x,z,s] of [[109.9,-577.4,1.35],[109.2,-568,1.3],[92.6,-561,1.1]])items.push(...denseTree(x,z,s,green));
}
