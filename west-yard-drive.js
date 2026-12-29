// Street-facing cut and paved parking aisle. See docs/west-yard-drive.md.
export const westYardMouth=(x,z)=>x>=-1001.2&&x<=-994.5&&z>=-51.86&&z<=-49.65;
export function westYardDrive(x,z){
  if(x< -1001.2||x> -982||z< -52||z> -6.4)return false;
  if(z< -42)return x<=-994.5;
  return x<=-989||z< -17.3||z> -13.7;
}
const edge=x=>-52+(x+1074.8)*.3/140.5;
export const westYardHeight=(x,z)=>.115+.035*Math.min(1,(-49.65-z)/(-49.65-edge(x)));
export function yardEntrance({ground,buf,lin,box,cyl,solid}){
  // Extend to the two complete pavement segments bordering the cut.
  const point=(x,z)=>[x,ground(x,z)+westYardHeight(x,z),z];
  const a=-1001.47,b=-993.96;
  buf('pave',a,-51).quad(point(a,edge(a)),point(a,-49.65),point(b,-49.65),point(b,edge(b)),
    [0,1,0],[[0,0],[0,.73],[2.5,.73],[2.5,0]],lin('#ddd7c8'));
  const z=-45,x=-994.85,y=ground(x,z)+.115;
  box('metal',x,y-.04,z,.36,1.19,.43,'#7d8381');
  box('plain',x,y,z-.22,.15,1.12,.022,'#e06543');
  box('metal',x,y+1.15,z,.4,.045,.47,'#404446');
  solid(x,z,.36,.43);
  // The photographed arm is down. Keep it fixed open for the player.
  for(let i=0;i<9;i++)box('plain',x-.18-.08*(i+.5),y+.95+.45*i,z,
    .095,.46,.075,i%2?'#c94836':'#f2eee2',0,0,Math.atan2(.08,.45));
  for(const X of [-1000.9,-1000.12]){
    const base=ground(X,z)+.115;
    cyl('metal',X,base-.03,z,.063,1.03,'#eeb739',8);
    for(const h of [.04,.51,.91])cyl('metal',X,base+h,z,.065,h===.04?.34:.09,'#333337',8);
    solid(X,z,.126,.126);
  }
}
