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
  // Visit the six survey positions on foot as well as the gap centres.
  if(i===3)path.push([-293.8,-238.3],[-291,-238.2],point(i),[-299,-239,true],point(i));
  if(i===5)path.push([-295.5,-235.74],point(i));
  if(i===7)path.push([-293.83,-232.37],point(i));
  if(i===71)path.push([-315.9,-264],point(i));
  if([43,71].includes(i))path.push(point(i,15.85,true),point(i));
}
path.push([-286.25,-242.45],[-279.5,-242.9,true]);
walk({start:[-276.08723,-244.8872,-1.989],path,min:199,max:204});
