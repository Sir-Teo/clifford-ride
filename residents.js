// The people you can play. All of them are invented: the names are
// nicknames or jobs and no one here is based on a real resident.
// Bodies and clothes are Microsoft Rocketbox library figures, see
// models/ROCKETBOX-LICENSE.txt. `dye` recolours a dark top in the
// shader: two boxes of the picture (u0,v0,u1,v1) and a linear colour.
// `style` only changes how a person moves.
const person=(id,model,zh,en,roleZh,roleEn,more={})=>({
  id,model,zh,en,role:{zh:roleZh,en:roleEn},
  build:/child/.test(model)?'child':/female/.test(model)?'woman':'man',
  scale:.94,drives:true,satchel:false,dye:null,grey:0,...more
});
export const residents=[
  person('student','male_adult_06','书包同学','Satchel','周末回家的大学生','College student home for the weekend',
    {satchel:true}),
  person('mum','female_adult_02','接娃妈妈','School-run Mum','下午四点半在校门口等','At the school gate by half past four',
    {style:{narrow:.5}}),
  person('kid','male_child_01','放学仔','Home-time Kid','五年级，书包留在家里','Year five, school bag left at home',
    {scale:.955,drives:false,style:{loose:1,spring:1.25,child:true}}),
  person('teacher','female_adult_05','英语老师','English Teacher','带早读，走路上班','Takes morning reading, walks to work',
    {style:{narrow:.7}}),
  person('guard','male_adult_08','保安阿叔','Gate Guard','在门岗值早班','Early shift at the gatehouse',
    {scale:.95,style:{stoop:-.02}}),
  person('courier','male_adult_09','快递小哥','Courier','一天跑二十栋楼','Twenty buildings a day',
    {dye:{boxes:[[.178,0,.345,1],[0,.435,.5,.57]],colour:[.72,.3,.025]},style:{loose:.3,tempo:1.04}}),
  person('jogger','sports_female_02','湖边跑友','Lake Jogger','每天绕湖两圈','Twice round the lake every day',
    {style:{narrow:.3,spring:1.1}}),
  person('dance','female_adult_03','舞蹈老师','Dance Teacher','傍晚在会所教课','Evening classes at the clubhouse',
    {style:{narrow:.8,spring:1.05}}),
  person('teashop','female_adult_12','奶茶店员','Tea Shop Hand','在商业街摇奶茶','Shakes milk tea on the shopping street',
    {scale:.93,style:{narrow:.4,loose:.4}}),
  person('dad','male_adult_01','买菜老爸','Market Dad','早市回来，做一家人的饭','Back from the morning market to cook',
    {style:{loose:.3}}),
  person('shop','male_adult_11','五金店老板','Hardware Shopkeeper','换锁、修水龙头都找他','The one for locks and leaking taps',
    {scale:.935,style:{loose:.5,stoop:.04}}),
  person('office','business_male_06','屋巴上班族','Shuttle Commuter','赶早班楼巴去市区','On the early shuttle into the city',
    {style:{narrow:.2}}),
  person('retiree','male_adult_02','散步阿伯','Morning Walker','退休后天天散步、下棋','Retired, walks and plays chess every day',
    {scale:.915,grey:.62,style:{stoop:.16,loose:.25,tempo:1.1,spring:.8}})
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
