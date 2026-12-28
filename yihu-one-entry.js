// Southern lobbies of 倚湖湾 1–12. Recess the broad treads on the
// narrow forecourts so the bottom riser meets the mapped footprint.
export const doorInset=e=>e.yihuDrive&&e.yihuDrive!==1126?1.78:0;
export function oneDoor(e,box,buf,uv){
  const {x,z,dx,dz,name}=e,angle=Math.atan2(-dz,dx);
  const inset=doorInset(e),y=e.yihuDrive?e.y+.104:e.base;
  const p=(s,h,d)=>[x+dx*s-dz*(d-inset),y+h,z+dz*s+dx*(d-inset)];
  const b=(m,s,h,d,w,H,D,c)=>box(m,...p(s,h,d),w,H,D,c,angle);
  // Three broad treads and a darker threshold under the recessed doors.
  for(let i=0;i<3;i++){
    const d=1.98-i*.33;
    const rise=e.yihuDrive>=1132?1.022:.54;
    b('plain',0,-rise,d/2,6.56,rise+i*.105,d,i===2?'#ae9582':'#837261');
    b('metal',0,i*.105-.041,d,6.56,.032,.039,'#634e40');
  }
  b('plain',0,.216,.711,2.63,.018,.936,'#762e25');
  for(const s of [-1,1]){
    b('lobbyGlass',s*.58,.21,.047,1.12,2.51,.086,'#89a4a3');
    b('foyer',s*2.03,.21,.029,1.712,2.51,.055,'#445758');
    for(const j of [1.16,2.94])b('metal',s*j,.21,.122,.089,2.54,.12,'#a7824e');
    b('metal',s*.12,1.04,.171,.039,1.05,.072,'#d6b679');
    b('metal',s*2.105,.21,.091,.057,2.54,.076,'#655340');
  }
  b('metal',0,2.684,.096,6.04,.102,.143,'#ab8d5f');
  b('metal',0,.21,.115,.046,2.53,.082,'#584634');
  // Only the number on the outside island is legible at 8 and 9.
  if(e.yihuDrive===1136||e.yihuDrive===1137)return;
  if(e.yihuDrive===1126||e.yihuDrive===1128||e.yihuDrive===1135){
    // The C at 7 is on the other side from A and B at 5 and 6.
    const d=inset+.066,u=e.yihuDrive===1135?-6.52:6.52;
    b('metal',u,2.047,d-.036,.533,.533,.054,'#928571');
    buf('blockNumber',x,z).quad(p(u-.244,2.07,d),p(u+.244,2.07,d),
      p(u+.244,2.558,d),p(u-.244,2.558,d),[-dz,0,dx],uv.get('倚湖湾'+parseInt(name)),[1,1,1]);
    return;
  }
  b('metal',-3.718,1.748,2.06,.477,.477,.034,'#706b59');
  buf('blockNumber',x,z).quad(p(-3.935,1.77,2.08),p(-3.501,1.77,2.08),
    p(-3.501,2.204,2.08),p(-3.935,2.204,2.08),[-dz,0,dx],uv.get('倚湖湾'+parseInt(name)),[1,1,1]);
}
