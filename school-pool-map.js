// The CA flight looks over the south deck towards the north passage.
// Keep the water, aisle openings and upper walk aligned with the 3D stand.
import {X,Z,w,d,lanes,laneX,banks,front,seatRows,step} from './school-pool-stand.js';
export const isSchoolPool=([x,z,u,v])=>x===X&&z===Z&&u===X+w&&v===Z+d;

let seats,paint,blocks,rows;
export function drawPool(g,s){
  if(!seats){
    seats=new Path2D();
    for(const [a,b] of banks)seats.rect(front,a,seatRows*step,b-a);
  }
  g.fillStyle=s<1?'#dfc6a5':'#efe0cb';g.fillRect(341.5,-268.5,47.5,54.5);
  g.fillRect(341.5,-214,41.5,13.5);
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
  g.fillStyle='#9b9181';g.fillRect(342,-265.7,.4,61.38);g.fillRect(342,-204.52,35.4,.4);
  g.fillStyle='#3383a9';g.fill(paint);
  g.fillStyle='#fffdf4';g.fill(blocks);
  g.strokeStyle='#438787';g.lineWidth=.28;g.stroke(seats);
  if(s>=3){g.fillStyle='#647d76';g.fill(rows)}
}
