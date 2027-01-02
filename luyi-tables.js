import {springRoad} from './spring-lane.js';
import {breezeRoad} from './breeze-kerb.js';
import {yiyunRoad} from './yiyun-parking.js';
import {xiaofengRoad} from './xiaofeng-parking.js';
import {eastTables,eastTableParking} from './east-tables.js';
import {at} from './road-surface.js';
import {laneMarks} from './road-markings.js';
import {yueLoop} from './yue-stop.js';

// May 2017 estate streets and December 2022 at the two sides of
// the 祈福名都 driveway on road 20. Each row specifies
// the nearest complete road cell clear of junctions and lane dashes.
const sites=[
  [580,'绿怡东路',9,[
    [658.5,99.76,-567.61],[448.51,98.97,-357.62],[250.2,100.5,-159.40],[49.5,104.60,40.90]]],
  // Narrow band at the rear of the silver MPV on First.
  [585,'绿怡一街',4.6,[[199,95.73,48.59]],18],
  // Enter Third from the east and Second from the avenue.
  [586,'绿怡三街',4.6,[[210.5,81.21,-19.30]],18],
  [588,'绿怡二街',4.6,[[13.5,-115.18,17.06]],18],
  // Narrow striped band before the black saloon in the east view of 八街.
  [590,'绿怡八街',4.6,[[210.5,80.88,-150.69]],18],
  // Across Sixth, just inland of the silver car on the south side.
  [591,'绿怡六街',4.6,[[209.5,80.34,-85.29]],18],
  // West of the east bend, opposite the last pair of archways.
  [593,'绿怡十街',4.6,[[209.5,79.96,-217.295]],22],
  [4,'绿怡南路',10,[[28.5,-63.1,89.03],[238.5,146.90,89.17],[307.5,215.90,89.11],[349.5,257.90,89.09],
    [493.5,401.90,89.01],[514.5,422.90,88.99],[679.5,587.90,88.82],[703.5,611.90,88.59],
    [934.5,842.83,82.97],[958.5,866.82,82.57]]],
  // Use a straight cell just before the bend. The gutter vertices at
  // station 588 sit on a mitre outside the ordinary lane cross-section.
  [698,'福临路',8.5,[[169.5,858.04,69.6],[334.5,857.48,-95.4],[583.5,852.39,-343.72]]],
  // The northbound run passes the Twelfth Street lawn, a pair on
  // either side of Seventh, then the small pool beside Second.
  [230,'福华路',9,[[94.5,603.97,283.6],[274.5,603.27,103.6],[304.5,603.17,73.6],
    [553.5,602.26,-175.4],[733.5,601.58,-355.39],[763.5,601.43,-385.39],
    [889.5,600.96,-511.39]]],
  [48,'福宁路',8.5,[[193.5,1061.85,-374.58],[244.5,1099.82,-343.62],[298.5,1126.92,-296.95],
    [364.5,1127.68,-232.71],[403.5,1115.97,-195.50],[484.5,1111.92,-116.70],[529.5,1135.77,-78.70]]],
  [7,'',7.6,[
    [187.5,-154.32,-388.20],[220.5,-154.20,-355.20],
    [289.5,-153.95,-286.20],[349.5,-153.41,-226.21]]],
  [8,'祈福大道',10.6,[
    [433.5,-129.87,-392.07],[377,-129.69,-335.57],[241.5,-129.16,-200.07],[112.5,-128.64,-71.07],
    [34.5,-128.34,6.93]]],
  [17,'祈福大道',10.6,[[682.5,-124.89,167.02],[562.5,-123.77,287],
    [484.5,-123.44,365],[343.5,-122.92,506],[121.5,-122.11,728]]],
  [18,'祈福大道',10.6,[[112.5,-150.38,245.75],[193.5,-152.45,326.71],[331.5,-151.96,464.71],
    [535.5,-151.21,668.71],[685.5,-150.58,818.71]]],
  [647,'湖景一街',8.5,[[304.5,-187.20,849.53],[448.5,-331.20,849.67]]],
  // Three distinct painted ridges between 晓峰园 and 月明轩.
  [20,'',7.6,[[172.5,-668.09,843.44],[211.5,-706.17,835.14],[256.5,-748.86,821.00],
    [511.5,-977.49,711.71],[649.5,-1056.09,598.82],[736.5,-1090.81,519.36],
    [910.5,-1116.88,347.95],[1033.5,-1117.53,224.95],
    [1084.5,-1117.77,173.95],[1414.5,-1001.16,-55.64],[1573.5,-856.89,-100.37],
    [1798.5,-642.09,-129.02],[1843.5,-597.09,-129.19]]],
  [5,'环湖南路',9,[[28.5,149.9,870.1],[88.5,209.9,870.1],[139.5,260.9,870.12]]],
  [6,'绿怡南路',10,[[193.5,-519.31,89.19],[184.5,-528.31,89.29],[490.5,-222.37,88.89]]],
  // Across both approaches to booth 28, east and west of the service road.
  [630,'绿怡花园十六街',5.5,[[16.6,223.40,-395.8]]],
  [192,'学院路',11,[[184.5,240.02,-405.80],[433.5,239.45,-156.8],
    [481.5,239.36,-108.8],[658.5,238.95,68.20],[694.5,238.87,104.2],[754.5,238.73,164.2],
    [838.5,238.53,248.2],[913.5,238.4,323.2]]],
  // Worn rubber across the western mouths of 20, 21 and 23,
  // with another behind the open iron leaves on 23 east.
  [676,'翠湖二十路',5.5,[[170.5,227.3,133.98]],22],
  [680,'翠湖二十一路',5.5,[[170.5,227.2,175.76]],22],
  [675,'翠湖二十三路',5.5,[[170.5,227,259.28],[146.5,251,259.33]],22],
  [622,'湖景路',7.6,[[763.5,115.4,107],[664.5,115.68,206],[433.5,116.27,437],
    [298.5,116.58,572],[163.5,116.98,707],[28.5,117.28,842]]],
  [621,'环湖西路',9,[[229.5,237.98,599.4],[298.5,237.88,668.4],
    [388.5,237.76,758.4],[478.5,237.63,848.4]]],
  [620,'环湖北路',9,[[619.5,263.26,369.96],[493.5,389.26,370.24],[409.5,473.26,370.41]]],
  // 海晴居 west drive, opposite section 16 and by the south approach.
  [457,'',7.6,[[79.5,-790.39,160.92],[205.5,-789.72,286.92]]],
  // Narrow diagonal strips to the east of the stepped court and just
  // before the approach to 绿怡东路.
  [599,'绿怡十七街',4.6,[[85.5,.99,-556.94],[173.11,87.66,-554.6]],18],
  // The red saloon is immediately east of the transverse strip.
  [598,'绿怡十六街',4.6,[[169.5,38.46,-497.4]],18],
  // Looking west from 绿怡东路. Keep the strip beyond the red saloon,
  // inside the last complete straight cell before the bend at 218.23.
  [597,'绿怡十五街',4.6,[[215.72,85.69,-431.80]],18],
  // East end of 十二街, immediately before the parked row.
  [595,'绿怡十二街',4.6,[[212.2,81.70,-311.40]],18],
  // The two legs of the 康怡径 bend, plus the outbound (north) arm
  // from the fountain. The south arm remains unmarked.
  [85,'青怡路',5.5,[[268.5,-306.28,543.06]]],
  [253,'康怡径',5.5,[[28.5,-338.13,555.19]]],
  [618,'',4.6,[[28.5,-290,478.85]]],
  ...eastTables,
  // The two approaches to 绿怡南路 have different profiles. The
  // northern strip by the mart matches the three farther north.
  [9,'福荫路',8.5,[[88.5,416.46,281.80],[268.5,415.86,101.80]]],
  [9,'福荫路',8.5,[[298.5,415.73,71.80],[499.5,415.09,-129.20],
    [769.5,414.16,-399.20],[934.5,413.63,-564.19]],38]
];

export function luyiTables(roads,crossings){
  const out=[];
  for(const [id,name,width,stations,modules] of sites){
    const r=roads[id];
    if(r?.n!==name||r.w!==width||Boolean(r.one)!==(id===7||id===8||id===17||id===18||id===618))continue;
    const marks=laneMarks(r);
    // On the west parking aisle the angled bays project inside the
    // mapped road width. Leave room for bumpers beside the first crest.
    for(const [d,X,Z] of stations){
      // The painted triangles beside the 月明轩 shelter reach the edge
      // of both lanes, much closer to the kerbs than the other tables.
      const yue=id===20&&d===511.5;
      if(yue&&!yueLoop(r))continue;
      if(id===20&&d<300&&(!xiaofengRoad(r)||!yueLoop(r)))continue;
      const club=id===20&&(d===649.5||d===736.5);
      if(club&&!yiyunRoad(r))continue;
      const breeze=id===20&&d===910.5;
      if(breeze&&!breezeRoad(r))continue;
      const spring=id===20&&(d===1033.5||d===1084.5);
      if(spring&&!springRoad(r))continue;
      const half=yue||club||breeze||spring||id===20&&d<300?3.54:id===48?3.5:id===18?3:width/2-.7;
      if(d+1.5>r.len||r.L.some(a=>Math.abs(a-d)<1.5))continue;
      const [x,z,tx,tz]=at(r,d);
      if(Math.hypot(x-X,z-Z)>.085)continue;
      if(marks.some(([a,b])=>a<d+.96&&b>d-.96))continue;
      // Where tables adjoin a zebra, compare rectangles along the
      // lane. At the east lake junction 4 m centre spacing leaves
      // 4 - .94 - 1.60 = 1.46 m clear between the painted edges.
      if(crossings.some(([a,b,R])=>{
        if((yue||id===622&&d===763.5||id===6||id===4||id===48||id===705||id===620||id===580&&d===250.2)&&R===width/2&&Math.abs((a-x)*tz-(b-z)*tx)<.01)
          return Math.abs((a-x)*tx+(b-z)*tz)<(id===620?4:4.1);
        return Math.hypot(a-x,b-z)<=R+half+2;
      }))continue;
      const point=(u,v)=>[x+tx*u-tz*v,z+tz*u+tx*v];
      const band=!!modules||width===5.5&&id!==85&&id!==253&&id!==630||id===6&&d===184.5;
      out.push({x,z,tx,tz,d,r,half,point,table:!band,diagonal:band,centred:!band&&!(id===192&&(d===433.5||d===481.5)),
        count:id===192&&(d===433.5||d===481.5)?20:band?(modules??(id===6?36:22)):(id===48&&z<0||id===457)?11:id===5?12:Math.round(half*3.36)});
    }
  }
  return out;
}

// Move the cars straddling the painted ridges into adjacent spaces
// along the same kerb. Preserve their direction and the scene's random order.
export function clearTableParking(t){
  if(t.k!==4)return;
  eastTableParking(t);
  if(t.x===-189.5&&t.z===846.3)t.x=-195.7;
  if(t.x===-639.5&&t.z===-126.2)t.x=-646;
  if(t.x===112.6&&t.z===104.7){t.x=112.7;t.z=123.3}
  if(t.x===265.8&&t.z===366.4)t.x=272;
  if(t.x===234.9&&t.z===-109.8)t.z=-97.4;
  if(t.x===234&&t.z===249.7)t.z=243.5;
  if(t.x===95.5&&t.z===-358)t.z=-345.6;
  // Keep the hatching beside the College Road crossing clear. Both
  // parallel rows continue beyond the corresponding speed tables.
  if(t.x===252.4&&t.z===93)t.x=271;
  if(t.x===234.4&&t.z===69.9){t.x=234.5;t.z=57.5}
  if(t.x===258.6&&t.z===93)t.x=264.8;
  if(t.x===-156.9&&t.z===-355.6)t.z=-349.4;
  if(t.x===587.2&&t.z===92.7)t.x=574.8;
  if(t.x===389.8&&t.z===366.7)t.x=396;
  if(t.x===470.4&&t.z===366.9)t.x=464.2;
  if(t.x===606.7&&t.z===102.2)t.z=108.4;
  if(t.x===410.9&&t.z===-401.6)t.z=-407.8;
  if(t.x===605.6&&t.z===-176.7){t.x=605.8;t.z=-139.5}
  if(t.x===1064.1&&t.z===-377.3){t.x=1056.17;t.z=-378.42;t.s=4.69}
  if(t.x===1131.2&&t.z===-233.4){t.x=1134.64;t.z=-245.6;t.s=2.894}
  if(t.x===854.3&&t.z===-98.7)t.z=-104.9;
  // Three cars follow the inner kerb around the bend, including the
  // change of direction between successive segments of the road.
  if(t.x===848.4&&t.z===-344.4){t.x=841.94;t.z=-353.56;t.s=.727}
  if(t.x===845.3&&t.z===-349.3){t.x=837.69;t.z=-357.27;t.s=.9}
  if(t.x===850.8&&t.z===-339.1){t.x=845.3;t.z=-349.3;t.s=.59}
}
