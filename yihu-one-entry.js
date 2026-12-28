// The south lobby of 倚湖湾 1座 shares the existing tower plate atlas.
// Its number is on the left pier. The separate garden crest has no text.
export function oneDoor(e,box,buf,uv){
  const {x,z,dx,dz,base:y,name}=e,angle=Math.atan2(-dz,dx);
  const p=(s,h,d)=>[x+dx*s-dz*d,y+h,z+dz*s+dx*d];
  const b=(m,s,h,d,w,H,D,c)=>box(m,...p(s,h,d),w,H,D,c,angle);
  // Three broad treads and a darker threshold under the recessed doors.
  for(let i=0;i<3;i++){
    const d=1.98-i*.33;
    b('plain',0,-.54,d/2,6.56,.54+i*.105,d,i===2?'#ae9582':'#837261');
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
  buf('blockNumber',x,z).quad(p(-4.028,1.84,2.066),p(-3.408,1.84,2.066),
    p(-3.408,2.15,2.066),p(-4.028,2.15,2.066),[-dz,0,dx],uv.get(name),[1,1,1]);
}
