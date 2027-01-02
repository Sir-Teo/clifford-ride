// Clifford School walking starts in estate metres. Heading runs clockwise
// from north (−z). Rooms are related tour choices, not assignments to wings.
// See docs/campus-grounds.md for the evidence and placement limits.
import {streetStops} from './campus-street.js';
const north=0,east=Math.PI/2,south=Math.PI,west=3*Math.PI/2;
// Also used by the lightweight street map. Keep the original bookmark
// when starting a walk on the upper deck rather than the garage below.
export function groundStart(hash){
  if(hash?.startsWith('#xueyuan/'))return streetStops.find(s=>s.id===hash.slice(9));
  if(hash==='#walkschool')return campusStops[0];
  if(hash?.startsWith('#campus/'))return campusStops.find(s=>s.id===hash.slice(8));
}
export const campusStops=[
  {id:'lower',en:'Lower Elementary',zh:'低年级教学楼',x:307.65,z:-142.1,h:south,rooms:['lower','library','atrium','gym']},
  {id:'upper',en:'Upper Elementary',zh:'高年级教学楼',x:307.65,z:-163.6,h:north,rooms:['classroom','stacks','robotics','computers','calligraphy']},
  {id:'kick',en:'Football on the lawn',zh:'广场踢球',x:303.15,z:-165.1,h:south,rooms:['ca','arena','gym']},
  {id:'courtyard',en:'Main plaza',zh:'正门广场',x:286.4,z:-152.45,h:east,rooms:['garden','atrium']},
  {id:'admin',en:'Administration',zh:'行政楼',x:318.5,z:-153.28,h:east,rooms:['clinic','theatre','cafeteria']},
  {id:'gate',en:'Main gate · 1',zh:'正门 · 1号门',x:262,z:-153.63,h:west,rooms:['clinic','garden']},
  {id:'portico',en:'Gate 1 approach',zh:'正门外侧',x:246.85,z:-154.39,h:east,rooms:['clinic','garden']},
  {id:'gable',en:'North gable',zh:'北侧山墙',x:302.85,z:-158.5,h:10*Math.PI/180,rooms:['classroom','stacks']},
  {id:'twinpalms',en:'Twin palms',zh:'花架双椰',x:314,z:-160,h:228*Math.PI/180,rooms:['garden','atrium']},
  {id:'stool',en:'Blue stool view',zh:'蓝凳视角',x:297.3,z:-150.18,h:16*Math.PI/180,rooms:['classroom','art']},
  {id:'upperfront',en:'Upper school front',zh:'高年级部正面',x:307.65,z:-155,h:north,rooms:['classroom','stacks']},
  {id:'lowerfront',en:'Lower school front',zh:'低年级部正面',x:307.65,z:-161.25,h:south,rooms:['lower','library']},
  {id:'gatefive',en:'Gate 5',zh:'5号门',x:246.87,z:-307.75,h:east,rooms:['drama','art','maker','well','shelves']},
  {id:'wicket',en:'Gate 5 on foot',zh:'5号门小门',x:248.46,z:-303.23,h:east,photo:{tilt:-.04,zoom:.88},rooms:['arena','stage','drama']},
  {id:'northgate',en:'North driveway',zh:'北侧车道',x:259.4,z:-179.65,h:west,rooms:['classroom','stacks']},
  {id:'southgate',en:'South driveway',zh:'南侧车道',x:259.4,z:-129.7,h:west,rooms:['lower','library']},

  {id:'loweryard',en:'Lower courtyard',zh:'低年级中庭',x:305.1,z:-90.6,h:south,rooms:['atrium','lower','music']},
  {id:'upperyard',en:'Secondary courtyard',zh:'中学楼中庭',x:308.4,z:-232.6,h:north,rooms:['ca','classroom','stacks','garden']},
  {id:'arcade',en:'Covered walk',zh:'西侧长廊',x:274.17,z:-112.1,h:south,rooms:['lower','library']},
  {id:'skylights',en:'Skylight walk',zh:'采光天井长廊',x:273.92,z:-57.30,h:.001,photo:{aspect:.75,tilt:-.014,zoom:.962},rooms:['lower','gym']},
  {id:'pitches',en:'Mini football pitches',zh:'小型足球场',x:263.5,z:-58.4,h:north,rooms:['gym','hall']},
  {id:'coaches',en:'School buses · 2022',zh:'校车 · 2022',x:263.98,z:-279.1,h:2.83,rooms:['classroom','computers']},
  {id:'west',en:'West yard',zh:'西侧场地',x:262.8,z:-209.4,h:.33,rooms:['classroom','computers']},

  // The Open Day map labels this end of the complex 中学楼. See the
  // Upper Elementary gallery for the lettering at the opposite end.
  {id:'high',en:'Secondary plaza',zh:'中学楼 · 小广场',x:306.8,z:-310.4,h:south,rooms:['secondary','ca','lab','science','dining','computers']},
  {id:'ascent',en:'South end of the plaza',zh:'小广场南端',x:304.5,z:-295,h:north,rooms:['secondary','ca']},
  {id:'square',en:'Small Plaza',zh:'小广场中心',x:304.5,z:-309,h:north,rooms:['art','drama','music']},
  {id:'graduation',en:'Graduation view',zh:'毕业季取景处',x:293.25,z:-303,h:1.5*Math.PI/180,rooms:['drama','maker']},
  {id:'international',en:'International Building',zh:'国际楼',x:304.5,z:-313.6,h:north,rooms:['drama','art','maker','well','shelves','lab','music']},
  {id:'sports',en:'Recreation Center',zh:'体艺综合楼',x:257.55,z:-373.95,h:east,rooms:['hall','arena','fitness','stage','dance','gym']},
  {id:'theatre',en:'Theatre forecourt',zh:'剧场前庭',x:355.8,z:-198.6,h:3.83,rooms:['theatre','stage','music']},
  {id:'pool',en:'Swimming pool',zh:'游泳池',x:347.65,z:-208.02,h:.91,rooms:['fitness','hall']},
  {id:'stand',en:'Pool grandstand',zh:'泳池看台',x:382.7625,z:-247.5,h:west,rooms:['hall','fitness']},
  {id:'poolwing',en:'Poolside wing',zh:'泳池侧楼',x:374.3,z:-208.03,h:east,rooms:['fitness','gym']},

  {id:'track',en:'Running track',zh:'田径跑道',x:262.7,z:-460.6,h:2.72,rooms:['hall','fitness']},
  {id:'bend',en:'Trackside pergolas',zh:'南弯道花架',x:284.9,z:-414.5,h:south+.625,photo:{tilt:.095,zoom:.9},rooms:['hall','arena','stage']},
  {id:'jump',en:'Jump runways',zh:'跳远助跑道',x:350.75,z:-467,h:.22,rooms:['fitness','hall']},
  {id:'bleachers',en:'Trackside stands',zh:'田径场看台',x:272.2,z:-491.5,h:west,rooms:['fitness','hall']},
  {id:'field',en:'Football field',zh:'足球场',x:305.5,z:-515,h:south,rooms:['fitness','hall']},
  {id:'tents',en:'Sports day shelters',zh:'运动会帐篷',x:359.22,z:-476.1,h:.09,rooms:['dining','hall','gym']},
  {id:'startline',en:'Sprint start',zh:'短跑起点',x:260.4,z:-524,h:84*Math.PI/180,rooms:['fitness','hall']},
  {id:'northbend',en:'North bend',zh:'北弯道',x:276,z:-555,h:29*Math.PI/180,rooms:['fitness','hall']},
  {id:'skipping',en:'Skipping area',zh:'跳绳区',x:300,z:-557,h:139*Math.PI/180,rooms:['fitness','hall']},
  {id:'goal',en:'Behind the goal',zh:'北球门后方',x:335.14,z:-543.9,h:274*Math.PI/180,rooms:['fitness','hall']},
  {id:'sandpit',en:'Long jump pit',zh:'跳远沙坑',x:354.1,z:-532.75,h:193.75*Math.PI/180,rooms:['fitness','hall']},
  {id:'midfield',en:'View of west stands',zh:'远眺西看台',x:309,z:-501,h:250*Math.PI/180,rooms:['fitness','hall']},
  {id:'courts',en:'East basketball courts',zh:'东侧篮球场',x:370.2,z:-485,h:south,rooms:['hall','gym']},
  {id:'tennis',en:'Tennis court',zh:'网球场',x:369.2,z:-565.2,h:east,rooms:['hall','fitness']},
  {id:'volleyball',en:'Volleyball courts',zh:'排球场',x:367.2,z:-414.4,h:north,rooms:['hall','fitness']},
  {id:'southcourts',en:'South basketball courts',zh:'南侧篮球场',x:376.8,z:-361.5,h:4.416,rooms:['gym','hall']},
  {id:'sideline',en:'Court walk',zh:'篮球场步道',x:395.82,z:-339.35,h:west,rooms:['hall','gym']},
  {id:'garage',en:'Garage entrance',zh:'车库出入口',x:247.3,z:-425.7,h:east,rooms:['hall','fitness']},

  {id:'dormpath',en:'Pink tile path',zh:'宿舍楼外小径',x:281.6,z:-14.56,h:267*Math.PI/180,photo:{aspect:.75,tilt:.023,zoom:.806},rooms:['boarding','garden']},
  {id:'lightwell',en:'West dorm courtyard',zh:'西宿舍楼中庭',x:281.15,z:21.53,h:east+.006,photo:{aspect:.75,tilt:.179,zoom:.812},rooms:['boarding','cafeteria']},
  {id:'kindergarten',en:'Kindergarten courtyard',zh:'幼儿园中庭',x:362.45,z:-34.75,h:305*Math.PI/180,rooms:['lower','garden']},
  {id:'dorms',en:'West dormitory',zh:'西宿舍楼',x:319.2,z:42.5,h:west,rooms:['boarding','cafeteria','clinic']},
  {id:'eastdorm',en:'East dormitory',zh:'东宿舍楼',x:331.5,z:46,h:east,rooms:['boarding','cafeteria']},
  {id:'garden',en:'Dormitory garden',zh:'宿舍庭院',x:318.4,z:55.3,h:.42,rooms:['garden','boarding']},
  {id:'gardengate',en:'South garden gate',zh:'南侧花园门',x:325,z:66.2,h:south,rooms:['boarding','garden']}
];
