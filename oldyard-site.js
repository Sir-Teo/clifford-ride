// West side of 祈福广场. Game coordinates are metres east and south.
// 2019, 2021, 2022 and 2025 aerials and calibration in docs/oldyard.md.
const hash=p=>p?.reduce((v,n)=>Math.imul(v,31)+n|0,0);
const roads=[[538,7,5.5,-679056298],[286,3,6,-1141212737],[726,6,7.6,-519369380],
  [333,5,7.6,-1788448056],[724,5,7.6,-1332698807]];
export function oldYardModel(d){
  const suite=d.buildings?.[5770];
  const source=suite&&suite===d.suitesSite?.block?d.suitesSite.source:suite;
  if(d.oldYard!==undefined||!roads.every(([id,c,w,h])=>{
    const r=d.roads?.[id];
    return r?.[0]===c&&r[1]===w&&r[3]===1&&hash(r[5])===h;
  })||hash(d.buildings?.[925]?.[4])!==597464815||
     hash(source?.[4])!==2046997760)return d;
  return {...d,oldYard:true};
}

// Centre lines at roof level. The eastern ends meet a single transverse
// gallery. The first deck projects north over part of the approach road.
export const platforms=[
  [[283.7,-952.4],[369.4,-975.4],8.1],
  [[263.6,-934.4],[373.6,-960.9],5.25],
  [[268.3,-911.5],[381.7,-939.6],4.95]
];
export const gallery=[[368.6,-976],[372.1,-970.9],[382.5,-936],[377.4,-922.4],[368.4,-918.9]];
export const galleryWidth=5.9;
export const deck=26.45;
export function frame([x,z],[X,Z]){
  const L=Math.hypot(X-x,Z-z),c=(X-x)/L,s=(Z-z)/L;
  return {L,c,s,yaw:Math.atan2(-s,c),xy:(u,v)=>[x+u*c-v*s,z+u*s+v*c]};
}
export const platformRings=platforms.map(([a,b,w])=>{
  const {L,xy}=frame(a,b);
  return [xy(0,-w/2),xy(L,-w/2),xy(L,w/2),xy(0,w/2)];
});

// The green bands sit outside the platform piers. The roof's small
// planted edge has its own low geometry so it cannot block the road below.
export const yardTrees=[];
for(const [row,[a,b,w]]of platforms.entries()){
  if(row===1)continue;
  const {L,xy}=frame(a,b);
  for(let i=0;i<L-8;i+=1.59){
    const [x,z]=xy(i+2,w/2+1.53);
    yardTrees.push({x,z,s:1.05+(i%3)*.068,k:2});
  }
  for(let i=0;i<L-9;i+=6.7){
    const [x,z]=xy(i+3.5,w/2+1.77);
    yardTrees.push({x,z,s:(row===0?.78:.88)+.06*Math.sin(i),k:row===0&&i%2<1?1:0});
  }
}

export function yardLook(hash){
  switch(hash){
    case '#platforms':return {x:329,z:-945,d:142,yaw:-1.89,p:.757,focus:4};
    case '#square':return {x:421,z:-924,d:44,yaw:-2.32,p:.255,focus:7};
  }
}
