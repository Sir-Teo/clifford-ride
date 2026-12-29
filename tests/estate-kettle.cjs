// From the east arm onto the dirt track, through each gap in
// the planting, then out past the same parking rows on 青怡六街.
const walk=require('./check-walk.cjs');
const point=(i,r=19.53,view=false)=>{
  const a=i*Math.PI/48;
  return [-314.5+r*Math.cos(a),-242.45+r*Math.sin(a),view];
};
const path=[[-279.5,-242.9],[-286.25,-242.45,true],point(0)];
for(let i=1;i<=96;i++){
  path.push(point(i));
  if([3,43,71].includes(i))path.push(point(i,15.85,true),point(i));
}
path.push([-286.25,-242.45],[-279.5,-242.9,true]);
walk({start:[-276.08723,-244.8872,-1.989],path,min:177,max:182});
