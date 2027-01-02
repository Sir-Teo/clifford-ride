import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeSchoolRoom} from '../school-room.js';
import {classroomBuilder} from '../school-international.js';
import {doorZ,width,floors,facilityStops,showcaseStops} from '../international-plan.js';
import {campusStart} from '../campus-guide.js';

const prev=globalThis.document;
function fakeCanvas(){
  const gradient={addColorStop(){}};
  const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,measureText:()=>({width:9})},{get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>g})};
}
// Waypoints a visitor should be able to walk, and furniture that stops them.
const plans={
  performing:{storey:5,walk:[[-4.48,doorZ],[-1.6,doorZ],[-1.6,4.4],[0,5.9],[0,9.2]],solid:[[.95,.74],[2.72,.72],[-2.95,5.9],[.74,3.02]]},
  periodicals:{storey:2,walk:[[-4.48,doorZ],[2,doorZ],[0,doorZ],[0,6],[-3.4,6],[0,6],[.2,9.2]],solid:[[-2.05,2.98],[2.05,2.98],[-4.16,4.78],[2.48,7.72],[-4.38,7.05],[4.16,5.05],[1.35,5.05]]},
  guidance:{storey:0,walk:[[-4.48,doorZ],[-3.6,doorZ],[-1.1,doorZ],[-.1,doorZ],[-.1,2.9]],solid:[[2.45,2.2],[-4.57,2.62],[-2.3,3.7],[-2.35,.46],[-.55,.5]]}
};
for(const compact of [true,false])for(const [id,plan] of Object.entries(plans)){
  test(id+' is furnished, walkable and light in '+(compact?'compact':'full'),()=>{
    fakeCanvas();
    let room;
    try{
      const d=floors[plan.storey].find(r=>r.id===id);
      room=makeSchoolRoom(classroomBuilder(plan.storey,d),compact);
      const floor=room.floors[0],meshes=room.scene.children.filter(m=>m.isMesh);
      for(let k=1;k<plan.walk.length;k++){
        const [[x,z],[a,b]]=[plan.walk[k-1],plan.walk[k]],n=Math.ceil(Math.hypot(a-x,b-z)/.03);
        for(let i=0;i<=n;i++){const p=[x+(a-x)*i/n,z+(b-z)*i/n];assert.ok(floor.safe(...p),'blocked at '+p)}
      }
      for(const p of plan.solid)assert.ok(!floor.safe(...p),'walks through '+p);
      let triangles=0;
      for(const m of meshes){
        const q=m.geometry.attributes.position;
        triangles+=m.geometry.index.count/3;
        assert.ok(q.array.every(Number.isFinite));
      }
      assert.ok(meshes.length<=8&&triangles<25000,[meshes.length,triangles].join(' '));
      if(process.env.SHOW)console.log(id,compact,meshes.length,triangles);
    }finally{room?.dispose();prev?globalThis.document=prev:delete globalThis.document}
  });
}

test('the added rooms open by link without joining the Open Day programme',()=>{
  assert.deepEqual(facilityStops.map(s=>s.id),['1010','reading','608']);
  for(const s of facilityStops){
    assert.equal(campusStart('#showcase/'+s.id),s);
    assert.ok(!showcaseStops.some(q=>q.id===s.id));
  }
  assert.equal(floors[5][0].no,608);
});

test('the rooms stay out of the first download',()=>{
  const app=readFileSync(new URL('../app.js',import.meta.url),'utf8');
  for(const f of ['performing','periodicals','guidance','paintings'])assert.doesNotMatch(app,new RegExp('from [\'"]./school-'+f));
});
