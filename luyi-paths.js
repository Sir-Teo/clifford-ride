import {nineProfile} from './luyi-nine.js';
import {tenth} from './luyi-streets.js';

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
