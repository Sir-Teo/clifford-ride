// The CA flight looks over the south deck towards the north passage.
// Keep the water, aisle openings and upper walk aligned with the 3D stand.
import {X,Z,w,d,lanes,laneX,banks,front,seatRows,step,poolWalls,
  theatreLeft as l,theatreRight as r,theatreFront as face,theatreBack as back} from './school-pool-stand.js';
export const isSchoolPool=([x,z,u,v])=>x===X&&z===Z&&u===X+w&&v===Z+d;

let seats,paint,blocks,rows,theatre,walls;
export function drawPool(g,s){
  if(!seats){
    theatre=new Path2D();
    theatre.moveTo(l,face);theatre.lineTo(r,face);theatre.lineTo(r,back(r));
    theatre.lineTo(361,-185);theatre.lineTo(361,-184);theatre.lineTo(l,back(l));theatre.closePath();
    walls=new Path2D();
    for(const [x,z,dx,dz,n] of poolWalls)walls.rect(x-.21,z-.21,dx*n+.42,dz*n+.42);
    seats=new Path2D();
    for(const [a,b] of banks)seats.rect(front,a,seatRows*step,b-a);
  }
  g.fillStyle=s<1?'#dfc6a5':'#efe0cb';g.fillRect(341.5,-268.5,47.5,54.5);
  g.fillRect(341.5,-214,41.5,13.5);g.fillRect(345.4,-200.5,33.6,200.5+face);
  g.fillStyle=s<1?'#a6c9b3':'#e2ddd2';g.fill(theatre);
  g.fillStyle='#9b9181';g.fill(walls);
  g.fillStyle='#81cce2';g.fillRect(X,Z,w,d);
  g.fillStyle='#a7b6ad';g.fill(seats);
  if(s<1.5)return;
  if(!paint){
    paint=new Path2D();blocks=new Path2D();rows=new Path2D();
    for(let i=0;i<lanes;i++){
      const x=laneX(i);
      paint.rect(x-.107,Z+2,.214,d-4);
      for(const k of [-1,1]){
        paint.rect(x-.5,Z+d/2+k*23-.1,1,.2);
        blocks.rect(x-.31,Z+d/2+k*25.29-.34,.62,.68);
      }
    }
    for(const [a,b] of banks)for(let i=1;i<seatRows;i++)rows.rect(front+i*step,a,.12,b-a);
  }
  g.fillStyle='#d7b477';g.fillRect(347.14,face-1.96,8.55,1.96);
  g.fillStyle='#3383a9';g.fill(paint);
  g.fillStyle='#fffdf4';g.fill(blocks);
  g.strokeStyle='#438787';g.lineWidth=.28;g.stroke(seats);
  if(s>=3){g.fillStyle='#647d76';g.fill(rows)}
}
