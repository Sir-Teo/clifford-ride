// The street and gallery maps already rotate with the walker. Keep the
// path stroke and direction marker the same size at both map scales.
const gold='#ffcf38',edge='#1b302d';
export function drawTrail(g,player,guide,scale){
  if(!guide?.line?.length)return;
  const path=guide.line.map(([x,z])=>[(x-player.x)*scale,(z-player.z)*scale]);
  const [a,b]=path[0],[x,z]=path.at(-1);
  g.save();
  g.translate(player.x,player.z);
  g.scale(1/scale,1/scale);
  g.lineCap=g.lineJoin='round';
  function trace(){
    g.lineWidth=13;g.strokeStyle=edge;g.stroke();
    g.lineWidth=7;g.strokeStyle=gold;g.stroke();
  }
  // A dotted lead points back to the nearest part of the route. Avoid
  // drawing a solid shortcut through walls if the walker steps away.
  const gap=Math.hypot(a,b);
  if(gap>18){
    g.beginPath();g.moveTo(0,0);g.lineTo(a,b);
    g.setLineDash([1,17]);trace();g.setLineDash([]);
  }
  g.beginPath();g.moveTo(a,b);
  for(let i=1;i<path.length;i++)g.lineTo(...path[i]);
  trace();

  let arrow;
  if(gap>36){
    // A clipped route may lie entirely outside the radar. Keep its
    // pointer clear of the directory button in the lower right corner.
    const angle=Math.atan2(a,-b);
    const d=Math.min(gap,Math.cos(angle-player.h-2.24)>.85?45:79);
    arrow=[a*d/gap,b*d/gap,angle];
  }else{
    // Follow the line instead of taking a bearing to the final room.
    // When the arrow would straddle a corner use the outgoing segment.
    let ahead=50;
    for(let i=1;i<path.length;i++){
      const [u,v]=path[i-1],dx=path[i][0]-u,dz=path[i][1]-v;
      const len=Math.hypot(dx,dz);
      if(!len)continue;
      const t=Math.min(1,ahead/len);
      // Two close turns at the court stairs can bring the next leg
      // back under the walker. Keep the last unobscured turn instead.
      const X=u+dx*t,Z=v+dz*t;
      if(arrow&&X*X+Z*Z<31*31&&arrow[0]**2+arrow[1]**2>=31*31)break;
      arrow=[X,Z,Math.atan2(dx,-dz)];
      if(len>=ahead+11)break;
      ahead=Math.max(11,ahead-len);
    }
  }
  g.strokeStyle=edge;g.lineWidth=4;g.fillStyle=gold;
  if(guide.goal){
    g.beginPath();g.arc(x,z,13,0,Math.PI*2);g.fill();g.stroke();
    g.beginPath();g.arc(x,z,4.5,0,Math.PI*2);g.fillStyle=edge;g.fill();
    g.fillStyle=gold;
  }
  if(arrow&&(!guide.goal||Math.hypot(x-arrow[0],z-arrow[1])>29)){
    g.translate(arrow[0],arrow[1]);g.rotate(arrow[2]);
    g.beginPath();g.moveTo(0,-15);g.lineTo(15,11);g.lineTo(0,5);g.lineTo(-15,11);
    g.closePath();g.fill();g.stroke();
  }
  g.restore();
}
