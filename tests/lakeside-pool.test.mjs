import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf} from '../world.js';
import {splashPool} from '../lakeside-yard.js';
import {plunge} from '../lakeside-site.js';

const boxes=[],posts=[],blocks=[],trim=new Buf(false);
splashPool({mats:{},Buf,buf:()=>new Buf(),details:{batch:()=>trim},
  box:(...q)=>boxes.push(q),cyl:(...q)=>posts.push(q),solid:(...q)=>blocks.push(q)});
const [[a,b],,[A,B]]=plunge;
test('pool slats cover the exposed channel and each board has two grips',()=>{
  const boards=boxes.filter(([m,,,z])=>m==='white'&&z>B&&z<B+.2);
  assert.equal(boards.length,21);
  const strips=[];
  for(let i=0;i<trim.nv;i+=4){
    const [x,y,z,,,,X,,Z]=trim.P.slice(i*3,i*3+9);
    strips.push({x,y,z,X,Z});
  }
  assert.equal(trim.ni,6*strips.length);
  const slats=strips.filter(q=>q.z-q.Z>.2);
  assert.equal(slats.length,76);
  assert.ok(slats[0].x>boards.at(-1)[1]+boards.at(-1)[4]/2);
  assert.ok(slats.at(-1).X<A&&slats.at(-1).X>A-.05);
  for(const [,x,y,z,w,h,d] of boards){
    assert.equal(strips.filter(q=>q.y>y+h&&q.y<y+h+.01&&q.x>x-w/2&&q.X<x+w/2&&
      q.Z>z-d/2&&q.z<z+d/2).length,2);
  }
});
test('the stair rails land on both posts and the umbrella leaves the approach clear',()=>{
  const rails=boxes.filter(([m])=>m==='metal');
  assert.equal(rails.length,2);
  for(const [m,x,y,z,,h,,,,,angle] of rails){
    const ends=posts.filter(([k,,,v])=>k===m&&v===z);
    assert.equal(ends.length,2);
    for(const [,X,Y,,,H] of ends)
      assert.ok(Math.abs(y+h/2+(X-x)*Math.tan(angle)-Y-H)<.001);
  }
  const poles=posts.filter(([m,,,,,h])=>m==='metal'&&h>2);
  assert.equal(poles.length,1);
  const [,x,,z]=poles[0];
  assert.ok(x<a&&z>b&&z<B-1.52);
  assert.ok(blocks.some(([u,v])=>u===x&&v===z));
});
