import {nineProfile} from './luyi-nine.js';
import {first,southAxis} from './luyi-one.js';
import {southSeams,tenth} from './luyi-streets.js';

// The map and landing checks use the same rounded centrelines. Face
// the paired gates when starting a walk from the road.
export function luyiWalks(D){
  const lines=[];
  if(!D.luyiNine)return lines;
  function link(luyi,w,inset,p,zh,en,stop){
    const arch=p.length===2&&p[0][0]===p[1][0];
    lines.push({c:8,foot:true,luyi,w,inset,one:arch?1:undefined,p,stop,title:zh?[zh,en]:undefined});
  }
  // Round only the final positions. A rounded street centre would shift
  // some gate ends by a centimetre on the slopes.
  const cm=v=>Math.round(v*100)/100;
  function gate(number,w,inset,x,z,end,place){
    const X=cm(x),p=[[X,cm(z)],[X,cm(end)]];
    if(place&&x===place[0])link(number,w,inset,p,place[1],place[2],place[3]);
    else link(number,w,inset,p);
  }
  function side(number,street,gates,w,inset,length,place){
    for(const x of gates){
      const z=street.axis(x);
      gate(number,w,inset,x,z,z+length(x),place);
    }
  }
  // Follow the gap between the striped posts and the outside pavement
  // of the roundabout. See docs/luyi-first-stop.md and tests/luyi-ring-walk.cjs.
  link(1,1.64,.5,[[-113.5,16.42],[-113.5,22.6],[-110.73,27.6],[-110.73,32],
    [-111.45,33.9],[-111.58,36.06],[-102.88,41.66],[-100.95,43.26],[-99.55,44.8],
    [-97.88,47.36],[-94.2,51.19],[-92.85,52.95],[-93.8,56.7]],
    '一街凉亭','1st Street shelter',.255);
  // Cross the grass to the seats. Stop before the garden screens.
  link(1,1.5,.5,[[-111.45,33.9],[-79.4,33.9]],'林下长椅','Garden seats',.78);

  // May 2017. Follow the bend opposite the green 9 and red saloon.
  link(9,1.1,.5,[[98.9,-183.3],[94,-182.5],[87,-185.5],[83,-185.8],[74,-185.8]],
    '九街东口','9th St east end',.15);
  const nine=nineProfile(592);
  side(9,nine,nine.north,.9,.25,x=>x>87?-4:-2.9);
  side(9,nine,nine.south,1.4,.5,x=>x>87?5.9:6.4,[87.8,'九街红车旁','9th St red car',.44]);
  // The staggered arches stop before the stair recess on Tenth.
  side(10,tenth,tenth.north,1.7,.5,()=>-4.6);
  side(10,tenth,tenth.south,1.7,.5,x=>x>35?8.5:7.5,
    [80.1,'十街灯笼拱门','10th St lanterns',.44]);
  // The eastern parking bays are deeper on First.
  side(1,first,first.north,1.4,.5,()=>-4.3);
  side(1,first,first.south,1.4,.5,x=>x>70?6.1:5.1);
  // See docs/luyi-three.md for the blind and awning on opposite rows.
  const two=nineProfile(588),three=nineProfile(586);
  side(2,two,two.north,1,.25,x=>x>87?-4.3:x< -40?-3.7:-3.1,
    [88.7,'二街竹帘','2nd St bamboo blind',.73]);
  side(2,two,two.south,1,.25,x=>x>87?5.9:x>40?6.6:7.3);
  side(3,three,three.north,1,.25,x=>x>87?-4:x>40?-3.1:x> -40?-4.1:-3.5);
  side(3,three,three.south,1,.25,x=>x>87?6.5:x< -40?7.9:7.3,
    [88.7,'三街绿篷','3rd St green awning',.56]);
  const stripes=[-27.2,'南路条纹帘','South Rd stripes',.72];
  for(const x of southSeams)gate(4,1.4,.5,x,southAxis(x),x< -40?78.8:79.5,stripes);
  // The parking apron switches sides between Fifth and Sixth.
  const five=nineProfile(587),six=nineProfile(591);
  side(5,five,five.north,1.4,.5,()=>-6.4,[88.5,'五街花盆','5th St planters',.55]);
  side(5,five,five.south,.9,.25,x=>x< -40?3.3:x<30?4:3);
  side(6,six,six.north,.9,.25,x=>x< -40?-3.5:x===71?-2.9:-4.1);
  side(6,six,six.south,1.4,.5,x=>x===88.5?5.5:6.8,[88.5,'六街晾衣绳','6th St clothesline',.6]);
  // Pass the blue bin east of x = -72.7 on Seventh and use the
  // narrow ramp 30 cm west of the last northern arch on Eighth.
  const seven=nineProfile(589),eight=nineProfile(590);
  for(const post of seven.north){
    const x=post===-72.2?-71.88:post,z=seven.axis(x);
    gate(7,x===post?1.2:.9,.25,x,z,z-(x>80?4.7:3.8));
  }
  side(7,seven,seven.south,1.2,.5,x=>x>87?5.6:x>60?6.7:7.1,
    [88.4,'七街灰车罩旁','7th St covered car',.6]);
  for(const post of eight.north){
    const x=post>85?87.54:post,z=eight.axis(x);
    gate(8,post>85?.8:1.2,.25,x,z,post>85?-154.25:z-4.12);
  }
  const planters=[88.5,'八街盆栽墙','8th St planter wall',.6];
  for(const x of eight.south){
    const z=eight.axis(x);
    gate(8,1.2,.5,x,z,x>85?-143.28:z+6.95,planters);
  }
  // Only the southern row on Eleventh has garden screens.
  const eleven=nineProfile(594);
  side(11,eleven,eleven.south,1.4,.5,x=>x>80?5.7:7.25-x*.009);
  return lines;
}
