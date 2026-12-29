import test from 'node:test';
import assert from 'node:assert/strict';
import {Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {concertSeats} from '../school-concert-seats.js';

for(const compact of [true,false])test('Concert chair profiles and open aisles, compact='+compact,()=>{
  const room=makeSchoolRoom(W=>{
    concertSeats(W);
    W.plane('plain',0,-.58,9.5,17,3.6);
  },compact,[-.58]);
  try{
    const meshes=room.scene.children.filter(o=>o.isMesh);
    assert.equal(meshes.length,1);
    const [bank]=meshes,{geometry:g}=bank;
    assert.equal(bank.material.map,null);
    assert.ok(g.index.count/3-2<=1850);
    const {position:p,color:c}=g.attributes;
    // Exclude the four vertices of the test floor.
    for(let i=0;i<p.count-4;i++){
      const x=Math.abs(p.getX(i)),z=p.getZ(i);
      assert.ok(x>=1.03&&x<=6.41&&z>=9.91&&z<=11.09);
    }
    const [floor]=room.floors;
    for(let i=-126;i<=126;i++)assert.ok(floor.safe(i/16,9.235));
    for(let i=0;i<=28;i++)for(const x of [-.74,.19,.74])assert.ok(floor.safe(x,9.235+i/16));
    assert.ok(floor.clear(.19,10.27));

    const hit=(x,y,z,dy,dz)=>new Raycaster(new Vector3(x,y,z),new Vector3(0,dy,dz),0,2)
      .intersectObject(bank,false)[0];
    const height=(x,z)=>hit(x,1,z,-1,0).point.y;
    for(const side of [-1,1])for(const row of [0,1]){
      const z=9.91+.59*row,y=-.58+.178*row;
      for(let i=-4;i<=4;i++){
        const x=side*3.7195+.589*i;
        assert.ok(!floor.safe(x,z+.22));
        // The blue back faces the stage and rises in the middle.
        const front=hit(x,y+.76,z+.14,0,1).face.a;
        assert.ok(c.getZ(front)>c.getX(front));
        assert.ok(height(x,z+.47)>height(x+.21,z+.47)+.025);
        assert.ok(Math.abs(height(x,z+.47)-y-.95)<.018);
        const back=hit(x,y+.76,z+.58,0,-1).face.a;
        assert.ok(c.getX(back)>c.getZ(back));
        for(const s of [-1,1])assert.ok(Math.abs(height(x+s*.2945,z+.19)-y-.624)<.001);
      }
    }
  }finally{room.dispose()}
});
