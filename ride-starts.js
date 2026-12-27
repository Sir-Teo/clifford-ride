// Existing street bookmarks store a starting location and heading in world
// coordinates. Resolve building clearances at placement time, as for map taps.
const starts={
  '#northbank':[413.55,377.8,3.06],
  '#southcourt':[329.7,835.55,Math.PI/2],
  '#westbank':[243.85,762.61,1.710],
  '#lakeplaza':[584.63,823.28,-Math.PI/4],
  '#lakepier':[568.02,801.21,-Math.PI/4],
  '#lakewalk':[275.79,738.91,1.99],
  '#parkride':[120.48,-329.7,Math.PI],
  '#maingate':[-154.4,-571.6,3.135],
  '#metrob':[770.12,-973.32,1.9368],
  '#turn18':[218.28,-519.07,-1.5744],
  '#ride18':[157.986048,-519.371766,1.567187],
  // #fuhua already looks over the C区 terraces. Aim this ride down
  // the inner through lane and clear both pedestrian refuges.
  '#fuhuaride':[593.68,-946,3.111],
  '#fuyi':[-497.074706,-750.031666,3.139356],
  '#jinshan':[734.88,-1357.44,.301],
  '#hongfutunnel':[356,-601.6,1.54636],
  '#wonderland':[462.197349,-612.315325,-1.578026],
  '#terminal':[750.893611,-887.251373,1.931633],
  '#club':[617.623649,-873.092641,3.136648],
  '#mingwang':[843.066976,-756.80506,-2.770489],
  '#busyard':[243.875159,-912.842426,1.428899],
  '#office':[739.523759,-903.970709,-1.399232],
  '#yardride':[305,-91.2,Math.PI],
  '#schoolcourt':[290,-152.45,Math.PI/2],
  '#academy':[237.794469,-393.30529,-3.139378],
  '#xueyuan':[238.16093,-571.304565,-3.139536],
  '#xueyuannorth':[242.75,-563.5,.002056],
  '#hospitalcrossing':[-182.766082,-875.343349,2.226],
  '#hospital':[-439.370538,-768.334604,1.567275],
  '#hujing1':[-371.998222,851.408045,1.569857],
  '#yard':[223.18,-939.5,3.141593],
  '#xiaofeng':[-771.480159,813.588205,1.951194],
  '#kindergate':[686.55,713.43,1.0417],
  '#playride':[699.48,712.83,1.7574],
  '#lakeside':[702.794565,894.364539,0.835584],
  '#crescent':[-1049.254566,606.935946,-0.556215],
  '#estates':[-799.707765,65.605003,0.010968],
  '#culture':[775.294366,-373.247266,-1.573945],
  '#yuxiu':[-934.713901,279.149438,-0.675605],
  '#station':[-462.898406,851.493424,1.569857],
  '#mingdu':[-846.820187,-107.926528,0.806014],
  '#huoli':[224.994859,-793.493726,3.127517],
  '#yuxian':[949.203052,132.909075,1.567599],
  '#breeze':[-996.86978,688.381314,-0.632984],
  '#yihu':[731.257409,796.46155,2.735851],
  '#tianhu':[1283.782827,201.058362,-1.97431],
  '#equ':[149.597715,218.416492,1.572858],
  '#aqu':[863.103908,-329.52371,1.567205],
  '#bqu':[611.703404,-328.731402,1.567657],
  '#cqu':[422.803483,-205.725633,1.567593],
  '#hujing':[-114.898628,513.689974,1.569543],
  '#shanquan':[-1123.7,380.8,-1.570796],
  '#yueming':[-967.690995,654.429948,0.098777],
  '#haiqing':[-623.80158,308.288141,0.63783],
  '#yuzhengride':[-1202.771874,-39.030626,-1.552468],
  '#kangyi':[-330.096159,649.324132,1.563838],
  '#kornville':[-826.90806,388.86596,2.960893],
  '#hupangap':[143,607.7,Math.PI/2],
  '#haojingsouth':[163.16,465,Math.PI-.000768],
  '#yihugardens':[178,921.01,Math.PI/2+.0013],
  '#haojing':[165.681497,845.999093,-0.000768],
  '#ride9':[152.103974,-123.34577,1.567164],
};

export function rideStart(hash){
  if(!Object.prototype.hasOwnProperty.call(starts,hash))return null;
  const [x,z,h]=starts[hash];
  return {x,z,h};
}

// Within each neighbourhood the rider starts facing the named approach.
// Keep these separate from the overview pins, which snap to a nearby road.
export const districts=[
  ['Gardens and villas','花园与别墅',[
    ['parkride','Qianse Garden · Tortoise and rabbit','千色园 · 龟兔竞赛场'],
    ['ride18','Lüyi 18th Street','绿怡花园十八街'],
    ['turn18','Lüyi 18th Street · From the turn','绿怡花园十八街 · 东端转角'],
    ['ride9','Lüyi 9th Street','绿怡花园九街'],
    ['aqu','Zone A · 8th Street','A区 · 福华八街'],
    ['bqu','Zone B · 8th Street','B区 · 福华八街'],
    ['cqu','Zone C · 11th Street','C区 · 福华十一街'],
    ['equ','Zone E · 22nd Road','E区 · 翠湖二十二路'],
    ['kornville','Kornville','康怡雅园']
  ]],
  ['Northern entrances','北区出入口',[
    ['maingate','Main gate','祈福大道正门'],
    ['hospitalcrossing','Hospital crossing','钟屏岔道路口'],
    ['hospital','Hospital drive','祈福医院'],
    ['fuyi','Fuyi Road','福怡路'],
    ['fuhuaride','Fuhua Road · Yingfu junction','福华路 · 迎福路口'],
    ['metrob','Shiguanglu · Exit B','市广路站B口'],
    ['hongfutunnel','Hongfu Tunnel','鸿福隧道'],
    ['jinshan','Jinshan Avenue West','金山大道西'],
    ['terminal','Transport centre','祈福交通中心'],
    ['office','Clifford Group Centre','祈福集团中心'],
    ['club','Water park','祈福水上世界']
  ]],
  ['Shops and plazas','商场与广场',[
    ['wonderland','Clifford Wonderland mall','祈福缤纷世界'],
    ['mingwang','Mingwang shopping street','祈福名望天下'],
    ['busyard','Former bus terminal','原祈福巴士总站'],
    ['yard','Vehicle depot','车场'],
    ['huoli','Huoli Garden','活力花园'],
    ['mingdu','Mingdu gateway','祈福名都']
  ]],
  ['Schools and sport','学校与运动场',[
    ['academy','Clifford School','祈福英语实验学校'],
    ['schoolcourt','Clifford School · Circular lawn','祈福英语实验学校 · 圆形草坪'],
    ['yardride','Lower Elementary · Play yard','小学低年级部 · 内院'],
    ['xueyuan','Xueyuan Road southbound','学院路南行'],
    ['xueyuannorth','Xueyuan Road northbound','学院路北行'],
    ['culture','Cultural Club courts','文化会所球场'],
    ['estates','Clifford Estates School','祈福新村学校'],
    ['yuxiu','Yuxiu Primary School','毓秀小学'],
    ['yuzhengride','Yuzheng Primary School','毓正小学'],
    ['yuxian','Yuxian School approach','福华二十街 · 毓贤学校']
  ]],
  ['Western hills','西部山坡',[
    ['shanquan','Spring Garden','山泉居'],
    ['yueming','Yueming','月明轩'],
    ['haiqing','Haiqing','海晴居'],
    ['kangyi','Kangyi 3rd Street','康怡三街'],
    ['xiaofeng','Xiaofeng hillside','晓峰园'],
    ['breeze','The Breeze','迎风阁'],
    ['crescent','West crescent','西侧弧形楼']
  ]],
  ['Around the lake','湖畔街区',[
    ['northbank','Clifford Lake · North entrance','祈福湖 · 北岸入口'],
    ['southcourt','Clifford Lake · South court','祈福湖 · 南岸球场'],
    ['westbank','Clifford Lake · West entrance','祈福湖 · 西岸入口'],
    ['lakeplaza','Clifford Lake · Reflecting pool','祈福湖 · 水池广场'],
    ['lakepier','Clifford Lake · Jetty','祈福湖 · 游船码头'],
    ['lakewalk','Clifford Lake · West lookout','祈福湖 · 西岸凉亭'],
    ['hujing','Lake View · 12th Street','湖景十二街'],
    ['hujing1','Lake View · 1st Street','湖景一街'],
    ['station','Fire station','祈福消防救援站'],
    ['haojing','Haojing West Road','豪景西路'],
    ['hupangap','Hupan · Cross path','湖畔豪庭 · 宅间小径'],
    ['haojingsouth','Haojing · Southbound','豪景西路 · 南行'],
    ['lakeside','Lakeside kindergarten','祈福倚湖湾幼儿园'],
    ['kindergate','Lakeside · School gate','倚湖湾 · 园门'],
    ['playride','Lakeside · Play court','倚湖湾 · 幼儿园操场'],
    ['yihu','Yihu Road','倚湖路'],
    ['yihugardens','Yihu · Low-rise gardens','倚湖路 · 花园洋房'],
    ['tianhu','Tianhu 1st Street','祈福天湖一街']
  ]]
];
