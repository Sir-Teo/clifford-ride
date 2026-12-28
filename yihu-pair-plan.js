// The second alley along 倚湖路, between 6 and 7. See docs/yihu-pair.md.
const original=[
  [2931,9169,-262],[2985,9169,-262],[3040,9169,-262],[3095,9169,52],[3149,9169,52],
  [3448,9182,-157],[3750,9169,-262],[3943,9169,-262],[3823,8992,-314],[3612,9170,-157],
  [3809,8910,-209],[3809,8856,-209],[3809,8802,-209]
];
export const pairCut=(x,z,i)=>i===331&&z>903.96&&z<915.45||
  i===19&&(z>916&&z<918&&(x>293.8&&x<317.29||x>343.96&&x<376.1||x>391.64&&x<397.17)||
  z>922.1&&z<923.3&&x>382.77&&x<390.14);

export function pairPlan(D){
  if(!D.yihuDrive||D.yihuDrive.pair||D.roads[331]?.[5]?.join()!=='3840,9199,3840,8702'||
    D.roads[331][1]!==5.5||D.roads[5][1]!==9)return D;
  for(const [i,name,count,start] of [[1126,'5座',52,'2939,9098,3172,9097'],[1128,'6座',54,'3440,9130,3673,9128']]){
    const b=D.buildings[i];
    if(b?.[3]!==name||b[1]!==30||b[4].length!==count||b[4].slice(0,4).join()!==start)return D;
  }
  const source=original.map(([x,z,s])=>D.items.find(t=>t[0]===x&&t[1]===z&&t[2]===4&&t[3]===s));
  const bays=D.bays.filter(([x,z])=>!original.some(([a,b])=>x===a&&z===b));
  if(source.includes(undefined)||bays.length!==D.bays.length-10)return D;
  const cars=[],paint=new Map(D.yihuDrive.paint);
  function car(x,z,yaw,parkModel,c){
    const row=[x,z,4,yaw];
    cars.push(row);paint.set(row,{parkModel,c});
  }
  const white=[.865,.877,.853],silver=[.486,.523,.531];
  // Both banks in camera order from the north. One silver sedan shows its boot.
  car(3785,9056,157,0,white);
  car(3785,9083,157,0,silver);
  car(3785,9110,-157,0,silver);
  car(3785,9137,157,0,silver);
  car(3895,9056,-157,0,[.024,.021,.025]);
  car(3895,9083,-157,0,[.421,.023,.012]);
  car(3895,9110,-157,2,white);
  car(3895,9137,-157,0,[.612,.555,.421]);
  // Keep the 6座 stop clear of the island and the central driving line.
  car(3632,9152,157,0,[.077,.088,.104]);
  car(3687,9151,-157,1,white);
  car(3743,9138,0,1,white);
  car(3865,9264,314,4,white);
  car(3942,9138,0,2,[.035,.083,.296]);
  const move=new Map(source.map((row,i)=>[row,cars[i]]));
  const replace=row=>move.get(row)??row;
  const items=D.items.map(row=>{
    if(row[2]===0&&row[0]===3771&&row[1]===9082)return [3736,9074,0,row[3]];
    if(row[2]===1&&row[0]===3903&&row[1]===9159)return [3913,9159,1,row[3]];
    return replace(row);
  });
  return {...D,bays,items,yihuParallel:D.yihuParallel.map(replace),yihuDrive:{...D.yihuDrive,paint,pair:{cars}}};
}
