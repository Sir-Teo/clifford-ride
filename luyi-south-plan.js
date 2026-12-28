// 绿怡南路. The west pair has a narrower upper room, the middle three
// pairs have a single long face and the east two project over a step.
// Match both sides of each stair and the original ground floor doors.
const stairs=[
  [-51.4,457,460],[-27.2,481,485],[-5,483,487],[17.2,486,479],[52.3,489,494],[80.8,495,496]
];
// source index, wall next to stair, projecting room, door, ordered ring
const faces=new Map([
  [457,[6,4,4,'-514,668,-600,668,-600,707,-591,707,-591,737,-547,737,-547,723,-514,723']],
  [460,[0,2,2,'-514,723,-482,723,-482,736,-438,736,-438,706,-429,706,-429,667,-514,668']],
  [481,[5,-1,5,'-272,743,-272,675,-383,675,-383,717,-371,717,-371,744']],
  [485,[1,-1,1,'-272,675,-272,743,-172,743,-172,716,-161,716,-161,674']],
  [483,[5,-1,5,'-50,743,-50,674,-161,674,-161,716,-149,716,-149,743']],
  [487,[1,-1,1,'-50,674,-50,743,50,742,49,715,61,715,61,673']],
  [486,[5,-1,5,'172,742,172,673,61,673,61,715,72,715,72,742']],
  [479,[1,-1,1,'172,673,172,742,271,741,271,714,283,714,282,673']],
  [489,[5,3,3,'523,724,523,674,380,674,380,743,453,742,453,724']],
  [494,[1,3,3,'523,674,523,724,593,723,593,742,666,742,665,673']],
  [495,[4,2,2,'808,672,665,673,666,742,738,741,738,723,808,722']],
  [496,[0,2,0,'808,722,879,722,879,741,951,740,951,672,808,672']]
]);

function fit(data,plans,id,x,side){
  const b=data.buildings[id],t=plans.get(b),[inner,outer,door,key]=faces.get(id);
  if(t?.roadIndex!==4||t.door?.edge!==door||b[4].join()!==key||
    t.edges[inner].kind!=='front'||(outer>=0&&t.edges[outer].kind!=='front'))return;
  const edge=i=>{
    const j=2*((i+(side<0?1:0))%t.edges.length);
    const {dx,dz,length}=t.edges[i];
    return {x:b[4][j]/10,z:b[4][j+1]/10,dx,dz,nx:-dz,nz:dx,length};
  };
  const e=edge(inner),wing=outer<0?null:edge(outer);
  if(e.x!==x||e.dx<.99||wing&&wing.dx<.99)return;
  return {t,plan:{id,x,side,e,inner,outer,wing,base:t.base}};
}
export function southPlans(data,plans){
  if(data.roads[4]?.[4]!=='绿怡南路'||data.roads[4][5]?.slice(0,4).join()!=='-916,890,1154,892')return;
  for(const [x,w,e] of stairs){
    const a=fit(data,plans,w,x,-1),b=fit(data,plans,e,x,1);
    if(!a||!b)continue;
    a.t.south=a.plan;
    b.t.south=b.plan;
  }
}

export function southWall(t,i){
  const p=t?.south;
  return !!p&&(p.inner===i||p.outer===i&&i!==t.eastEnd?.front);
}
