import test from 'node:test';
import assert from 'node:assert/strict';
import {DoubleSide,Raycaster,Vector3} from '../lib/three.module.min.js';
import {makeSchoolRoom} from '../school-room.js';
import {makeLab,labViews,labExit} from '../school-optics.js';
import {makeSecondary,secondaryViews,secondaryExit,readingBoard} from '../school-secondary.js';

for(const compact of [true,false]){
  for(const [build,views,turn,door,batches,tris] of [
    [makeSecondary,secondaryViews,secondaryExit,1.51,12,29000],
    [makeLab,labViews,labExit,3.46,7,18000] // Five bench taps are the last 2,500 or so.
  ])test(build.name+' has a clear door and return aisles, compact='+compact,()=>{
    const old=globalThis.document,grad={addColorStop(){}};
    const g=new Proxy({createLinearGradient:()=>grad},{get:(o,k)=>o[k]??(()=>{})});
    globalThis.document={createElement:()=>({getContext:()=>g})};
    let room;
    try{
      room=makeSchoolRoom(W=>{
        build(W);
        // A flush section of the landing, preserving the room mask's grid origin.
        W.plane('plain',-5.38,0,door,1.16,1.66);
      },compact);
      const meshes=room.scene.children.filter(o=>o.isMesh),floor=room.floors[0];
      assert.ok(meshes.length<=batches);
      assert.ok(meshes.reduce((n,m)=>n+m.geometry.index.count/3,0)<tris);
      for(const m of meshes)m.material.side=DoubleSide;
      const ray=(p,d,l)=>new Raycaster(new Vector3(...p),new Vector3(...d),0,l).intersectObjects(meshes,false)[0];
      const jamb=(h,offset)=>ray([-5.23,h,door+offset],[1,0,0],.8);
      for(const y of [.07,.96,1.57,2.45]){
        for(const d of [-.82,-.4,0,.4,.82])assert.ok(!jamb(y,d),'open at '+[y,d]);
        for(const d of [-.84,.84])assert.ok(jamb(y,d),'solid at '+[y,d]);
      }
      assert.ok(jamb(2.47,0));
      const p={x:-5.13,z:door};
      floor.move(p,5.13,0);
      assert.ok(Math.abs(p.x)<.001,'entrance to centre aisle');

      const reading=build===makeSecondary;
      if(reading){
        // The window stools have one tall opening beneath the badge.
        // The back row keeps a middle rail and two smaller openings.
        for(const [x,z,split] of [[4.386,3.124,false],[4.386,3.597,false],[-1.378,9.276,true]]){
          const front=y=>ray([x,y,z-.32],[0,0,1],.22);
          for(const y of [.074,.398])assert.ok(front(y));
          for(const y of [.154,.32])assert.ok(!front(y));
          assert.equal(!!front(.25),split);
          if(!split)assert.ok(Math.abs(front(.4).point.z-z+.156)<.0001);
        }
        // Two magnetic erasers on the narrow, fixed outer sections.
        for(const s of [-1,1])assert.ok(ray([2.418*s,2.16,.36],[0,0,-1],.23));
      }else{
        // The three microscope heads sit above one bench. The rail on
        // the other side is still present at the same height as before.
        for(const i of [-1,0,1])assert.ok(ray([-2.23+i*.954,1.4,2.139],[0,-1,0],.2));
        assert.ok(ray([2.23,1.4,1.946],[0,-1,0],.45));
        // Each carrier reaches its lower rim while leaving the lens clear.
        for(const x of [-2.23,2.23])for(let j=x<0?1:0;j<3;j++){
          const z=(j?2.23+j*2.86:2.05)-.104;
          const through=y=>ray([x-.31+j*.142,y,z],[1,0,0],.2);
          for(const y of [1.131,1.139,1.349])assert.ok(through(y));
          for(const y of [1.16,1.23])assert.ok(!through(y));
        }
        // The shelves reach under the front of every jar.
        for(const y of [1.06,1.56])for(const s of [-1,1]){
          const shelf=ray([s*.311,y-.04,10.156],[0,1,0],.05);
          assert.ok(shelf&&Math.abs(shelf.point.y-y)<.0001);
        }
      }
      const starts=reading?[[-3.93,7.24],[1.25,5.57],[2.5,8.52]]:[[-4.15,5.33],[4.16,8.23],[2.9,6.83]];
      for(const [x,,z] of views){
        const a=floor.start(x,z);
        starts.push([a.x,a.z]);
      }
      for(const [x,z] of starts){
        assert.ok(floor.safe(x,z));
        const q={x,z};
        for(let i=0;i<370&&q.x> -4.91;i++){
          const [X,Z]=turn(q.x,q.z)??[-5.22,door],s=.056/Math.hypot(X-q.x,Z-q.z);
          q.x+=s*(X-q.x);q.z+=s*(Z-q.z);
          assert.ok(floor.safe(q.x,q.z),'clear from '+[x,z]+' via '+[q.x,q.z]);
        }
        assert.ok(q.x<=-4.91&&Math.abs(q.z-door)<.5,'exit from '+[x,z]);
      }
    }finally{room?.dispose();globalThis.document=old}
  });
}

test('open house writing display fits the existing board and leaves the other displays unchanged',()=>{
  const titles=[],cards=[];
  const g={save(){},restore(){},rotate(){},translate(x,y){cards.push([x,y])},
    fillRect(){},fillText(ch){titles.push(ch)},beginPath(){},arc(){},fill(){},moveTo(){},lineTo(){}};
  for(const [title,seed] of [['HOW TO WRITE',1],['History',4]]){
    titles.length=cards.length=0;
    readingBoard({panel(){},art(name,w,h,paint){
      assert.deepEqual([name,w,h],['display'+seed,480,256]);
      paint(g,w,h);
    }},0,0,2,title,'#333',seed);
    assert.equal(titles.join(''),title.replaceAll(' ',''));
    assert.equal(cards.length,seed===1?18:12);
    assert.ok(cards.every(([x,y])=>x>32&&x<=448&&y>=40&&y<=(seed===1?232:215)));
  }
});
