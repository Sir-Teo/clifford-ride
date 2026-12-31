import {nineProfile} from './luyi-nine.js';
import {first,southAxis} from './luyi-one.js';
import {southSeams,tenth} from './luyi-streets.js';

// The map and landing checks use the same rounded centrelines. Face
// the paired gates when starting a walk from the road.
export function luyiWalks(D){
  const lines=[];
  if(!D.luyiNine)return lines;
  function row(number,links){
    links((w,inset,p,zh,en,stop)=>{
      const arch=p.length===2&&p[0][0]===p[1][0];
      lines.push({c:8,foot:true,luyi:number,w,inset,one:arch?1:undefined,
        p:p.map(q=>q.map(v=>Math.round(v*100)/100)),stop,title:zh?[zh,en]:undefined});
    });
  }
  row(1,lawnLinks);
  row(9,ninthLinks);
  row(10,tenthLinks);
  // A signed distance follows the normal to the row. At each bend,
  // measure from the local street axis so the lane stays connected.
  function side(number,street,gates,w,inset,length,place){
    row(number,link=>{
      for(const x of gates){
        const z=street.axis(x),p=[[x,z],[x,z+length(x)]];
        if(place&&x===place[0])link(w,inset,p,place[1],place[2],place[3]);
        else link(w,inset,p);
      }
    });
  }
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
  row(4,southLinks);
  // The parking apron switches sides between Fifth and Sixth.
  const five=nineProfile(587),six=nineProfile(591);
  side(5,five,five.north,1.4,.5,()=>-6.4,[88.5,'五街花盆','5th St planters',.55]);
  side(5,five,five.south,.9,.25,x=>x< -40?3.3:x<30?4:3);
  side(6,six,six.north,.9,.25,x=>x< -40?-3.5:x===71?-2.9:-4.1);
  side(6,six,six.south,1.4,.5,x=>x===88.5?5.5:6.8,[88.5,'六街晾衣绳','6th St clothesline',.6]);
  row(7,seventhLinks);
  row(8,eighthLinks);
  // Only the southern row on Eleventh has garden screens.
  const eleven=nineProfile(594);
  side(11,eleven,eleven.south,1.4,.5,x=>x>80?5.7:7.25-x*.009);
  return lines;
}

// The shared arches on opposite sides of 绿怡十街 are staggered.
// Follow each opening from road 593, stopping before the stair recess.
// See docs/luyi-ten.md and docs/luyi-ten-east.md.
function tenthLinks(link){
  for(const x of tenth.north){
    const z=tenth.axis(x);
    link(1.7,.5,[[x,z],[x,z-4.6]]);
  }
  for(const x of tenth.south){
    const z=tenth.axis(x),p=[[x,z],[x,z+(x>35?8.5:7.5)]];
    if(x===80.1)link(1.7,.5,p,'十街灯笼拱门','10th St lanterns',.44);
    else link(1.7,.5,p);
  }
}

// May 2017, looking west from 绿怡东路. Follow the clear side of the
// bend opposite the green 9 and red saloon. See docs/luyi-nine.md.
function ninthLinks(link){
  link(1.1,.5,[[98.9,-183.3],[94,-182.5],[87,-185.5],[83,-185.8],[74,-185.8]],
    '九街东口','9th St east end',.15);

  // Stop before the garden screens. The last pair meets the turning lane.
  const street=nineProfile(592);
  for(const x of street.north){
    const z=street.axis(x);
    link(.9,.25,[[x,z],[x,z-(x>87?4:2.9)]]);
  }
  for(const x of street.south){
    const z=street.axis(x),p=[[x,z],[x,z+(x>87?5.9:6.4)]];
    if(x===87.8)link(1.4,.5,p,'九街红车旁','9th St red car',.44);
    else link(1.4,.5,p);
  }
}

// Follow the gap between the striped posts and the outside pavement
// of the roundabout. See docs/luyi-first-stop.md and tests/luyi-ring-walk.cjs.
function lawnLinks(link){
  link(1.64,.5,[[-113.5,16.42],[-113.5,22.6],[-110.73,27.6],[-110.73,32],
    [-111.45,33.9],[-111.58,36.06],[-102.88,41.66],[-100.95,43.26],[-99.55,44.8],
    [-97.88,47.36],[-94.2,51.19],[-92.85,52.95],[-93.8,56.7]],
    '一街凉亭','1st Street shelter',.255);
  // Cross the grass to the seats. Stop before the garden screens.
  link(1.5,.5,[[-111.45,33.9],[-79.4,33.9]],'林下长椅','Garden seats',.78);
}

// Twelve houses share six glazed stairs facing 绿怡南路. See docs/luyi-one.md.
function southLinks(link){
  for(const x of southSeams){
    const p=[[x,southAxis(x)],[x,x< -40?78.8:79.5]];
    if(x===-27.2)link(1.4,.5,p,'南路条纹帘','South Rd stripes',.72);
    else link(1.4,.5,p);
  }
}

// The east bends leave shallower approaches to the last southern gates.
// See docs/luyi-seven.md and docs/luyi-eight.md.
function seventhLinks(link){
  const street=nineProfile(589);
  // Pass the blue bin at x = -72.7 on its east side.
  for(const gate of street.north){
    const x=gate===-72.2?-71.88:gate,z=street.axis(x);
    link(x===gate?1.2:.9,.25,[[x,z],[x,z-(x>80?4.7:3.8)]]);
  }
  for(const x of street.south){
    const z=street.axis(x),p=[[x,z],[x,z+(x>87?5.6:x>60?6.7:7.1)]];
    if(x===88.4)link(1.2,.5,p,'七街灰车罩旁','7th St covered car',.6);
    else link(1.2,.5,p);
  }
}

function eighthLinks(link){
  const street=nineProfile(590);
  // The narrow ramp at the bend is offset 30 cm west of its arch.
  for(const gate of street.north){
    const x=gate>85?87.54:gate,z=street.axis(x);
    link(gate>85?.8:1.2,.25,[[x,z],[x,gate>85?-154.25:z-4.12]]);
  }
  for(const x of street.south){
    const z=street.axis(x),p=[[x,z],[x,x>85?-143.28:z+6.95]];
    if(x===88.5)link(1.2,.5,p,'八街盆栽墙','8th St planter wall',.6);
    else link(1.2,.5,p);
  }
}
