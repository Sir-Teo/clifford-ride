import test from 'node:test';
import assert from 'node:assert/strict';
import {diewuDoors,kangyiCentre} from '../diewu-doors.js';

const near=(a,b)=>assert.ok(Math.abs(a-b)<.0001,`${a} differs from ${b}`);

test('only a southern centre with paired balconies and two corner bays gets the hip',()=>{
  const south={side:'south'};
  assert.equal(kangyiCentre(south,18.301,2),true);
  assert.equal(kangyiCentre(south,22.602,3),true);
  assert.equal(kangyiCentre(south,22.602,2),false);
  assert.equal(kangyiCentre(south,20.4,3),false);
  assert.equal(kangyiCentre(south,10.2,1),false);
  assert.equal(kangyiCentre({side:'north'},22.602,3),false);
});

// Mock a level threshold and a downhill vestibule, in opposite directions.
for(const [L,bay,rise,bearing] of [[18.301,2,0,Math.PI-.011],[22.602,3,.67,.15]]){
  test('the tile hip meets the fixed sill and the steps meet the gate at '+rise+' m drop',()=>{
    const x=-180,z=655,y=16,lo=y+rise;
    const dx=Math.cos(bearing),dz=Math.sin(bearing),nx=-dz,nz=dx;
    const edge=u=>[x+dx*u,z+dz*u];
    const walkup={x,z,y,dx,dz,nx,nz,width:L/(bay*2+1),bay,edge:0,steps:3,grade:y-.48,
      low:y-.63,depth:3.21};
    const top={p:[edge(-L/2),edge(L/2)],lo,walkup,diewu:{side:'south'}};
    const faces=[];
    const local=([X,Y,Z])=>[(X-x)*dx+(Z-z)*dz,Y,(X-x)*nx+(Z-z)*nz];
    const ground=(X,Z)=>y-.53+(X-x)*.016+(Z-z)*.022;
    const buf=mat=>({quad(...args){
      faces.push({mat,p:args.slice(0,4).map(local),normal:args[4]});
    }});
    diewuDoors([top],{ground,buf,box(){}});
    // The two shaded side panels reach from the stucco to the glass.
    const lamps=faces.filter(f=>f.mat==='lobbyGlass');
    assert.equal(lamps.length,2);
    for(const {p} of lamps){
      const mid=(p[0][0]+p[1][0])/2;
      near(Math.abs(mid),1.103);
      assert.ok(p[2][0]-p[3][0]>p[1][0]-p[0][0]);
      const shell=faces.filter(f=>f.mat==='metal'&&f.p.every(([s,h,d])=>
        Math.abs(s-mid)<.121&&h>=y+1.485&&h<=y+1.934&&d>1.09));
      assert.equal(shell.length,7);
      for(const {p:points,normal} of shell){
        assert.ok(Math.abs(Math.hypot(...normal)-1)<.002);
        const rear=Math.min(...points.map(t=>t[2]));
        if(rear<1.15)near(rear,1.10);
      }
      const front=shell.find(f=>f.p.every(q=>Math.abs(q[2]-1.267)<.0001));
      near(p[0][2]-front.p[0][2],.004);
    }
    const tile=faces.filter(f=>f.mat==='tile');
    assert.equal(tile.length,1);
    const [a,b,c,d]=tile[0].p;
    near(a[0],-b[0]);near(c[0],-d[0]);
    assert.ok(c[0]<b[0]&&a[2]>c[2]&&b[0]<1.35);
    near(lo+3.32-c[1],.011);
    assert.ok(c[1]-a[1]>.65);
    const treads=faces.filter(f=>f.mat==='plain'&&f.normal[1]===1&&f.p[0][1]<=y);
    assert.equal(treads.length,3);
    for(const [i,{p}] of treads.entries()){
      near(p[0][1],walkup.grade+(i+1)*.16);
      near(p[0][2],1.37-.28*i);
      near(p[2][2],i===2?0:treads[i+1].p[0][2]);
    }
    const pavement=faces.filter(f=>f.mat==='pave').flatMap(f=>f.p);
    near(Math.max(...pavement.map(p=>p[2])),walkup.depth);
    for(const [s,h,v] of pavement){
      near(h,ground(x+dx*s+nx*v,z+dz*s+nz*v)+.055);
    }
  });
}
