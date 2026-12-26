import {schoolRoute} from './itinerary.js';

// The school gate and the west shore are on one continuous southbound corridor.
// Keep explicit street choices separate from the free-ride junction lottery.
const startZ = -156, endZ = 553;
const labels = {
  en: {
    rides:'Guided rides', start:'School to Lake', detail:'Sunset · 709 m',
    school:'Gate to School', morning:'Morning', next:'Continue to lake',
    gate:'Roundabout ahead', exit:'First exit', east:'Head east', hongfu:'Hongfu Rd',
    right:'Right on Xueyuan Rd', south:'Clifford School', left:'School on left',
    guide: 'Guided', follow: 'Follow', override: 'Steer or brake to take over',
    initial: 'Clifford Lake', crossing: 'Straight across', shore: 'Lake on the left',
    arrived: 'Clifford Lake', done: 'Arrived', view: 'View from above', off: 'Back to free riding'
  },
  zh: {
    rides:'自动领骑', start:'学校到祈福湖', detail:'落日 · 709 米',
    school:'正门到学校', morning:'清晨', next:'继续前往祈福湖',
    gate:'前方环岛', exit:'从第一出口驶出', east:'向东直行', hongfu:'沿鸿福路直行',
    right:'右转进入学院路', south:'祈福英语实验学校', left:'学校在左侧',
    guide: '领骑中', follow: '跟随', override: '转向或刹车即可接管',
    initial: '前往祈福湖', crossing: '直行过路口', shore: '祈福湖在左侧',
    arrived: '祈福湖', done: '已到达', view: '俯瞰祈福湖', off: '已切换为自由骑行'
  }
};

export function lakeRoute(roads) {
  // Interpolate by north/south position, including any newly restored junctions.
  const street = (name,z) => roads.find(r => r.n===name && r.p[0][1]<z &&
    r.p.at(-1)[1]>z && r.p.every((p,i)=>!i || p[1]>r.p[i-1][1]));
  const school=street('学院路',startZ), lake=street('环湖西路',endZ);
  if(!school || !lake || school.p.at(-1).some((v,i)=>v!==lake.p[0][i]))return null;

  function target(z) {
    const r=z<lake.p[0][1]?school:lake;
    let k=1;
    while(k<r.p.length-1 && r.p[k][1]<z)k++;
    const a=r.p[k-1], b=r.p[k], t=(z-a[1])/(b[1]-a[1]);
    return {r,d:r.L[k-1]+t*(r.L[k]-r.L[k-1]),dir:1,x:a[0]+t*(b[0]-a[0])};
  }
  const start=target(startZ), finish=target(endZ);
  const course=[[start.x,startZ], ...school.p.filter(p=>p[1]>startZ),
    ...lake.p.slice(1).filter(p=>p[1]<endZ), [finish.x,endZ]];
  return {target,course};
}

export function lakeTour(roads, $, lang) {
  const lake=lakeRoute(roads), school=schoolRoute(roads);
  let route=lake, position=0;
  const custom=()=>route!==lake && route!==school;
  const length=()=>route===lake?endZ-startZ:route.length;
  function schoolCue(t){
    const [circle,exit,hongfu,turn]=school.turns;
    if(position<circle-25)return t.gate;
    if(position<exit)return t.exit;
    if(position<hongfu-20)return t.east;
    if(position<turn-45)return t.hongfu;
    if(position<turn+3)return t.right;
    return position>school.length-65?t.left:t.south;
  }
  const panel=$('journey'), start=$('bTour'), hud=$('hud');
  let active=false, arrived=0, z=startZ, lastCue='', lastDistance='', lastNotice='';
  const words=()=>labels[lang()];
  function show() {
    const t=words();
    if(arrived)$('bLake').textContent=custom()?(lang()==='zh'?'查看地图':'View on map'):route===school?t.next:t.view;
    const distance=Math.max(1,Math.round(length()-position));
    const cue=custom()?(arrived?route.finish[lang()]:route.cue(position,lang())):
      route===school?(arrived?t.south:schoolCue(t)):
      arrived?t.arrived:z>370?t.shore:z>36 && z<95?t.crossing:t.initial;
    const caption=arrived?t.done:distance+(lang()==='zh'?' 米':' m');
    const notice=arrived?t.done+' · '+cue:custom()?route.cue(position,lang(),true):cue;
    if(notice!==lastNotice){
      $('tourNotice').textContent=notice;
      lastNotice=notice;
    }
    if(lastCue!==cue) {
      $('tourCue').textContent=cue;
      lastCue=cue;
    }
    if(lastDistance===caption)return;
    lastDistance=caption;
    $('tourDistance').textContent=caption;
    $('tourFill').style.transform='scaleX('+(arrived?1:Math.max(0,position/length()))+')';
  }
  function stop() {
    active=false;
    arrived=0;
    panel.hidden=true;
    $('bLake').hidden=true;
    delete panel.dataset.state;
    hud.classList.remove('onTour');
  }
  return {
    get active(){return active},
    get remaining(){return length()-position},
    get planned(){return custom()},
    get destination(){return custom()?route.finish:null},
    get atSchool(){return !!arrived && route===school},
    startAt(kind){return (kind==='school'?school:lake)?.course[0]},
    get override(){return words().override},
    get off(){return words().off},
    button(following,normal) {return active?(following?words().guide:words().follow):normal},
    ui(air) {
      start.hidden=!air || !lake;
      $('bSchool').hidden=!air || !school;
      $('guidedRides').hidden=!air || !(school || lake);
      $('ridesTitle').textContent=words().rides;
      $('schoolName').textContent=words().school;
      if(school)$('schoolDetail').textContent=words().morning+' · '+Math.round(school.length)+(lang()==='zh'?' 米':' m');
      $('tourName').textContent=words().start;
      $('tourDetail').textContent=words().detail;
      if(active || arrived)show();
    },
    begin(kind='lake') {
      route=typeof kind==='object'?kind:kind==='school'?school:lake;
      if(!route)return stop();
      $('bLake').hidden=true;
      lastNotice=lastDistance='';
      position=0;
      z=startZ;
      active=true;
      arrived=0;
      panel.hidden=false;
      panel.dataset.state='riding';
      hud.classList.add('onTour');
      show();
    },
    stop,
    // Aim ahead of the actual bike, so waiting in traffic cannot advance the trip.
    target:bike=>custom()?route.target(position):route===school?school.target(bike):lake.target(bike.z+6),
    update(bike,dt) {
      if(arrived) {
        // Once the rider moves away, an onward ride would have the wrong origin.
        const [x,z]=route.course.at(-1);
        if(Math.hypot(bike.x-x,bike.z-z)>10)return stop();
        // Keep the action focusable for as long as the rider stays parked.
        if(custom() || (route===school && lake))return;
        arrived-=dt;
        if(arrived<=0)stop();
        return;
      }
      if(!active)return;
      z=bike.z;
      const match=custom()?route.project(bike,position):route===school?school.project(bike):{position:z-startZ,gap:Math.abs(bike.x-lake.target(z).x)};
      position=match.position;
      if(match.gap>16 || position< -20 || position>length()+10) {
        stop();
        return 'off';
      }
      if(position>=length()-1 && match.gap<7) {
        active=false;
        arrived=10;
        panel.dataset.state='arrived';
        $('bLake').hidden=route===school && !lake;
        show();
        return 'arrived';
      }
      show();
    },
    draw(ctx) {
      if(!active)return;
      ctx.save();
      ctx.strokeStyle='#f45721';
      ctx.lineWidth=6;
      ctx.beginPath();
      for(const [x,z] of route.course)ctx.lineTo(x,z);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(...route.course.at(-1),9,0,Math.PI*2);
      ctx.fillStyle='#fff';
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  };
}
