import {courtY} from './lake-court-plan.js';

// Three thin decks on dark uprights behind the south fence. The two
// street angles resolve the openings under the seats, not the braces.
export function courtSeats({buf,box,lin,walls}){
  const mesh=buf('plain',533.89,505.8),iron=lin('#524940');
  const uv=[[0,0],[1,0],[1,1],[0,1]];
  for(let i=0;i<3;i++){
    const z=505.4+i*.37,y=courtY+.261+i*.283;
    box('plain',533.89,y,z,2.53,.044,.36,'#dad6c7');
    // The decks and court cover both ends of each narrow upright.
    for(const x of [532.66,533.48,534.30,535.12]){
      const foot=[[x-.027,z-.02],[x+.027,z-.02],[x,z+.033]];
      for(let j=0;j<3;j++){
        const [a,b]=foot[j],[c,d]=foot[(j+1)%3],l=Math.hypot(c-a,d-b);
        mesh.quad([a,courtY,b],[a,y,b],[c,y,d],[c,courtY,d],
          [(d-b)/l,0,(a-c)/l],uv,iron,undefined,[.67,1,1,.67]);
      }
    }
  }
  // Return the front barrier to the fence so the open ends cannot
  // be entered sideways from the gate or the eastern sideline.
  walls.push([532.62,505.27,535.16,505.27]);
  for(const x of [532.62,535.16])walls.push([x,505.27,x,506.32]);
}
