// 倚湖湾 7–9 and the drive between 8 and 9. See docs/yihu-east.md.
export const eastTower=bi=>bi>=1135&&bi<=1137;
export const sevenRing=[[430.08,905.91],[430.08,913.33],[455.6,913.33],[455.6,905.91]];
export function sevenRoof(ground){
  const y=ground(442.84,913.33);
  return {p:sevenRing,lo:y-1.47,top:y+4.36,st:4,floors:1,name:''};
}

const original=[
  [4303,9172,-157],[4136,9172,-157],[4080,9172,-157],[3998,9172,-157],
  [4440,9169,-262],[4495,9169,-262],[4550,9169,-262],[4660,9170,52],
  [4714,9170,-262],[4823,9170,52],[4903,9170,-262],[5122,9170,-262],
  [5231,9170,-262],[5286,9170,-262],[5339,9170,-259],[5394,9168,-259],
  [5451,9180,-154],[5505,9165,-259],[5560,9163,-259],
  [4982,8850,209],[4982,8987,-105],[4982,9043,-105]
];
export function eastTowerPlan(D){
  if(!D.yihuService||D.yihuEast||D.roads[623]?.[5]?.join()!=='5013,8702,5013,9200'||
    D.roads[623][1]!==5.5||D.roads[5]?.[1]!==9)return D;
  for(const [i,name,pos] of [[1135,'7座','4023,9147,4288,9139'],[1136,'8座','4565,9108,4830,9099'],
    [1137,'9座','5199,9127,5463,9118']]){
    const b=D.buildings[i];
    if(b?.[3]!==name||b[1]!==30||b[4].length!==52||b[4].slice(26,30).join()!==pos)return D;
  }
  const src=original.map(([x,z,a])=>D.items.find(t=>t[2]===4&&t[0]===x&&t[1]===z&&t[3]===a));
  const bays=D.bays.filter(([x,z])=>!original.some(([u,v])=>x===u&&z===v));
  if(src.includes(undefined)||D.bays.length-bays.length!==17)return D;
  const cars=[],paint=new Map(D.yihuDrive.paint);
  const white=[.836,.839,.823],grey=[.162,.166,.186],silver=[.517,.508,.486],
    black=[.023,.022,.029],red=[.52,.014,.018],sand=[.536,.394,.265];
  function car(x,z,a,parkModel,c){
    const t=[x,z,4,a];cars.push(t);paint.set(t,{parkModel,c});
  }
  // The first four parallel positions replace the original four. Keep
  // the line through the middle open for the rider and moving traffic.
  car(4268,9158,157,2,grey);
  car(4216,9159,-157,1,white);
  car(4094,9160,157,2,white);
  car(3996,9159,157,4,white);
  car(4615,9160,-157,0,black);
  car(4781,9160,157,2,black);
  car(4852,9158,-157,0,red);
  car(4891,9137,0,2,white);
  car(4919,9137,0,2,[.11,.046,.039]);
  // Two rows facing one another on grass pavers in the alley.
  for(const [i,c] of [black,white,grey,black].entries())car(5068,9038+i*28,-157,i===0?1:0,c);
  for(const [i,c] of [sand,red,grey].entries())car(4958,9053+i*28,i===0?157:-157,i===0?2:0,c);
  for(const [i,c] of [white,silver,sand].entries())car(5055,8790+i*58,314,i===0?0:1,c);
  car(4958,9160,-157,1,[.038,.204,.494]);
  car(5139,9133,0,2,grey);
  car(5167,9133,0,2,black);
  car(5500,9132,0,0,silver);
  car(5528,9132,0,1,grey);
  // The booth and short row against the trees face north onto 倚湖路.
  for(const [i,c] of [white,white,grey,black].entries())car(5099+i*28,9259,314,i===0?4:0,c);
  car(5294,9259,314,0,silver);
  // Three vehicles opposite the white tiled front and a single black
  // saloon near 9. Leave the remaining grass cells open.
  car(4370,9258,314,1,silver);
  car(4482,9258,314,2,white);
  car(4510,9258,314,0,[.105,.023,.037]);
  car(5350,9259,314,0,black);
  const replace=new Map(src.map((row,i)=>[row,cars[i]]));
  const move=t=>replace.get(t)??t;
  const items=D.items.map(move).concat(cars.slice(src.length));
  return {...D,items,bays,yihuEast:{cars},yihuParallel:D.yihuParallel.map(move),yihuDrive:{...D.yihuDrive,paint}};
}

export const eastCut=(x,z,i)=>i===19&&(x>397&&x<555.9&&z<918.3&&z>915||
  (x>502.78&&x<547.59||x>430&&x<455.4)&&z>922&&z<923.7)||i===623&&(z>901.55&&z<915.27||x>502&&z>=875.84&&z<893.62);
export function eastClear({x,z,k}){
  if(k>2)return false;
  return x>397&&x<556&&z>903.43&&z<918.65||
    x>490&&x<513&&z>875&&z<904||(x>502.75&&x<547.9||x>429.2&&x<456)&&z>922.1&&z<931;
}
export const eastEdge=x=>917.274-Math.max(0,x-532.9)*.0284;
export const yards=[
  [397,430.08,914.13],[430.08,455.6,913.25],[455.6,488.42,909.83],
  [488.42,495,910.96],[495,498.57,914.1],
  [504.03,511.29,914.02],[511.29,518.45,909.85],[518.45,547.73,911.69],[547.73,555.9,909.71]
];
export const lots=[[501.89,547.6,922.743,929.354],[430,455.2,922.604,929.13],[493,498.57,903.64,912.09],
  [504.03,509.57,902.43,913.65],[504.03,507.13,876.13,893.58]];
export function eastLift(x,z){
  if(x<397||x>556||z<875||z>930)return 0;
  if(z>909&&z<=eastEdge(x)&&yards.some(([a,b,c])=>x>=a&&x<=b&&z>=c)||
    lots.some(([a,b,c,d])=>x>=a&&x<=b&&z>=c&&z<=d))return .12;
  return 0;
}
