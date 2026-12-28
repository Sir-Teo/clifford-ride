// Southern end of the drive between 倚湖湾 2座 and 3座. References,
// including the photographed car order, in docs/yihu-drive.md.
export const driveCut=(x,z,i)=>i===330&&z>901.9&&z<913.2||
  i===19&&z<919&&z>916&&(x>187.7&&x<210.6||x>212.1&&x<215.79||x>240.1&&x<243.9||x>245.6&&x<268.5);

const old=[
  [2248,9101,419],[2248,9045,419],[2262,8990,314],[1826,9168,-262],
  [2377,9168,-262],[2432,9168,-262],[2765,9169,-262],[2570,9182,-157],
  [2046,9182,-157],[2513,9182,-157],[1934,9182,-157]
];
export function drivePlan(D){
  if(!D.yihuOne||D.yihuDrive||D.roads[330]?.[5]?.join()!=='2279,9199,2279,8701'||
    D.roads[330][1]!==5.5||D.roads[19][1]!==5.5)return D;
  for(const [id,name,a,b] of [[1125,'2座',1874,9130],[1127,'3座',2453,9137]]){
    const t=D.buildings[id];
    if(t?.[3]!==name||t[1]!==30||t[4].length!==54||t[4][0]!==a||t[4][1]!==b)return D;
  }
  const source=old.map(([x,z,s])=>D.items.find(t=>t[0]===x&&t[1]===z&&t[2]===4&&t[3]===s));
  if(source.includes(undefined))return D;
  const bays=D.bays.filter(([x,z,s])=>!old.some(([a,b,c])=>x===a&&z===b&&s===c));
  if(bays.length!==D.bays.length-6)return D;
  const white=[.856,.87,.847],silver=[.471,.52,.532],blue=[.192,.25,.295];
  const cars=[],paint=new Map();
  function car(x,z,hdg,parkModel,c){
    const row=[x,z,4,hdg];
    cars.push(row);paint.set(row,{parkModel,c});
  }
  // Four grass-paver bays on each side. The front bumpers face the alley.
  car(2224,9035,157,3,white);
  car(2225,9062,157,4,[.331,.014,.119]);
  car(2225,9089,157,0,silver);
  car(2224,9116,157,0,blue);
  car(2334,9035,-157,0,blue);
  car(2333,9062,-157,0,[.022,.019,.025]);
  car(2334,9089,-157,0,silver);
  car(2334,9116,-157,0,white);
  // Pull tight to the two shorter forecourts, leaving both ends of the
  // hedge open. No permanent place is inferred from the delivery truck.
  car(2083,9151,-161,1,white);
  car(2477,9154,155,0,silver);
  car(2662,9153,-162,0,white);
  const move=new Map(source.map((row,i)=>[row,cars[i]]));
  const items=D.items.map(row=>{
    if(row[2]===0&&row[0]===2223&&row[1]===9073)return [2190,9090,0,row[3]];
    return move.get(row)??row;
  });
  return {...D,items,bays,yihuDrive:{cars,paint}};
}
