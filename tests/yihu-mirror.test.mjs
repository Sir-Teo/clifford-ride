import test from 'node:test';
import assert from 'node:assert/strict';
import {Buf} from '../mesh-buffer.js';
import {driveMirror} from '../yihu-mirror.js';

test('both curved panes seat on the rolled lip and the visor clears the glass',()=>{
  for(const [x,z,yaw] of [[646.038,730.362,2.08],[698.91,742.02,-1.463]]){
    const mesh=new Buf(false),y=27;
    // Other fixtures share this world cell.
    mesh.v(0,0,0,0,1,0,0,0,1,1,1);
    driveMirror(mesh,x,y,z,yaw);
    const {nv,ni,I,P,C}=mesh;
    assert.equal(nv-1,110);
    assert.equal(ni/3,134);
    assert.ok(I.slice(0,ni).every(i=>i>=1&&i<nv));
    const roots=new Set(),glass=new Set();
    let hood=0;
    const H=Math.sqrt(.79**2-.399**2);
    for(let j=1;j<nv;j++){
      const [X,Y,Z]=P.slice(j*3,j*3+3);
      const d=(X-x)*Math.sin(yaw)+(Z-z)*Math.cos(yaw);
      const r=Math.hypot((X-x)*Math.cos(yaw)-(Z-z)*Math.sin(yaw),Y-y);
      const key=[X,Y,Z].join();
      const red=C[j*4]>3*C[j*4+1];
      if(!red)assert.ok(Math.abs(Math.hypot(r,H+d-.102)-.79)<.0001);
      if(Math.abs(d-.102)<.0001)(red?roots:glass).add(key);
      if(red&&d>.103){
        assert.ok(Y>y&&Math.hypot(r,H+d-.102)>.79);
        hood++;
      }
    }
    assert.equal(hood,9);
    assert.equal(roots.size,20);
    assert.deepEqual(roots,glass);
  }
});
