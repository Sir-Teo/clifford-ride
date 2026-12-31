// Walkable views along 192 from 鸿福路 to the south end by the lake.
// Unlike survey photographs these are starting positions in the game.
// Keep them off both traffic lanes and clear of the divider.
export const streetStops=[
  ['hongfu','Hongfu crossing','鸿福路口',233.4,-568,164],
  ['outbound','Garage exit view','车库出口对面',233.81,-545.6,122],
  ['canopy','Entrance canopy','北侧门廊',234.04,-532.65,167],
  ['window','Ticket window','收费窗',233.97,-524.6,100],
  ['parked','Garage approach','车库外侧',233.8,-505,169],
  ['sixteen','16th Street','十六街',246.3,-404,247],
  ['booth28','Booth 28','28号岗亭',233.68,-395.35,323],
  ['recreation','Recreation Center','体艺综合楼外',233.94,-371.15,84],
  ['gatecrossing','Gate 5 crossing','5号门斑马线',233.07,-298.8,74],
  ['schoolwall','School wall','校园围墙',245.9,-244,150],
  ['rail','West railings','西侧围栏',245.89,-239.7,99],
  ['facade','Clifford School','祈福英语实验学校',232.9,-155.4,85],
  ['notices','School notice boards','学校公告栏',245.9,-123.189,90],
  ['crossing','Garden crossing','绿怡花园路口',245.9,-114,336],
  ['scooters','Scooter bay','电动车位',245.8,-94.92,93],
  ['verge','Tree walk','林荫步道',233,-33,183],
  ['luyinan','Lüyi South Road','绿怡南路口',232.65,81,169],
  ['cuihu','Cuihu gates','翠湖居路口',245.2,176,242],
  ['palms','Palm avenue','棕榈树下',232,249,188],
  ['lakeside','Lakeside approach','湖边路口',244.8,345,354]
].map(([id,en,zh,x,z,a])=>({id,en,zh,x,z,h:a*Math.PI/180}));

export function streetStop(x,z){
  // The garage ramp and the approaches to Gates 5 and 1 lead onto the grounds.
  if(x>246.2&&(z>=-442&&z<=-420||z>=-315&&z<=-302||z>=-158&&z<=-150.6))return;
  if(z< -592||z>372||Math.abs(x-(239-.0022*z))>10.8)return;
  let best;
  for(const s of streetStops)if(!best||Math.abs(s.z-z)<Math.abs(best.z-z))best=s;
  return best;
}
