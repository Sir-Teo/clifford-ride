import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene,Box3} from '../lib/three.module.min.js';
import {schoolRise,riseDuration,plazaTurn,turnDuration} from '../school-rise.js';
import {schoolLink} from '../school-tour.js';
import {filmSources,roomFilms,setFilmSource} from '../school-film-links.js';
import {schoolFilmViews,landmarkLook,landmarkViews} from '../photo-views.js';
import {busBays,schoolBusYard,graduationBus} from '../school-buses.js';
import {upperWestY} from '../academy-site.js';
import {nearestStop} from '../campus-guide.js';
import {groundStart} from '../campus-grounds.js';
import {rideStart} from '../ride-starts.js';
import {sideline,binZ} from '../school-sports-layout.js';
import {mapEye} from '../explore-photos.js';

test('each film cut has an elapsed source time, fixed eye and nearby walking start',()=>{
  const shots=[
    ['#flag2018',3,243.05,-154.07,'portico'],
    ['#plaza2018',97,302.85,-158.5,'gable'],
    ['#roof2018',99,300.7,-168.66,'pool'],
    ['#palms2018',102,314,-160,'twinpalms'],
    ['#stool2018',106,297.3,-150.18,'stool'],
    ['#play2018',109,302.955,-164.03,'kick'],
    ['#rise2019',86,304.5,-295,'ascent'],
    ['#plaza2019',120,304.5,-309,'square'],
    ['#grad2019',203,293.25,-301,'graduation'],
    ['#sideline2019',235,395.82,-339.31,'sideline'],
    ['#north2019',42,276,-555,'northbend'],
    ['#pitch2019',70,260,-529,'startline'],
    ['#skipping2019',157,300,-557,'skipping'],
    ['#twin2019',161,335.14,-543.9,'goal'],
    ['#sports2019',218,309,-501,'midfield'],
    ['#tents2019',302,358.53,-475.8,'tents'],
    ['#jump2019',335,354.86,-532.75,'sandpit'],
    ['#buses2022',145,238,-315,'coaches'],
    ['#buswest2023',76,231,-598.15,'xueyuan'],
    ['#busone2023',374,242.1,-589.3,'xueyuan']
  ];
  assert.deepEqual(shots.map(s=>s[0]),Object.keys(filmSources));
  assert.deepEqual(Object.keys(filmSources),Object.keys(schoolFilmViews));
  assert.equal(new Set(Object.values(filmSources).map(s=>s[0])).size,5);
  for(const [hash,t,u,v,id] of shots){
    assert.equal(landmarkViews[hash],schoolFilmViews[hash]);
    const [video,time]=filmSources[hash];
    assert.match(video,/^BV[0-9A-Za-z]{10}$/);
    assert.equal(time,t);
    const {x,z}=mapEye(landmarkLook(hash,()=>30));
    assert.ok(Math.hypot(x-u,z-v)<1e-6);
    const target=landmarkViews[hash][2];
    assert.equal(target,id==='xueyuan'?'#xueyuan':'#campus/'+id);
    const stop=groundStart(target)||rideStart(target);
    if(video==='BV1CJ41127ms'){
      const {yaw}=landmarkLook(hash,()=>30);
      assert.ok(Math.hypot(x-stop.x,z-stop.z)<.8,hash);
      assert.ok(Math.cos(yaw+stop.h)>.99,hash);
    }else if(['#rise2019','#grad2019','#plaza2019'].includes(hash)){
      assert.ok(Math.hypot(x-stop.x,z-stop.z)<=2,hash);
      assert.ok(Math.cos(landmarkLook(hash,()=>30).yaw+stop.h)>.9999,hash);
    }else if(hash.endsWith('2018')&&id!=='pool'){
      assert.ok(Math.hypot(x-stop.x,z-stop.z)<4,hash);
      assert.ok(Math.cos(landmarkLook(hash,()=>30).yaw+stop.h)>.97,hash);
    }else assert.ok(Math.hypot(x-stop.x,z-stop.z)<67);
  }
});

test('Court walk faces west from the graduation view with room to pass the bins',()=>{
  const eye=mapEye(landmarkLook('#sideline2019',()=>30));
  const {x,z,h}=groundStart('#campus/sideline');
  assert.equal(nearestStop(x,z).id,'sideline');
  assert.ok(Math.hypot(x-eye.x,z-eye.z)<.05);
  assert.ok(Math.sin(h)<-.999);
  assert.ok(z>sideline+.5&&z<binZ-.5);
});

test('the west yard has a free aisle beside all five school buses',()=>{
  const scene=new Scene(),buses=schoolBusYard(scene);
  const {x,z,h}=groundStart('#campus/coaches');
  assert.equal(nearestStop(x,z,true).id,'coaches');
  assert.notEqual(nearestStop(x,z,false).id,'coaches');
  buses.show(false);
  assert.equal(scene.children.length,0);
  buses.show(true);
  const [fleet]=scene.children;
  assert.equal(fleet.children.length,3);
  assert.equal(busBays.length,5);
  const box=new Box3().setFromObject(fleet);
  assert.ok(Math.abs(box.min.y-upperWestY)<.01&&box.max.y<upperWestY+3.4);
  assert.ok(box.min.z> -286&&box.max.z< -202&&box.min.x>257.5&&box.max.x<272.5);
  for(let i=-4;i<=4;i+=.1)
    assert.ok(!buses.blocked(x+i*Math.sin(h),z-i*Math.cos(h),.285));
  for(const [u,v] of busBays){
    assert.ok(buses.blocked(u,v,.285));
    assert.ok(buses.blocked(u,v-5.79,.285));
    assert.ok(!buses.blocked(u,v-6.1,.285));
  }
  for(let z=-285;z< -203;z+=.175)for(const x of [262,267.5,271.5])
    assert.ok(!buses.blocked(x,z,.285));
  buses.show(false);
  assert.equal(fleet.visible,false);
  for(const [u,v] of busBays)assert.ok(!buses.blocked(u,v,.285));
  buses.show(true);
  assert.equal(fleet.visible,true);
  assert.equal(scene.children.length,1);
});

test('indoor timecodes select existing shots and clear between views',()=>{
  const link={removeAttribute(name){delete this[name]}};
  const cuts=[];
  for(const [id,list] of Object.entries(roomFilms))for(const [view,source] of Object.entries(list)){
    assert.equal(schoolLink('#school/'+id+'/'+view)[1],Number(view)-1);
    cuts.push(id+'/'+view);
    setFilmSource(link,source,false);
    assert.equal(link.hidden,false);
    assert.match(link.href,/^https:\/\/www\.bilibili\.com\/video\/BV[0-9A-Za-z]{10}\/\?t=\d+$/);
    assert.match(link.textContent,/^Bilibili · \d+:\d\d ↗$/);
    setFilmSource(link,undefined,false);
    assert.equal(link.hidden,true);
    assert.equal(link.href,undefined);
    assert.equal(link.textContent,'');
  }
  assert.equal(cuts.length,48);
  assert.deepEqual(Object.values(roomFilms.stage).map(v=>v[1]),[26,196,65]);
  assert.deepEqual(Object.values(roomFilms.arena).map(v=>v[1]),[113,115]);
  setFilmSource(link,roomFilms.dance[1],true);
  assert.equal(link.textContent,'哔哩哔哩 · 8:10 ↗');
  assert.equal(link.href,'https://www.bilibili.com/video/BV1w4411K7jb/?t=490');
});

test('the graduation ascent clears the parapet and the plaza pan holds four headings',()=>{
  assert.equal(riseDuration,6);
  assert.deepEqual(schoolRise(-1),{height:0,tilt:0});
  let h=0;
  for(let i=0;i<=360;i++){
    const {height,tilt}=schoolRise(i/60);
    assert.ok(height>=h&&height-h<.25);
    assert.ok(tilt>=0&&tilt<.0873);
    h=height;
  }
  assert.ok(h>22&&h<23);
  assert.equal(schoolRise(8).height,h);
  assert.equal(turnDuration,16);
  for(let i=0;i<=4;i++)assert.equal(plazaTurn(i*4),i*Math.PI/2);
});

test('the 2019 coach stays in the painted school lane and leaves Gate 5 open',()=>{
  const scene=new Scene(),coach=graduationBus(scene);
  coach.show(true);
  const box=new Box3().setFromObject(scene.children[0]);
  assert.ok(box.min.z> -286&&box.max.z< -273&&box.min.x>257.5&&box.max.x<272.5);
  assert.ok(coach.blocked(269.4,-279,.285));
  assert.ok(!coach.blocked(269.4,-267,.285));
  for(let z=-311;z<=-306;z++)assert.ok(!coach.blocked(269.4,z,.285));
  coach.show(false);
  assert.ok(!coach.blocked(269.4,-279,.285));
});
