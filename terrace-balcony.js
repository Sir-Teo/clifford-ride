// The arched opening ends at a solid tiled parapet, not the bottom of
// the window. Reuse the glazing and the paired light mask already drawn
// behind it. Coordinates are in the 128 x 128 home sheet cells.
import {condenserFace,sill} from './facade-detail.js';

export function balconyArch(g,lamp,upper){
  const y=upper?73:76;
  const fill=(x,t,w,h,c)=>{g.fillStyle=c;g.fillRect(x,t,w,h)};
  const shade=g.createLinearGradient(0,19,0,y);
  shade.addColorStop(0,'#171816a3');shade.addColorStop(1,'#18242914');
  fill(11,18,106,y-18,shade);
  function arch(pen){
    pen.moveTo(17,y);pen.lineTo(17,67);
    pen.bezierCurveTo(19,6,109,6,111,67);
    pen.lineTo(111,y);
  }
  for(const pen of [g,lamp]){
    // Mask after shading so the rectangular edge of the glazing
    // cannot extend through the curved face in either texture.
    pen.fillStyle=pen===g?'#efede6':'#000';
    pen.beginPath();arch(pen);
    pen.lineTo(120,y);pen.lineTo(120,12);pen.lineTo(8,12);pen.lineTo(8,y);
    pen.closePath();pen.fill();
    pen.fillRect(8,y,112,44);
    pen.beginPath();arch(pen);
    pen.lineWidth=7;pen.strokeStyle=pen===g?'#676a60':'#000';pen.stroke();
  }
  g.beginPath();g.moveTo(12,y);g.lineTo(12,67);
  g.bezierCurveTo(14,0,114,0,116,67);g.lineTo(116,y);
  g.lineWidth=6;g.strokeStyle='#f7f6ef';g.stroke();
  for(let x=12;x<119;x+=4)fill(x,y,1,39,'#4f493e12');
  for(let t=y+4;t<119;t+=4)fill(9,t,110,.75,'#635c5117');
  fill(10,y-2,108,2,'#777368');
  sill(g,10,y,108,115,upper?9:5);
}

// In the paired arch row the shared service recess sits directly over
// the door. A condenser and its drain occupy one side of the loggia.
export function balconyService(g,lamp){
  lamp.fillStyle='#000';lamp.fillRect(4,8,55,114);
  const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  fill(4,8,55,114,'#c7c8c1');
  const recess=g.createLinearGradient(0,12,0,101);
  recess.addColorStop(0,'#28282694');recess.addColorStop(.41,'#5e5b540d');
  recess.addColorStop(1,'#4d473d70');
  fill(4,9,50,110,recess);
  fill(6,12,3,107,'#a2a19b');fill(6,12,1,107,'#e7e5df');
  fill(54,9,5,112,'#e8e7e0');fill(52,9,2,112,'#77756b');
  for(const y of [24,62,94])fill(5,y,5,1.5,'#585953');
  fill(12,58,38,10,'#36343352');
  condenserFace(g,12,44,37,18);
  fill(10,62,42,3,'#ece8dc');fill(10,65,42,2,'#494b48');
  sill(g,10,67,42,112,1);
}
