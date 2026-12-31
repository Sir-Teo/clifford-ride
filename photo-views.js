// Direct cuts between the supplied reference viewpoints. These view names
// describe the subjects, avoiding a street attribution for unlocated photos.
import {lakeLook} from './lake-view.js';
import {parkLook} from './park-walk.js';
import {hedgeLook} from './hedge-walk.js';
import {laundryLook} from './laundry-view.js';

export const gardenNames={
  '#garden':['Balcony · 学院路','阳台 · 学院路'],
  '#terrace':['Balcony · Gate','阳台 · 庭院门'],
  '#no2':['Street · No. 2','十八街 · 2号门前'],
  '#pan18':['18th Street · Panorama','十八街 · 全景转拍'],
  '#street18':['Street · Looking west','十八街 · 向西望'],
  '#canopies':['Street · Verandas','十八街 · 对面露台'],
  '#portico':['Courtyard · Entrance','庭院 · 正门']
};

export const photoNames={
  '#lakeview':['Lake and towers','湖畔 · 倚湖湾'],
  '#hedgewalk':['Hedge walk','绿篱小径'],
  '#laundry':['Laundry balconies','晾衣阳台'],
  '#tortoise':['Qianse · Tortoise and rabbit','千色园 · 龟兔雕塑'],
  '#brickwalk':['Qianse · Brick path','千色园 · 林荫砖径']
};
export const photoLook=(hash,ground)=>lakeLook(hash,ground)||hedgeLook(hash,ground)||
  laundryLook(hash,ground)||parkLook(hash,ground);

export function cloudCover(hash){
  if(hash==='#lakeview'||hash==='#hedgewalk')return 1;
  if(hash==='#lakelookout'||hash==='#sails')return .8;
  if(hash==='#landingarches'||hash==='#pierwalk')return .48;
  if(hash==='#jinshansigns')return .75;
  if(hash==='#schoolarch'||hash==='#splashpool'||hash==='#lowgardens')return .53;
  if(hash==='#courtyardplay'||hash==='#lobbydoors')return .69;
  if(hash==='#tortoise')return .55;
  if(hash==='#rise2019')return .84;
  if(hash==='#grad2019'||hash==='#plaza2019')return .52;
  if(hash==='#brickwalk')return .37;
  return 0;
}

// Daylight differences between the other five photographs. Dense humid
// air is most apparent between the uphill row of cars and its skyline.
// The walk and the clearing are both under the trees, with more sky
// reaching the paving between the two figures. All distances are metres.
export const photoDaylight={
  '#buses2022':{exposure:1.14,saturation:.93,lift:[.016,.017,.019],haze:.0023},
  '#rise2019':{exposure:1.1,saturation:.86,lift:[.009,.009,.01]},
  '#grad2019':{exposure:1.16,saturation:.86,lift:[.011,.012,.013]},
  '#lakeview':{exposure:.94,saturation:.95,lift:[.005,.006,.007]},
  '#hedgewalk':{exposure:1.035,saturation:.93,lift:[.016,.017,.024],haze:.0055},
  '#laundry':{exposure:1.025,saturation:.91,lift:[.007,.011,.016],haze:.00048},
  '#tortoise':{exposure:1.09,saturation:.96,lift:[.011,.016,.024],haze:.0043},
  '#brickwalk':{exposure:1.21,saturation:.87,lift:[.013,.019,.027],haze:.0042}
};

// Northern street photographs. Each observation has a nearby bicycle
// start so exiting a doorway view never lands in glass or on the divider.
const northernLandmarks={
  '#outergate':['Main gate · Arrival','祈福大道 · 正门外','#maingate'],
  '#innergate':['Main gate · Garden side','祈福大道 · 正门内','#maingate'],
  '#exitb':['Shiguanglu · Station steps','市广路站 · B口台阶','#metrob'],
  '#boarding':['Terminal · Front doors','祈福交通中心 · 正门','#terminal'],
  '#trafficbridge':['Terminal · Gallery','祈福交通中心 · 连廊','#terminal'],
  '#southhotel':['Hotel · South doorway','祈福酒店 · 南门','#office'],
  '#leaf':['Group Centre · Fountain','祈福集团中心 · 喷泉','#office'],
  '#officelink':['Yingfu Road · Footbridge','迎福路 · 天桥','#office'],
  '#convention':['Convention centre','祈福会展中心','#office'],
  '#clubnorth':['Club · North windows','祈福水上世界 · 北侧','#office'],
  '#clubwest':['Club · Fountain entrance','祈福水上世界 · 西侧喷泉','#office'],
  '#clubclock':['Club · Clock entrance','祈福水上世界 · 钟楼入口','#club']
};

export const gateHospitalViews={
  '#gatecheck':['Main gate · Checkpoint','祈福大道 · 入口岗亭','#maingate'],
  '#gateexit':['Main gate · Exit lanes','祈福大道 · 出口车道','#maingate'],
  '#hospitalpool':['Hospital · Fountain','祈福医院 · 喷泉','#hospital'],
  '#hospitalarch':['Hospital · Entrance arch','祈福医院 · 门廊','#hospital'],
  '#baodao':['Baodao · Dim sum','包道 · 广式点心','#fuyi'],
  '#fuyimarket':['Fuyi Road · Fruit stand','福怡路 · 水果摊','#fuyi'],
  '#fuyidrive':['Fuyi Road · Awnings','福怡路 · 店铺遮阳篷','#fuyi']
};

export const junctionViews={
  '#fuhualights':['Fuhua Road · Signals','福华路 · 交通灯','#fuhuaride'],
  '#clubturn':['Club · Service lane','俱乐部 · 辅道入口','#fuhuaride'],
  '#yingfueast':['Yingfu Road · East crossing','迎福路 · 东侧斑马线','#fuhuaride'],
  '#suitessouth':['Clifford Suites · South corner','祈福国际公寓 · 南角','#fuhuaride'],
  '#suiteswindow':['Clifford Suites · Shop windows','祈福国际公寓 · 商铺橱窗','#fuhuaride'],
  '#suitesdrop':['Clifford Suites · Entrance','祈福国际公寓 · 门廊','#fuhuaride']
};

export const hongfuViews={
  '#shoplanding':['Mingwang · Glazed corner','祈福名望天下 · 玻璃转角','#terminal'],
  '#busbridge':['Mingwang · Bus lane crossing','祈福名望天下 · 巴士站连廊','#terminal'],
  '#courtlink':['Mingwang · Shopping court','祈福名望天下 · 商街连廊','#mingwang'],
  '#foodstreet':['Wonderland · Clifford Food Street','祈福缤纷世界 · 祈福食街','#hongfutunnel'],
  '#mallcorner':['Wonderland · West corner','祈福缤纷世界 · 西侧转角','#hongfutunnel'],
  '#schoolgate':['Clifford School · North entrance','祈福英语实验学校 · 北入口','#northgarage'],
  '#wonderpark':['Wonderland · Wonder Park','祈福缤纷世界 · 动感乐园','#wonderland'],
  '#grandtunnel':['Grand Tunnel · West entrance','鸿福隧道 · 西入口','#hongfutunnel'],
  '#tunnelbend':['Grand Tunnel · Bend','鸿福隧道 · 弯道','#hongfutunnel']
};

export const jinshanViews={
  '#jinshanexit':['Hongfu · North exit','鸿福隧道 · 北出口','#jinshan'],
  '#jinshanscreen':['Jinshan · Divider','金山大道西 · 隔离网','#jinshan'],
  '#jinshanmerge':['Jinshan · Merge','金山大道西 · 汇入口','#jinshan'],
  '#jinshansigns':['Jinshan · Service signs','金山大道西 · 服务区指示牌','#jinshan'],
  '#guangtai':['Guangtai · Twin portals','广台高速 · 双洞口','#jinshan']
};

// The picker and the screenshot runner use the same sequence as the
// gallery. Adding a section needs no change to the gallery file paths.
export const northGroups=[
  ['Northern landmarks','北区地标',northernLandmarks],
  ['Gate and hospital','正门与医院',gateHospitalViews],
  ['Fuhua and Yingfu roads','福华路与迎福路',junctionViews],
  ['Mingwang and Hongfu Road','名望天下与鸿福路',hongfuViews],
  ['Jinshan Avenue West · Signs and lanes','金山大道西 · 标志与车道',jinshanViews]
];
export const northViews=Object.assign({},...northGroups.map(([,,views])=>views));

// These additional views describe the model. The supplied photo is
// #lakeview. The last field always points to a dry approach for the bike.
export const lakeViews={
  '#westfan':['West bank · Footpath','西岸 · 扇形小径','#westbank'],
  '#lakelookout':['West bank · Across the lake','西岸 · 远望倚湖湾','#lakewalk'],
  '#northbasin':['Northwest bank · Basin','西北岸 · 圆池','#northbank'],
  '#northlanding':['North bank · Three canopies','北岸 · 三座凉亭','#northbank'],
  '#islandbeach':['Island · Beach','湖心岛 · 沙滩','#lakewalk'],
  '#ringgarden':['Southwest bank · Round garden','西南岸 · 圆形花园','#lakewalk'],
  '#sandcourt':['South bank · Sand court','南岸 · 沙地球场','#southcourt'],
  '#sails':['South bank · Twin sails','南岸 · 双帆亭','#sailwalk'],
  '#lakepool':['Plaza · Reflecting pool','广场 · 倒影池','#lakeplaza'],
  '#landingarches':['Boat landing · Arches','码头 · 拱廊','#lakepier'],
  '#pierwalk':['Jetty · Looking ashore','栈桥 · 回望岸边','#lakepier'],
  '#marina':['Boat slips · Aerial view','游船泊位 · 鸟瞰','#lakepier']
};
export const shoreViews={
  '#villapaving':['Haojing · Paving and garages','豪景西路 · 铺地与车库','#haojingsouth'],
  '#villagap':['Haojing · Cross path','湖畔豪庭 · 宅间小径东望','#hupangap'],
  '#villapalms':['Haojing · Palm avenue','豪景西路 · 棕榈道','#haojing'],
  '#schoolarch':['Lakeside · Gatehouse','倚湖湾幼儿园 · 门房','#kindergate'],
  '#courtyardplay':['Lakeside · Spiral slide','倚湖湾幼儿园 · 螺旋滑梯','#playride'],
  '#lobbydoors':['Lakeside · Red portico','倚湖湾幼儿园 · 红色门廊','#playride'],
  '#splashpool':['Lakeside · Splash pool','倚湖湾幼儿园 · 戏水池','#playride'],
  '#sprintlanes':['Lakeside · Covered track','倚湖湾幼儿园 · 有盖跑道','#kindergate'],
  '#lowgardens':['Yihu · Tiled entrance','倚湖路 · 瓷砖门柱','#yihugardens'],
  '#lowcorner':['Yihu · Corner balconies','倚湖路 · 转角阳台','#yihugardens'],
  '#lowstreet':['Yihu · Garden fronts','倚湖路 · 沿街庭院','#yihugardens'],
  '#horizon':['Tianhu · Horizon sign','天湖居 · 题名石','#tianhuroad'],
  '#tianhuentry':['Tianhu · Entrance drive','天湖居 · 门前车道','#tianhu'],
  '#tianhubow':['Tianhu · Curved glazing','天湖居 · 弧形玻璃幕墙','#tianhu']
};
export const xueyuanViews={
  '#xueyuanentry':['Xueyuan · Entrance','学院路 · 入口','#xueyuan/canopy'],
  '#ticketwindow':['Xueyuan · Parking booth','学院路 · 岗亭','#xueyuan/window'],
  '#garageexit':['Xueyuan · North garage exit','学院路 · 车库北出口','#xueyuan/outbound'],
  '#southbend':['Clifford School · South bend','祈福英语实验学校 · 南弯道','#campus/field'],
  '#gatefivefront':['Xueyuan · Gate 5','学院路 · 5号门','#campus/wicket'],
  '#administration':['Clifford School · Administration','祈福英语实验学校 · 行政楼','#schoolcourt'],
  '#upperschool':['Clifford School · Upper Elementary','祈福英语实验学校 · 小学高年级部','#campus/upperfront'],
  '#lowerschool':['Clifford School · Lower Elementary','祈福英语实验学校 · 小学低年级部','#campus/lowerfront'],
  '#arcadeyard':['Lower Elementary · Galleries','小学低年级部 · 回廊','#yardride'],
  '#suvturn':['18th Street · Parked SUV','十八街 · 转角车位','#turn18'],
  '#gateiron':['18th Street · Iron gate','十八街 · 庭院铁门','#turn18'],
  '#ninthlane':['9th Street · Gabled porch','九街 · 瓦檐门廊','#ride9'],
  '#pairedporch':['9th Street · Paired houses','九街 · 双拼住宅','#ride9'],
  '#diamondrail':['9th Street · Detached house','九街 · 独栋住宅','#ride9']
};
export {filmSources} from './school-film-links.js';
// The dates label the sources. See docs/school-bilibili.md for placement limits.
export const schoolFilmViews={
  '#flag2018':['CA · Gate 1 flyover','CA · 飞越正门','#campus/portico'],
  '#plaza2018':['CA · Secondary 2018','CA · 中学楼 2018','#campus/gable'],
  '#roof2018':['CA · Above the pool 2018','CA · 教学楼与泳池 2018','#campus/pool'],
  '#palms2018':['CA · Twin palms','CA · 花架双椰','#campus/twinpalms'],
  '#stool2018':['CA · Blue stool','CA · 广场蓝凳','#campus/stool'],
  '#play2018':['CA · Football on the lawn','CA · 草坪足球','#campus/kick'],
  '#rise2019':['Drone ascent · International 2019','国际楼 · 无人机升空 2019','#campus/international'],
  '#plaza2019':['Small Plaza · 360° turn 2019','小广场 · 360° 环视 2019','#campus/international'],
  '#grad2019':['Graduation · International 2019','毕业季 · 国际楼 2019','#campus/international'],
  '#sideline2019':['Graduation · Court walk','毕业季 · 球场步道','#campus/sideline'],
  '#north2019':['Sports day · North bend','运动会 · 北弯道','#campus/northbend'],
  '#pitch2019':['Sports day · Start line','运动会 · 起跑线','#campus/startline'],
  '#skipping2019':['Sports day · Skipping ropes','运动会 · 跳绳区','#campus/skipping'],
  '#twin2019':['Sports day · Behind the goal','运动会 · 球门后方','#campus/goal'],
  '#sports2019':['Sports day · Stands 2019','运动会 · 看台 2019','#campus/midfield'],
  '#tents2019':['Sports day · Shelters 2019','运动会 · 帐篷 2019','#campus/tents'],
  '#jump2019':['Sports day · Long jump 2019','运动会 · 跳远 2019','#campus/sandpit'],
  '#buses2022':['Xueyuan · School buses 2022','学院路 · 校车 2022','#campus/coaches'],
  '#buswest2023':['Bus 1 · Hongfu booth','村巴1号线 · 鸿福路岗亭','#xueyuan'],
  '#busone2023':['Bus 1 · Xueyuan junction 2023','村巴1号线 · 学院路口 2023','#xueyuan']
};
export const hongfuDetailViews={
  '#buslanes':['Hongfu Tunnel · Bus lanes','鸿福隧道 · 客车专用道','#hongfutunnel'],
  '#jetfans':['Hongfu Tunnel · Jet fans','鸿福隧道 · 射流风机','#hongfutunnel'],
  '#hosecabinet':['Hongfu Tunnel · Hose cabinet','鸿福隧道 · 消防箱','#hongfutunnel'],
  '#foodsix':['Clifford Food Street · Gate 6','祈福食街 · 6号门','#wonderland'],
  '#mallstop':['Wonderland · Bus shelter','祈福缤纷世界 · 巴士上落点','#wonderland'],
  '#parkdrive':['Wonder Park · Parking entrance','动感乐园 · 停车场入口','#wonderland'],
  '#wonderlandii':['Mingwang · Glass bridge','名望天下 · 玻璃连廊','#mingwang'],
  '#birdcourt':['Mingwang · Bird sculpture','名望天下 · 飞鸟雕塑','#mingwang']
};
export const squareViews={
  '#oldroofline':['Former terminal · Three roofs','原祈福巴士总站 · 三排车棚','#busyard'],
  '#oldentrance':['Former terminal · Xueyuan Road','原祈福巴士总站 · 学院路入口','#busyard'],
  '#southaisle':['Former terminal · South aisle view','原祈福巴士总站 · 南通道东望','#shelters'],
  '#depotroofs':['Vehicle depot · Folded roofs','车场 · 锯齿形棚顶','#depotlane'],
  '#depotbays':['Vehicle depot · Diagonal bays','车场 · 斜列车位','#depotlane'],
  '#northparking':['Vehicle depot · North curb','车场 · 北侧车位','#yard'],
  '#huolientry':['Huoli Garden · Entrance','活力花园 · 大门','#huoliwalk'],
  '#butterflygate':['Huoli Garden · Butterfly sign','活力花园 · 蝴蝶门牌','#huoliwalk'],
  '#poolcrossing':['Huoli Garden · Footbridge','活力花园 · 水上步道','#huoliwalk'],
  '#stonepair':['Huoli Garden · Stone elephants','活力花园 · 石象','#huoliwalk']
};
export const villaViews={
  '#fuxiangsigns':['Zone A · Eighth Street signs','A区 · 福祥八街路牌','#aqu'],
  '#fuxiangpalm':['Zone A · Terrace palm','A区 · 福祥十街棕榈','#fuxiang10'],
  '#fulinsigns':['Zone B · Eleventh Street signs','B区 · 福临十一街路牌','#fulin11'],
  '#fulinstrip':['Zone B · Speed bump and parking','B区 · 减速带与车位','#fulin11'],
  '#fulinarches':['Zone B · Terraced houses','B区 · 福临十一街联排别墅','#fulin11'],
  '#fuhuaarches':['Zone C · Eleventh Street arches','C区 · 福华十一街拱廊','#cqu'],
  '#fuhualaundry':['Zone C · Stairwell and laundry','C区 · 楼梯间与晾衣架','#cqu'],
  '#fuhuaterrace':['Zone C · 22nd Street balconies','C区 · 福华二十二街阳台','#fuhua22'],
  '#cuihulane':['Cuihu · 22nd Road','翠湖居 · 二十二路','#equ'],
  '#cuihustairs':['Cuihu · Glazed stairwell','翠湖居 · 玻璃楼梯间','#equ'],
  '#cuihuverge':['Cuihu · Palm and hedges','翠湖居 · 棕榈与绿篱','#equ']
};
export const eastViews={
  '#tennisfront':['Cultural Club · Tennis gates','文化会所 · 网球场大门','#tenniscourt'],
  '#tennisnet':['Cultural Club · Baseline','文化会所 · 网球底线','#tenniscourt'],
  '#basketfront':['Cultural Club · Basketball gates','文化会所 · 篮球场大门','#hoopcourt'],
  '#practicekeys':['Cultural Club · Practice courts','文化会所 · 练习半场','#hoopcourt'],
  '#elitefront':['Elite Kindergarten · Main steps','祈福精英幼儿园 · 门前台阶','#elite'],
  '#eliteportal':['Elite Kindergarten · Lettering','祈福精英幼儿园 · 门头','#elite'],
  '#penguins':['Elite Kindergarten · Penguin pool','祈福精英幼儿园 · 企鹅泳池','#elite'],
  '#climbbank':['Elite Kindergarten · Climbing slope','祈福精英幼儿园 · 攀爬山坡','#elite'],
  '#serenityline':['Funing Road · Kindergarten crossing','福宁路 · 幼儿园路段','#serenity'],
  '#serenitypost':['Funing Road · Green street sign','福宁路 · 绿色路牌','#serenity'],
  '#serenitybay':['Funing Road · Parking lane','福宁路 · 林荫停车道','#serenity'],
  '#yuxianarch':['Yuxian School · Lettering','毓贤学校 · 校名','#yuxiangate'],
  '#yuxiangrille':['Yuxian School · Sliding gate','毓贤学校 · 校门','#yuxiangate'],
  '#yuxianwalk':['Yuxian School · Gallery','毓贤学校 · 雨廊','#coveredwalk'],
  '#yuxianoval':['Yuxian School · Running track','毓贤学校 · 跑道','#yuxianfield'],
  '#flagcourt':['Yuxian School · Flag platform','毓贤学校 · 升旗台','#yuxianfield'],
  '#classcourt':['Yuxian School · Courtyard','毓贤学校 · 教学楼中庭','#coveredwalk']
};
export const westViews={
  '#twolintels':['Mingdu · Gold signs','祈福名都 · 双门金字','#mingduentry'],
  '#mingduisland':['Mingdu · Fountain','祈福名都 · 喷泉','#mingduentry'],
  '#mingdubronze':['Mingdu · English lettering','祈福名都 · 英文门楣','#mingduentry'],
  '#mingdugold':['Mingdu · Chinese lettering','祈福名都 · 中文门楣','#mingduentry'],
  '#estatesgrove':['Estates School · Garden','祈福新邨学校 · 圆形花园','#estatesdrive'],
  '#estatesaxis':['Estates School · Stone and flag','祈福新邨学校 · 景石与旗杆','#estatesdrive'],
  '#estatessenior':['Estates School · Secondary','祈福新邨学校 · 中学部','#estatesdrive'],
  '#estatesjunior':['Estates School · Elementary','祈福新邨学校 · 小学部','#estatesdrive'],
  '#estateshall':['Estates School · Main hall','祈福新邨学校 · 综合楼','#estatesdrive'],
  '#yuxiuboom':['Yuxiu · Double barrier','毓秀小学 · 双道闸','#yuxiuclimb'],
  '#yuxiubays':['Yuxiu · Hill parking','毓秀小学 · 坡道车位','#yuxiuclimb'],
  '#yuxiupost':['Yuxiu · No. 13','毓秀小学 · 晋景路13号','#yuxiuentry'],
  '#yuxiugate':['Yuxiu · Gate and mural','毓秀小学 · 大门与壁画','#yuxiuentry'],
  '#yuxiutower':['Yuxiu · School front','毓秀小学 · 教学楼','#yuxiuentry'],
  '#yuzhengpost':['Yuzheng · Folding gate','毓正小学 · 伸缩门','#yuzhengride'],
  '#yuzhenghall':['Yuzheng · Inner portico','毓正小学 · 门廊','#yuzhengride'],
  '#yuzhenggym':['Yuzheng · Gymnasium','毓正小学 · 体育馆','#gymroad'],
  '#carebasin':['Care residence · Pool and podium','祈福护老公寓 · 水景与裙楼','#carelane']
};

export const hillViews={
  '#seventhstreet':['Spring Garden · Along Seventh Street','山泉居 · 七街东望','#seventh'],
  '#springrail':['Spring Garden · Bridge rail','山泉居 · 白桥栏','#seventh'],
  '#springdoor':['Spring Garden · Across the bridge','山泉居 · 过桥入户','#springbridge'],
  '#springstream':['Spring Garden · Weirs','山泉居 · 叠水','#seventh'],
  '#moongate':['Yueming · Entry booth','月明轩 · 入口岗亭','#moonentry'],
  '#moonreturn':['Yueming · Inner gate','月明轩 · 内侧门楼','#moonentry'],
  '#moonjets':['Yueming · Twelve jets','月明轩 · 十二道喷泉','#moonentry'],
  '#moonpond':['Yueming · Pool and palms','月明轩 · 棕榈与水景','#moonwalk'],
  '#breezepalms':['The Breeze · Palm corner','迎风阁 · 棕榈街角','#breezeentry'],
  '#breezebooth':['The Breeze · Checkpoint','迎风阁 · 门岗','#breezeentry'],
  '#rainbowoval':['Rainbow Court · Oval sign','倚云居 · 椭圆铭牌','#rainbowdrive'],
  '#rainbowgate':['Rainbow Court · Fire lane','倚云居 · 消防通道','#rainbowdrive'],
  '#breezeroad':['Rainbow Court · Parking','倚云居 · 路侧停车位','#rainbowdrive'],
  '#crescentsteps':['Hillside Club · Market steps','半山会所 · 商铺台阶','#clubdrive'],
  '#crescentsail':['Hillside Club · Canopy','半山会所 · 雨棚','#clubdrive'],
  '#crescenttennis':['Hillside Club · Tennis fence','半山会所 · 网球场围栏','#breezeentry'],
  '#crescentpools':['Hillside Club · Pool terraces','半山会所 · 双层水景','#breezeentry']
};

export const southViews={
  '#tilelane':['Kornville · Lower climb','康怡雅园 · 山脚','#tileclimb'],
  '#kornporch':['Kornville · Covered doors','康怡雅园 · 门廊','#upperclimb'],
  '#hiproofs':['Kornville · Roof terraces','康怡雅园 · 坡屋顶','#upperclimb'],
  '#kornupper':['Kornville · Hillside blocks','康怡雅园 · 山坡住宅','#upperclimb'],
  '#kysteps':['Kangyi · Stairs and balconies','康怡三街 · 楼梯与阳台','#kangyi'],
  '#kyend':['Kangyi · South elevation','康怡居 · 南面','#kywalk'],
  '#kyscooters':['Kangyi · Parked scooters','康怡居 · 步道旁的电动车','#kywalk'],
  '#kycourtyard':['Kangyi · Looking back','康怡居 · 回望庭院','#kywalk'],
  '#lakecorner':['1st Street · Garden corner','湖景一街 · 花园转角','#lakebend'],
  '#lakecross':['1st Street · Cross paths','湖景一街 · 横向小径','#lakebend'],
  '#peakgate':['Xiaofeng · Entrance','晓峰园 · 正门','#peakdrive'],
  '#peakbooth':['Xiaofeng · Gatehouse','晓峰园 · 岗亭','#peakdrive'],
  '#peakparking':['Xiaofeng · Hillside parking','晓峰园 · 山坡车位','#peakdrive'],
  '#peakview':['Xiaofeng · Down the hill','晓峰园 · 下望','#peakreturn'],
  '#fanarch':['Haiqing · Fan sculpture','海晴居 · 扇形雕塑','#fanentry'],
  '#conches':['Haiqing · Conch pool','海晴居 · 海螺水池','#fanentry'],
  '#frogpiers':['Haiqing · Frog piers','海晴居 · 青蛙水景','#palmbank'],
  '#haiqingpool':['Haiqing · Fountain','海晴居 · 喷泉','#fanentry'],
  '#firstplate':['1st Street · Street plate','湖景一街 · 路牌','#station'],
  '#stationgate':['Fire station · Approach','消防站 · 入口','#firecourt'],
  '#firebays':['Fire station · Appliance bays','消防站 · 车库','#firecourt'],
  '#firehoops':['Fire station · Basketball court','消防站 · 篮球场','#firecourt'],
  '#firestreet':['Fire station · Facing east','消防站 · 向东望','#station'],
  '#twelfthwest':['12th Street · West','湖景十二街 · 向西望','#hujing'],
  '#twelfthnorth':['12th Street · North','湖景十二街 · 向北望','#hujing12'],
  '#ivywall':['Hujing Road · Ivy wall','湖景路 · 绿墙','#hujingrise'],
  '#eighteenthwest':['18th Street · Lake View','湖景十八街 · 向西望','#hu18'],
  '#yellowtable':['Hujing Road · Yellow triangles','湖景路 · 三角形标线','#hujingrise']
};

export const landmarkGroups=[...northGroups,['Clifford Lake','祈福湖',lakeViews],
  ['Lakeside neighbourhoods','湖畔街区',shoreViews],['Xueyuan Road and Lüyi Garden','学院路与绿怡花园',xueyuanViews],
  ['Clifford School on Bilibili','祈福英校 · 哔哩哔哩',schoolFilmViews],
  ['Along Hongfu Road','鸿福路沿线',hongfuDetailViews],['Clifford Square and Huoli Garden','祈福广场与活力花园',squareViews],
  ['Villa streets','别墅街区',villaViews],
  ['Eastern schools and sport','东区学校与运动场',eastViews],
  ['Western schools and Jinfu Road','西区学校与晋福路',westViews],
  ['Western hill landmarks','西部山坡地标',hillViews],
  ['Southwest slopes and Lake View','西南山坡与湖景居',southViews]];
export const landmarkViews={...northViews,...lakeViews,...shoreViews,...xueyuanViews,...schoolFilmViews,...hongfuDetailViews,...squareViews,...villaViews,...eastViews,...westViews,...hillViews,...southViews};

export function landmarkLook(hash,ground,metroSite,tunnel){
  // Derive the orbit pivot from the standing eye and viewing angle, so
  // the steeply graded pavement doesn't set the camera's eye height.
  function standing(x,z,y,yaw,p,d,fov,minHorizontalFov){
    const u=x-Math.sin(yaw)*Math.cos(p)*d,v=z-Math.cos(yaw)*Math.cos(p)*d;
    return {x:u,z:v,focus:y-ground(u,v)-Math.sin(p)*d,yaw,p,d,fov,minHorizontalFov};
  }
  // Compass headings are clockwise from north. Camera yaw turns in
  // the opposite direction, and the orbit pitch is positive downwards.
  const street=(x,z,height,heading,tilt,d,fov)=>{
    const rad=Math.PI/180,yaw=(heading>180?360-heading:-heading)*rad;
    return standing(x,z,ground(x,z)+height,yaw,-tilt*rad,d,fov,84);
  };
  // Use absolute eye heights for views over water, steep terraces and rooftops.
  const eye=(x,z,y,heading,tilt,d,fov)=>{
    const rad=Math.PI/180;
    // A narrow entrance photograph should retain its framing after
    // resizing to another wide screen. Only widen it on tall displays.
    const span=(Object.hasOwn(southViews,hash)||Object.hasOwn(hillViews,hash)||Object.hasOwn(westViews,hash)||Object.hasOwn(eastViews,hash)||Object.hasOwn(villaViews,hash)||Object.hasOwn(xueyuanViews,hash)||Object.hasOwn(squareViews,hash)||Object.hasOwn(hongfuDetailViews,hash))
      ?Math.min(84,2*Math.atan(Math.tan(fov*rad/2)*1.65)/rad):84;
    return standing(x,z,y,(heading>180?360-heading:-heading)*rad,-tilt*rad,d,fov,span);
  };
  switch(hash){
    case '#fuxiangsigns':return eye(863.05,-332,35.133125,139,3,7,51);
    case '#fuxiangpalm':return eye(1121.4,-250.4,43.558954,312,2,6,54);
    case '#fulinsigns':return eye(613.5,-207.7,35.514,187,2,5.9,48);
    case '#fulinstrip':return eye(616,-207,35.443,111,1,9,60);
    case '#fulinarches':return eye(652,-208.5,34.454,240,9,13,52);
    case '#fuhuaarches':return eye(421,-211,36.63,157,18,10,60);
    case '#fuhualaundry':return eye(443,-209,37.69,177,21,9,62);
    case '#fuhuaterrace':return eye(439,212,31.925,194,17,10,55);
    case '#cuihulane':return eye(151,217,30.87,90,5,21,57);
    case '#cuihustairs':return eye(164,215,31.35,207,19,10,56);
    case '#cuihuverge':return eye(192,219,32.125,46,16,12,58);
    case '#tennisfront':return eye(699.5,-382,32.395,343,2,12,55);
    case '#tennisnet':return eye(675,-393,32.42,79,6,19,53);
    case '#basketfront':return eye(731.5,-382,32.37,342,3,14,55);
    case '#practicekeys':return eye(711,-406,32.42,51,5,13,55);
    case '#elitefront':return eye(1167.42,188.4,33.98,270,15,7,67);
    case '#eliteportal':return eye(1167.1,184.8,33.58,239,31,8,48);
    case '#penguins':return eye(1159.7,174.65,33.92,305,15,11,68);
    case '#climbbank':return eye(1119.5,206.5,34.77,63,8,12,62);
    case '#serenityline':return eye(1171.7,209.5,35.81,354,1,15,49);
    case '#serenitypost':return eye(1174.8,210.7,34.607,38,3,6,40);
    case '#serenitybay':return eye(1172.4,211,35.541,91,1,14,53);
    case '#yuxianarch':return eye(1170.85,265.5,36.56,251,17,16,42);
    case '#yuxiangrille':return eye(1159,269,37.36,261,4,10,65);
    case '#yuxianwalk':return eye(1140,261.2,37.79,266,3,20,60);
    case '#yuxianoval':return eye(1085,166,38,210,4,52,35.8);
    case '#flagcourt':return eye(1051,218,38,201,15,16,57);
    case '#classcourt':return eye(1052,264,48.8,180,3,16,83);
    case '#twolintels':return eye(-612.4,-129,13.41,0,7,25,43);
    case '#mingduisland':return eye(-617.6,-143,12.756,8,9,20,51);
    case '#mingdubronze':return eye(-621,-155,12.493,32,12,13,60);
    case '#mingdugold':return eye(-606,-158,12.74,331,11,12,61);
    case '#estatesgrove':return eye(-688,-61,14.85,182,8.5,21,70);
    case '#estatesaxis':return eye(-687,-81,14.2,179,9.5,40,24);
    case '#estatessenior':return eye(-675,-51,14.1,132,7,20,57);
    case '#estatesjunior':return eye(-702,-50,14.1,222,7,20,57);
    case '#estateshall':return eye(-691,-23,14.01,166,8,16,68);
    case '#yuxiuboom':return eye(-1118,103,27.85,98,2,14,56);
    case '#yuxiubays':return eye(-1099,105.6,28.14,106,2,18,56);
    case '#yuxiupost':return eye(-1029,116.9,29.03,116,9,19,53);
    case '#yuxiugate':return eye(-1020,114.96,29.29,128,14,18,62);
    case '#yuxiutower':return eye(-1011,115.8,29.52,168,7,12,60);
    case '#yuzhengpost':return eye(-1247.2,-33.8,14.76,275,13.8,18,49);
    case '#yuzhenghall':return eye(-1270,-33,14.07,278,31,16,79);
    case '#yuzhenggym':return eye(-1314,66,19.72,273,15,25,55);
    case '#carebasin':return eye(-1347,-57,14.44,240,20,14,66);
    case '#seventhstreet':return eye(-1302,162.7,26.42042,77,2,15,54);
    case '#springrail':return eye(-1237.5,162,25.4575,303,4,10,60);
    case '#springdoor':return eye(-1246.764,165.25,25.5836,0,10,17,55);
    case '#springstream':return eye(-1216,162,25.17,283,-8,13,45);
    case '#moongate':return eye(-998.3,693.1,48.49,32.3,-4,11,43);
    case '#moonreturn':return eye(-979,673,45.43,241,5,16,65);
    case '#moonjets':return eye(-973,671.6,44.75,37,-4,6,56);
    case '#moonpond':return eye(-922,683.1,38.6,343,10,18,58);
    case '#breezepalms':return eye(-1112.6,436,31.683,42,2,13,49);
    case '#breezebooth':return eye(-1109,435.25,31.64,90,2.5,15,46);
    case '#rainbowoval':return eye(-1126.35,386.32,32.2,223,-6,5,52);
    case '#rainbowgate':return eye(-1109,432,31.663,236,-5,11,47);
    case '#breezeroad':return eye(-1114,412,32.4267,173,3,21,53);
    case '#crescentsteps':return eye(-1093,515,29.12,82,7,16,45);
    case '#crescentsail':return eye(-1083,501,28.44,102,9,18,53);
    case '#crescenttennis':return eye(-1093,451,30.05,91,3,14,51);
    case '#crescentpools':return eye(-1014.1,455.7,32.42,233,7,17,58);
    case '#tilelane':return eye(-596.9,592,13.7,263,12,23,53);
    case '#kornporch':return eye(-812.34,411.59,30.82,245,20,15,56);
    case '#hiproofs':return eye(-745,423,52,302,-32,46,54);
    case '#kornupper':return eye(-681.29,427.7,15.82,358,24,35,67);
    case '#kysteps':return eye(-232.2,643.1,17.05,180,27,14,75);
    case '#kyend':return eye(-282,838,15.225,310,26,15,63);
    case '#kyscooters':return eye(-290.6,837.15,15.09,87,4,15,67);
    case '#kycourtyard':return eye(-257.2,837.5,15.55,276,6,16,60);
    case '#lakecorner':return eye(-177.5,898,17.87,340,3,20,60);
    case '#lakecross':return eye(-201,861.5,16.3,101,2,14,61);
    case '#peakgate':return eye(-627,849,37.145,175,21,19,64);
    case '#peakbooth':return eye(-632,850,38.12,148,7,14,58);
    case '#peakparking':return eye(-628,870,38.2783,175,8,26,54);
    case '#peakview':return eye(-628,920,41.42,0,3,31,58);
    case '#fanarch':return eye(-721,91,10.94917,178,7,18,51);
    case '#conches':return eye(-735,117,10.77,129,-4,16,52);
    case '#frogpiers':return eye(-693,108,10.82,55,-7,13,58);
    case '#haiqingpool':return eye(-702,154,10.695,313,-5,14,60);
    case '#firstplate':return eye(-454.4,850.4,16.6633,128,8,12,58);
    case '#stationgate':return eye(-464,852,18.025,142,4,33,53);
    case '#firebays':return eye(-455,893,17.199,88,8,24,56);
    case '#firehoops':return eye(-464,865,17.987,96,7,28,62);
    case '#firestreet':return eye(-464,850,17.6633,89,2,25,53);
    case '#twelfthwest':return eye(116.5,512.3,22.513,280,6,25,60);
    case '#twelfthnorth':return eye(116.48,512.5,22.411,343,5,25,56);
    case '#ivywall':return eye(116,351,24.391,0,4,23,53);
    case '#eighteenthwest':return eye(116,346,24.372,273,7,25,57);
    case '#yellowtable':return eye(116,326,24.74,174,4,22,55);
    case '#buslanes':
    case '#jetfans':
    case '#hosecabinet':{
      if(!tunnel)return;
      const [s,offset,lift,turn,up,d,fov]=hash==='#buslanes'?[12,0,1.65,0,-6,20,54]:
        hash==='#jetfans'?[150,0,1.65,0,11,14,56]:[190,.31,1.55,50,0,5,56];
      const q=tunnel.sample(s),rad=Math.PI/180;
      return standing(q.x-q.v*offset,q.z+q.u*offset,q.y+lift,-q.h-turn*rad,-up*rad,d,fov,84);
    }
    case '#foodsix':return street(371,-609.8,2.42,351,23,14.3,65);
    case '#mallstop':return street(385,-610,2.42,346,7,11.8,56);
    case '#parkdrive':return street(475,-608,2.42,0,14,15,64);
    case '#wonderlandii':return eye(751,-611,34.6,325,6,25,40);
    case '#birdcourt':return eye(778,-615,35.15,21,5,18,44);
    case '#oldroofline':return eye(217,-907,62,73,-29,86,53);
    case '#oldentrance':return eye(245,-920,21.34,81,8,18.9,61);
    case '#southaisle':return eye(310,-934,21.55,114,6,20,59);
    case '#depotroofs':return eye(128,-880,145,0,-86,123,49);
    case '#depotbays':return eye(152,-878,19.77,347,1,9,52);
    case '#northparking':return eye(181,-927,21,249,-5,24,53);
    case '#huolientry':return eye(38.4,-597.55,23.99,2,6,16,48);
    case '#butterflygate':return eye(37.7,-603.2,23.33,10,5,8,48);
    case '#poolcrossing':return eye(39.6,-688,22.21,350,1,15,60);
    case '#stonepair':return eye(-14.1,-704,21.74,34,1,14,40);
    case '#xueyuanentry':return eye(238.01,-539.75,24.523,173,7,19,62);
    case '#ticketwindow':return eye(237.8,-524.6,24.537,116,2,7,68);
    case '#garageexit':return eye(238.55,-545.6,24.547,136,5,18,61);
    // South goal and penalty area in the 祈福新邨 photograph, and the
    // opposite pier on 学院路 in the February 2024 news centre report.
    case '#flag2018':return standing(243.05,-154.07,40.62,-88.94*Math.PI/180,4.08*Math.PI/180,50,29.75,50.45);
    case '#plaza2018':return standing(302.85,-158.5,ground(302.85,-158.5)+5,-10*Math.PI/180,4.5*Math.PI/180,17,45,65);
    case '#roof2018':return {...standing(300.7,-168.66,86.96,-23.55*Math.PI/180,26.38*Math.PI/180,66,37.7,59),
      portrait:{turn:-2.1,down:1.3}};
    case '#palms2018':return standing(314,-160,ground(314,-160)+0.62,132*Math.PI/180,-4*Math.PI/180,29,38,59);
    case '#stool2018':return standing(297.3,-150.18,ground(297.3,-150.18)+.284,-16*Math.PI/180,-1.28*Math.PI/180,16,36,56);
    case '#play2018':return standing(302.955,-164.03,ground(302.955,-164.03)+0.492,-166.9*Math.PI/180,-1.03*Math.PI/180,6,31,48);
    case '#rise2019':return standing(304.5,-295,ground(304.5,-295)+3.87,0,0,32,32.2,43);
    case '#plaza2019':return standing(304.5,-309,ground(304.5,-309)+2.31,0,4*Math.PI/180,14,63,83);
    case '#grad2019':return {...standing(293.25,-301,ground(293.25,-301)+.31,-1.5*Math.PI/180,-23*Math.PI/180,26,60,85),
      portrait:{turn:20,down:1}};
    case '#sideline2019':return standing(395.82,-339.31,ground(395.82,-339.31)+1.21,91.11*Math.PI/180,-1.6*Math.PI/180,34,37.65,56);
    case '#north2019':return standing(276,-555,ground(276,-555)+4.61,-29*Math.PI/180,5*Math.PI/180,34,49,74);
    case '#pitch2019':return standing(260,-529,ground(260,-529)+6.41,-84*Math.PI/180,6*Math.PI/180,43,49,74);
    case '#skipping2019':return standing(300,-557,ground(300,-557)+2.86,-139*Math.PI/180,4*Math.PI/180,9,31,51);
    case '#twin2019':return standing(335.14,-543.9,ground(335.14,-543.9)+3.11,-274*Math.PI/180,6.1*Math.PI/180,9,41.3,67);
    case '#sports2019':return standing(309,-501,28.82,110*Math.PI/180,-3*Math.PI/180,47,29,46);
    case '#tents2019':return street(358.53,-475.8,2.88,10,-5,21,55);
    case '#jump2019':return standing(354.86,-532.75,28.22,166.25*Math.PI/180,-Math.PI/180,48,30,47);
    case '#buses2022':return {...standing(238,-315,95,-166*Math.PI/180,40*Math.PI/180,94,43,62),
      portrait:{turn:-5,down:13}};
    case '#buswest2023':return standing(231,-598.15,ground(231,-598.15)+2.34,78*Math.PI/180,4.5*Math.PI/180,19,51,77);
    case '#busone2023':return street(242.1,-589.3,2.14,97,-4,19,55);
    case '#southbend':return standing(304.4,-503.5,49.65,-Math.PI,16.5*Math.PI/180,67.95,53.3,69);
    case '#gatefivefront':return standing(248.3,-306.5,ground(248.3,-306.5)+1.42,-91*Math.PI/180,0,6,58,76);
    case '#administration':return eye(294.5,-152.45,35.12,90,2.4,35.64,32);
    case '#upperschool':return eye(307.65,-155,35.12,0,16,30,51);
    case '#lowerschool':return eye(307.65,-163.3,35.11,180,3,32,33);
    case '#arcadeyard':return eye(305,-91.2,35.19,180,14,16.7,66);
    case '#suvturn':return eye(218.28,-519.07,24.67,312,-4,5.4,59);
    case '#gateiron':return eye(211,-518.75,24.56,194,5,4,63);
    case '#ninthlane':return eye(148,-124.75,28.46,116,8,16,53);
    case '#pairedporch':return eye(155,-126.6,28.95,172,10,9,54);
    case '#diamondrail':return eye(180.5,-122.4,29.746,327,12,15,56);
    case '#westfan':return eye(257.5,763.55,21,99.5,3.5,24,61);
    case '#lakelookout':return eye(285,762,21.1,115,10,75,55);
    case '#northbasin':return eye(258.4,410.5,22.35,42,-8,17,62);
    case '#northlanding':return eye(385.2,391,21.6,165.58,0,12,60);
    case '#ringgarden':return eye(273,840,20.37,282,-9,12,62);
    case '#sandcourt':return eye(345,840,20.86,66,0,16,55);
    case '#islandbeach':return eye(315,565,20.28,55,0,26,54);
    case '#sails':return eye(370,790,20.35,146,3,19,52);
    case '#lakepool':return eye(587.45,820.45,21,315,-5,28,50);
    case '#landingarches':return eye(526,777,20.61,118,6,39,37);
    case '#pierwalk':return eye(538,770,20.7,134,0,33,53);
    case '#marina':return eye(510,751,52,127,-35,56,54);
    case '#villapaving':return eye(164.38,465,23.79,179,-4,19,58);
    case '#villagap':return eye(143,607.7,23.07,90,-4,18,61);
    case '#villapalms':return eye(164.58,811,20.39,359,3,22,64);
    case '#schoolarch':return eye(685,714,32.24,59.7,6,8.73,61);
    case '#courtyardplay':return eye(703.8,711.2,32.85,22,1,6.6,62);
    case '#lobbydoors':return eye(704.28,715.12,33,94,7,16.34,54);
    case '#splashpool':return eye(708.65,698.91,33.13,50,-10,7.1,58);
    case '#sprintlanes':return eye(698.5,673.54,33.22,99,6,10,67);
    case '#lowgardens':return eye(177.5,920,19.22,192,5,11,47);
    case '#lowcorner':return eye(188,917.7,18.833,234,17,17,53);
    case '#lowstreet':return eye(164,918.8,19.024,117,11,23,59);
    case '#horizon':return eye(1317,87.1,36.06,195,-4,8,43);
    case '#tianhuentry':return eye(1297,203,30.36,130,10,21,59);
    case '#tianhubow':return eye(1308,268,25.8,0,9,32,59);
    case '#shoplanding':return street(832,-866,2.42,253,10,30,53);
    case '#busbridge':return street(825,-864,2.42,275,11,28,59);
    case '#courtlink':return street(729,-617,2.42,0,9,26,51);
    case '#foodstreet':return street(304.9,-602.1,2.42,0,14,19,58);
    case '#mallcorner':return street(278,-600,2.42,336,10,24,58);
    case '#schoolgate':return street(400,-595,2.42,184,2,18,63);
    case '#wonderpark':return street(477,-607.9,2.42,0,14,16,66);
    case '#jinshanexit':{
      if(!tunnel)return;
      const q=tunnel.sample(960);
      return standing(q.x,q.z,q.y+2.24,-q.h,.016,20,55,88);
    }
    case '#jinshanscreen':return street(709,-1306,2.42,25,1,26,60);
    case '#jinshanmerge':return street(727,-1338,2.42,22,0,26,54);
    case '#jinshansigns':return street(763,-1451,2.42,8,1.2,35,55);
    case '#guangtai':return street(672,-1291,105,29,-83,105,58);
    case '#grandtunnel':
    case '#tunnelbend':{
      if(!tunnel)return;
      // Measure the eye over the ramp or bore floor. The landscaped
      // surface above it sits several metres higher at the same x,z.
      const bend=hash==='#tunnelbend',q=tunnel.sample(bend?207:85);
      return standing(q.x,q.z,q.y+1.65,-q.h,bend?.018:-.045,bend?10:15,62,85);
    }
    case '#fuhualights':return street(594,-928,2.42,178,7,30,58);
    case '#clubturn':return street(608,-905,2.42,154,5,22,60);
    case '#yingfueast':return street(611,-904,2.42,97,4,28,64);
    case '#suitessouth':return street(574,-912,2.42,315,8,27,58);
    case '#suiteswindow':return street(551,-916,2.42,357,5,13,55);
    case '#suitesdrop':return street(587,-926,2.42,289,4,25,55);
    case '#gatecheck':return street(-149.3,-539.8,1.74,168,3,14,66);
    case '#gateexit':return street(-129,-517.5,1.74,354,3,14,66);
    case '#hospitalpool':return street(-237,-765.7,1.61,209,13,25,64);
    case '#hospitalarch':return street(-377.7,-770,1.61,180,25,25,64);
    case '#outergate':return standing(-151.1,-560.9,ground(-151.1,-560.9)+2.26,-2.785,-.139,33,54,84);
    case '#innergate':return standing(-131.6,-502.3,ground(-131.6,-502.3)+2.03,.262,-.133,28,62,87);
    case '#southhotel':return standing(740.2,-903.9,ground(740.2,-903.9)+2.12,.461,-.254,14,64,78);
    case '#clubnorth':return standing(650.4,-905.1,ground(650.4,-905.1)+2.38,-2.575,-.186,22,62,76);
    case '#clubwest':return standing(652,-906,ground(652,-906)+2.42,158.5*Math.PI/180,-5*Math.PI/180,21,52,78);
    case '#exitb':{
      const b=metroSite?.portals.find(p=>p.ref==='B');
      if(!b)return;
      return standing(...b.point(-3.129,8.19),ground(...b.front)+1.54,b.angle-.1927,-.24856,8,65,80);
    }
  }
}
