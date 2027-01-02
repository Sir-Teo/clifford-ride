// The people you can play. All of them are invented: the names are
// nicknames or jobs and no one here is based on a real resident.
// Their bodies and clothes are the crowd's own figures, models/folk/<model>,
// made by tools/folk. docs/people.md says how. `scale` brings the shared
// skeleton to the height written there; `style` only changes how they move.
const person=(id,model,scale,zh,en,roleZh,roleEn,more={})=>({
  id,model,zh,en,role:{zh:roleZh,en:roleEn},
  portrait:`./models/folk/face_${model}.webp`,build:'man',scale,drives:true,satchel:false,...more
});
export const residents=[
  person('student','student',.959,'书包同学','Satchel','周末回家的大学生','College student home for the weekend',
    {satchel:true}),
  person('mum','mum',.922,'接娃妈妈','School-run Mum','下午四点半在校门口等','At the school gate by half past four',
    {build:'woman',style:{narrow:.5}}),
  person('kid','boy',.974,'放学仔','Home-time Kid','五年级，书包留在家里','Year five, school bag left at home',
    {build:'child',drives:false,style:{loose:1,spring:1.25,child:true}}),
  person('teacher','teacher',.935,'英语老师','English Teacher','带早读，走路上班','Takes morning reading, walks to work',
    {build:'woman',style:{narrow:.7}}),
  person('guard','guard',.943,'保安阿叔','Gate Guard','在门岗值早班','Early shift at the gatehouse',
    {style:{stoop:-.02}}),
  person('courier','courier',.939,'快递小哥','Courier','一天跑二十栋楼','Twenty buildings a day',
    {style:{loose:.3,tempo:1.04}}),
  person('jogger','jogger',.942,'湖边跑友','Lake Jogger','每天绕湖两圈','Twice round the lake every day',
    {build:'woman',style:{narrow:.3,spring:1.1}}),
  person('dance','dance',.929,'舞蹈老师','Dance Teacher','傍晚在会所教课','Evening classes at the clubhouse',
    {build:'woman',style:{narrow:.8,spring:1.05}}),
  person('teashop','teashop',.914,'奶茶店员','Tea Shop Hand','在商业街摇奶茶','Shakes milk tea on the shopping street',
    {build:'woman',style:{narrow:.4,loose:.4}}),
  person('dad','dad',.942,'买菜老爸','Market Dad','早市回来，做一家人的饭','Back from the morning market to cook',
    {style:{loose:.3}}),
  person('shop','shop',.916,'五金店老板','Hardware Shopkeeper','换锁、修水龙头都找他','The one for locks and leaking taps',
    {style:{loose:.5,stoop:.04}}),
  person('office','office',.950,'屋巴上班族','Shuttle Commuter','赶早班楼巴去市区','On the early shuttle into the city',
    {style:{narrow:.2}}),
  person('retiree','retiree',.922,'散步阿伯','Morning Walker','退休后天天散步、下棋','Retired, walks and plays chess every day',
    {style:{stoop:.16,loose:.25,tempo:1.1,spring:.8}})
];
const byId=new Map(residents.map(r=>[r.id,r]));
export const resident=id=>byId.get(id)??residents[0];

const key='qf-resident';
export function savedResident(){
  try{const id=localStorage.getItem(key);return byId.has(id)?id:residents[0].id}
  catch{return residents[0].id}
}
export function saveResident(id){
  try{localStorage.setItem(key,id)}catch{}
}
