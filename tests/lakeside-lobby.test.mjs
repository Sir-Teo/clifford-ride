import test from 'node:test';
import assert from 'node:assert/strict';
import {classroomLobby} from '../lakeside-lobby.js';
import {campusFloor} from '../lakeside-site.js';
import {lin} from '../world.js';

test('lobby steps and timber slide meet at floor and play deck inside the door',()=>{
  const night=[],mats={},tops=[],boards=[];
  let triangles=0;
  classroomLobby({night,mats,lin,box(){triangles+=12},buf:m=>({quad(a,b,c,d,n){
    triangles+=2;
    if(m!=='schoolInside')return;
    const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);
    const cross=u.map((_,i)=>u[(i+1)%3]*v[(i+2)%3]-u[(i+2)%3]*v[(i+1)%3]);
    assert.ok(n.reduce((sum,x,i)=>sum+x*cross[i],0)>0);
    for(const [x,y,z] of [a,b,c,d]){
      assert.ok(x>728&&x<734.1&&y>campusFloor&&y<campusFloor+3.07);
      assert.ok(Math.abs(z-717)<=2.75);
    }
    if(n[1]===1)tops.push([a,c]);
    if(n[0]<0&&n[1]>0&&b[2]-a[2]>.1)boards.push([a,c]);
  }})});
  const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6);
  assert.equal(tops.length,10);
  assert.equal(boards.length,5);
  for(const [a,c] of boards){
    near(a[1],campusFloor+.035);
    near(a[0],tops[0][0][0]);
    near(c[0],tops.at(-1)[1][0]);
    near(c[1],tops.at(-1)[1][1]);
  }
  for(let i=1;i<tops.length;i++){
    near(tops[i][0][0],tops[i-1][1][0]);
    near(tops[i][0][1]-tops[i-1][1][1],.144);
  }
  assert.ok(triangles<=410,triangles+' lobby triangles');
});
