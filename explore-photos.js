// Camera eyes in game metres, including the first frame of the phone pan.
// The map can offer these without importing a renderer or any site geometry.
// The two unlocated photos have illustrative settings in the model only.
export const photoStops=[
  {photo:'#lakeview',x:280,z:739.6,en:'Lake and towers',zh:'湖畔 · 倚湖湾',
    start:'#lakewalk',alias:'Photo 1 照片1 Lakeside Clifford Lake 祈福湖',pr:3},
  {photo:'#hedgewalk',x:-69.45,z:-551.653,en:'Hedge walk',zh:'绿篱小径',
    road:'绿怡十七街',alias:'Photo 2 照片2',approximate:true,pr:3},
  {photo:'#laundry',x:-48.619,z:-461.643,en:'Laundry balconies',zh:'晾衣阳台',
    road:'绿怡十六街',alias:'Photo 3 照片3',approximate:true,pr:3},
  {photo:'#tortoise',x:112.986,z:-508.463,en:'Qianse · Tortoise and rabbit',zh:'千色园 · 龟兔雕塑',
    start:'#parkride',alias:'Photo 4 照片4 Qianse Garden 龟兔赛跑',pr:3},
  {photo:'#brickwalk',x:120,z:-336,en:'Qianse · Brick path',zh:'千色园 · 林荫砖径',
    start:'#brickride',alias:'Photo 5 照片5 Qianse Garden Brick walk 砖路',pr:3},
  {photo:'#pan18',x:218.386,z:-519.718,en:'18th Street · Panorama',zh:'十八街 · 全景转拍',
    start:'#turn18',alias:'Video 6 影片6 34395.mov 绿怡花园十八街 视频',pr:3},
  {photo:'#garden',x:206.36,z:-508.68,en:'Balcony · 学院路',zh:'阳台 · 学院路',
    start:'#turn18',alias:'Photo 7 照片7 Balcony Xueyuan Road No. 2 balcony 绿怡花园十八街'},
  {photo:'#no2',x:215.814,z:-518.22,en:'Street · No. 2',zh:'十八街 · 2号门前',
    start:'#turn18',alias:'Photo 8 照片8 No. 2 gate 绿怡花园十八街2号',pr:3},
  {photo:'#portico',x:211.345,z:-512.662,en:'Courtyard · Entrance',zh:'庭院 · 正门',
    start:'#turn18',alias:'Photo 9 照片9 No. 2 front door 门廊 大门 绿怡花园十八街'},
  {photo:'#terrace',x:206.75,z:-507.66,en:'Balcony · Gate',zh:'阳台 · 庭院门',
    start:'#turn18',alias:'No. 2 terrace 绿怡花园十八街'},
  {photo:'#street18',x:218.28,z:-519.07,en:'Street · Looking west',zh:'十八街 · 向西望',
    start:'#turn18',alias:'绿怡花园十八街'},
  {photo:'#canopies',x:218.28,z:-519.07,en:'Street · Verandas',zh:'十八街 · 对面露台',
    start:'#turn18',alias:'绿怡花园十八街'}
];

// The gallery stores the camera target, which can be across a road or out
// over the water. Pin the default eye in map coordinates to the millimetre.
export function mapEye({x,z,d,yaw,p}){
  const radius=d*Math.cos(p);
  return {x:Math.round((x+radius*Math.sin(yaw))*1000)/1000,
    z:Math.round((z+radius*Math.cos(yaw))*1000)/1000};
}
