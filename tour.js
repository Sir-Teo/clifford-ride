// The school gate and the west shore are on one continuous southbound corridor.
// Keep explicit street choices separate from the free-ride junction lottery.
const startZ = -156, endZ = 553;
const labels = {
  en: {
    start: 'School to Lake at Sunset', detail: 'Guided ride · 0.7 km',
    guide: 'Guided', follow: 'Follow', override: 'Steer or brake to take over',
    initial: 'Clifford Lake', crossing: 'Straight across', shore: 'Lake on the left',
    arrived: 'Clifford Lake', done: 'Arrived', view: 'View from above', off: 'Back to free riding'
  },
  zh: {
    start: '落日骑行 · 从学校到祈福湖', detail: '自动领骑 · 0.7 公里',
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
  const route=lakeRoute(roads);
  const panel=$('journey'), start=$('bTour'), hud=$('hud');
  let active=false, arrived=0, z=startZ, lastCue='', lastDistance='';
  const words=()=>labels[lang()];
  function show() {
    const t=words();
    if(arrived)$('bLake').textContent=t.view;
    const distance=Math.max(1,Math.ceil(endZ-z));
    const cue=arrived?t.arrived:z>370?t.shore:z>36 && z<95?t.crossing:t.initial;
    const caption=arrived?t.done:distance+(lang()==='zh'?' 米':' m');
    // Announce directions once. Metres can change several times per second.
    if(lastCue!==cue) {
      $('tourCue').textContent=cue;
      lastCue=cue;
    }
    if(lastDistance===caption)return;
    lastDistance=caption;
    $('tourDistance').textContent=caption;
    $('tourFill').style.transform='scaleX('+(arrived?1:Math.max(0,(z-startZ)/(endZ-startZ)))+')';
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
    get remaining(){return endZ-z},
    get departure(){return route.course[0]},
    get override(){return words().override},
    get off(){return words().off},
    button(following,normal) {return active?(following?words().guide:words().follow):normal},
    ui(air) {
      start.hidden=!air || !route;
      $('tourName').textContent=words().start;
      $('tourDetail').textContent=words().detail;
      if(active || arrived)show();
    },
    begin() {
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
    target:bike=>route.target(bike.z+6),
    update(bike,dt) {
      if(arrived) {
        arrived-=dt;
        if(arrived<=0)stop();
        return;
      }
      if(!active)return;
      z=bike.z;
      const gap=Math.abs(bike.x-route.target(z).x);
      if(gap>16 || z<startZ-20 || z>endZ+10) {
        stop();
        return 'off';
      }
      if(z>=endZ-1 && gap<7) {
        active=false;
        arrived=10;
        panel.dataset.state='arrived';
        $('bLake').hidden=false;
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
