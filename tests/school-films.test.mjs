import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene,Box3} from '../lib/three.module.min.js';
import {schoolLink} from '../school-tour.js';
import {filmSources,roomFilms,setFilmSource} from '../school-film-links.js';
import {schoolFilmViews,landmarkLook,landmarkViews} from '../photo-views.js';
import {busBays,schoolBusYard} from '../school-buses.js';
import {upperWestY} from '../academy-site.js';
import {nearestStop} from '../campus-guide.js';
import {groundStart} from '../campus-grounds.js';
import {rideStart} from '../ride-starts.js';
import {mapEye} from '../explore-photos.js';

test('each film cut has an elapsed source time, fixed eye and nearby walking start',()=>{
  const shots=[
    ['#flag2018',3,245.75,-153.38,'courtyard'],
    ['#plaza2018',97,302.85,-158.5,'upper'],
    ['#roof2018',99,300.7,-168.66,'pool'],
    ['#palms2018',102,314,-160,'courtyard'],
    ['#stool2018',106,297.3,-150.18,'upper'],
    ['#play2018',109,302.955,-164.03,'kick'],
    ['#grad2019',203,312,-319,'international'],
    ['#sideline2019',235,387,-339.35,'southcourts'],
    ['#north2019',42,276,-555,'field'],
    ['#pitch2019',70,260,-529,'bleachers'],
    ['#sports2019',218,309,-501,'bleachers'],
    ['#tents2019',302,358.53,-475.8,'tents'],
    ['#jump2019',335,354.86,-532.75,'jump'],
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
    assert.ok(Math.hypot(x-stop.x,z-stop.z)<67);
  }
});

test('only the film walk occupies the west yard, with a free aisle beside all five buses',()=>{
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
  assert.equal(cuts.length,27);
  setFilmSource(link,roomFilms.dance[1],true);
  assert.equal(link.textContent,'哔哩哔哩 · 8:10 ↗');
  assert.equal(link.href,'https://www.bilibili.com/video/BV1w4411K7jb/?t=490');
});
