import test from 'node:test';
import assert from 'node:assert/strict';
import {bookmark,currentBookmark} from '../bookmark.js';

function tab(t){
  t.mock.timers.enable({apis:['setTimeout']});
  const url=new URL('https://example.test/ride/?quality=compact#school/hall');
  const nav={writes:0,blocked:true};
  globalThis.location=url;
  globalThis.history={
    state:{x:1},
    replaceState(){throw new DOMException('Rate limited','SecurityError')}
  };
  url.replace=hash=>{
    nav.writes++;
    if(!nav.blocked)url.hash=hash;
  };
  t.after(()=>{
    delete globalThis.location;
    delete globalThis.history;
  });
  return nav;
}

test('a burst of camera changes restores only the last view after the browser recovers',t=>{
  const nav=tab(t);
  for(let i=1;i<=8;i++)bookmark('#school/hall/'+i);
  assert.equal(location.hash,'#school/hall');
  assert.equal(currentBookmark(),'#school/hall/8');
  t.mock.timers.tick(250);
  assert.equal(nav.writes,9);
  nav.blocked=false;
  t.mock.timers.tick(750);
  assert.equal(location.href,'https://example.test/ride/?quality=compact#school/hall/8');
  assert.equal(nav.writes,10);
});

test('closing a view cancels a retry even if the walking URL was already visible',t=>{
  const nav=tab(t);
  bookmark('#school/hall/8');
  bookmark('#school/hall');
  nav.blocked=false;
  t.mock.timers.tick(1000);
  assert.equal(currentBookmark(),'#school/hall');
  assert.equal(nav.writes,1);
});

test('a pending camera cannot overwrite navigation outside the viewer',t=>{
  const nav=tab(t);
  bookmark('#school/hall/8');
  location.hash='#walkschool';
  nav.blocked=false;
  assert.equal(currentBookmark(),'#walkschool');
  t.mock.timers.tick(250);
  assert.equal(nav.writes,1);
  assert.equal(location.hash,'#walkschool');
});

test('a permanently blocked tab stops retrying',t=>{
  const nav=tab(t);
  bookmark('#school/hall/8');
  for(let i=0;i<10;i++)t.mock.timers.tick(4000);
  assert.equal(nav.writes,6);
  assert.equal(currentBookmark(),location.hash);
});

test('silent history failure still falls back to a fragment replacement',t=>{
  const nav=tab(t);
  history.replaceState=()=>{};
  nav.blocked=false;
  bookmark('');
  assert.equal(location.hash,'');
  assert.equal(nav.writes,1);
});
