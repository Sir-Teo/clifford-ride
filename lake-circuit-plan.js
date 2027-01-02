// Where the fittings round 祈福湖 stand, in game metres. Camera positions and
// bearings of the May 2017 street views give these to about 3-5 m.
export const play={x:552.4,z:660,r:5.9};
export const paddle={x:257.2,z:450.7,a:3.1,b:2};
export const knot={x:403.2,z:835.4,w:11,d:13};
// Speckled benches on the landward side of the two shore walks: x, z, facing.
// The bench is in the 2024 run picture; these positions are inferred.
export const benches=[
  [345.9,824.6,3.14],[385.9,824.7,3.14],[433.9,824.8,3.14],[481.9,824.2,-3.13],
  [566.3,804.1,-2.36],[581.6,758.8,-1.72],[579.6,734.2,-1.13],[556.2,692.1,-.93],[540.1,640.4,-1.53],
  [272.5,743.6,1.5],[271.2,696.4,1.62],[269.1,656.4,1.62],[269,624.3,1.56],[264.6,570.9,1.68],[265.5,539.1,1.59],[264.7,499.1,1.59]
];
// Single yellow globes on the water side of the same walks, positions inferred.
export const globes=[
  [365.6,821.2],[409.9,821.3],[458,821.1],[505.8,820.3],[549.4,811.3],[575.9,774.1],[578.9,751.3],[566.4,714.1],[542.9,671.9],
  [276.6,735.5],[278,711.5],[274.3,672.6],[272.3,640.3],[267.2,594.5],[269.2,554.8],[268.2,515],[267.8,475],
  // Round the pink columns. Lamps here are inferred; the film was shot by day.
  [381,396.9],[394.6,396.6],[380.7,403.9],[395.3,404.4]
];
// North end of each trio of bowls is at z − 1. The bed runs on to z − 8.
export const bowlBeds=[[225.9,629],[225.9,614]];
export const shopBoards=[[545.2,869.7],[530,877.6]];
// [east, south of the pad centre, size, seed] on the road side of the tower.
export const playPlants=Array.from({length:15},(_,i)=>{
  const a=-1.15+i*.17,r=play.r+1.15+.75*(i%2)+.25*Math.sin(i*3);
  return [r*Math.cos(a),r*Math.sin(a)/.86,1.15+.3*Math.sin(i*2.3),i+3];
});
export const hedgeX=223.55,hedgeRuns=[[402,557],[561,604.5],[630.5,742]];
// [x, z, radius] kept free of trunks and shrubs.
const clear=[[play.x,play.z,play.r+.5],[paddle.x,paddle.z,3.9],[258.9,445.5,1.9],[knot.x,knot.z-3.3,5.6],[knot.x,knot.z+3.3,5.6],
  ...benches.map(([x,z,a])=>[x-.35*Math.sin(a),z-.35*Math.cos(a),1.25]),...globes.map(([x,z])=>[x,z,.9]),
  ...bowlBeds.flatMap(([x,z])=>[[x,z,2],[x-.1,z-3.2,2.3],[x-.1,z-6.2,2.3]]),[247,405.6,1.3],[250.4,398.8,1.6],[244.15,493,.9],[244.15,620,.9],...shopBoards.map(([x,z])=>[x,z,1.3])];
// Three May 2017 panoramas agree on 环湖西路: low fan palms at the back of a
// mown verge on the west side, and broadleaf trees without palms on the east.
function westVerge(t){
  if(t.z<395||t.z>742)return;
  if(t.k===1&&t.x>230&&t.x<232){
    t.x=Math.round((226.9+.35*Math.sin(t.z*1.7))*100)/100;
    if(bowlBeds.some(([,b])=>t.z>b-9.2&&t.z<b+2))t.x=224.5;
    // 6.5 m tall with 2.4 m of bare stem. The rest of the model is buried.
    t.fanBed=true;t.s=1.02+.09*Math.sin(t.z*2.9);t.lift=-1.15;
  }else if(t.k===1&&t.x>244&&t.x<246){t.k=0;t.x+=2.6;t.s=1.05+.12*Math.sin(t.z)}
  // The loose kerb shrubs become the sparse foot of the hedge.
  else if(t.k===2&&t.x>228.5&&t.x<231&&!t.y){t.x=224.35;t.s*=.8;t.c=[.5,.66,.44]}
}
export function clearCircuit(items){
  for(const t of items){
    if(t.circuit)continue;
    westVerge(t);
    if(t.k>3||t.x<215||t.x>565||t.z<380||t.z>880)continue;
    for(const [x,z,r] of clear){
      const d=Math.hypot(t.x-x,t.z-z),keep=r+(t.k===2?.35:.15);
      if(d>=keep)continue;
      const u=d<.01?1:(t.x-x)/d,v=d<.01?0:(t.z-z)/d;
      t.x=Math.round((x+u*keep)*100)/100;t.z=Math.round((z+v*keep)*100)/100;
      delete t.y;
    }
  }
}
// Distance measure inside the small kidney pool: below 1 is the basin.
export function paddleShape(x,z){
  const u=(x-paddle.x)/paddle.a,v=(z-paddle.z)/paddle.b;
  return Math.hypot(u,v+.34*u*u-.12);
}
export const playPaved=(x,z)=>Math.hypot(x-play.x,(z-play.z)*.86)<play.r;
