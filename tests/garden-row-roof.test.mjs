import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenRowRoof} from '../garden-row-roof.js';
import {villas} from '../garden-lane.js';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
const key=(A,B)=>[A.slice(0,3).join(','),B.slice(0,3).join(',')].sort().join('/');
const dist=(A,B)=>Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]);

function check({rowPlan,front,width,depth}){
  const a=width/2-.12,b=depth/2-.12,k=rowPlan.jamb,high=9.48,h=high+.097;
  const P=(x,y,z)=>[x*front*rowPlan.mirror,y,z*front];
  const vertices=[],faces=[],caps=[],trim=[],edges=[];
  const tile={get nv(){return vertices.length},v(...v){vertices.push(v)},tri(...t){faces.push(t)}};
  const ceramic={get nv(){return trim.length},v(...v){trim.push(v)},tri(...t){edges.push(t)}};
  gardenRowRoof({a,b,k,high,ceramic,lin:c=>[c],P,N:P,tile,
    ridge:(A,B)=>caps.push(key(P(...A),P(...B))),red:rowPlan.red,rowPlan});
  const seams=new Map();
  let area=0;
  for(const t of faces){
    const [A,B,C]=t.map(i=>vertices[i]);
    const U=B.map((v,i)=>v-A[i]),V=C.map((v,i)=>v-A[i]);
    const cross=[U[1]*V[2]-U[2]*V[1],U[2]*V[0]-U[0]*V[2],U[0]*V[1]-U[1]*V[0]];
    assert.ok(cross[1]>0);
    area+=cross[1]/2;
    for(const [p,q] of [[A,B],[B,C],[C,A]]){
      for(let i=0;i<3;i++)near(p[i+3],cross[i]/Math.hypot(...cross));
      assert.deepEqual(p.slice(8),rowPlan.red);
      near(dist(p,q),2.27*Math.hypot(q[6]-p[6],q[7]-p[7]));
      const edge=key(p,q);
      seams.set(edge,(seams.get(edge)??0)+1);
    }
  }
  const H=h+rowPlan.rise,L=-a-.476,R=a+.476,D=-b-.476,F=b+.476,J=.77,K=k-.37;
  const footprint=(R-L)*(J-D)+(R-K)*(F-J);
  near(area,footprint);
  assert.equal(trim.length,54);
  assert.equal(edges.length,28);
  const areas={bottom:0,'#f7f6ef':0,'#994634':0};
  for(const t of edges){
    const [a,b,c]=t.map(i=>trim[i]);
    const [x,y,z]=b.map((v,i)=>v-a[i]),[X,Y,Z]=c.map((v,i)=>v-a[i]);
    const cross=[y*Z-z*Y,z*X-x*Z,x*Y-y*X],length=Math.hypot(...cross);
    for(const v of [a,b,c]){
      for(let i=0;i<3;i++)near(v[i+3],cross[i]/length);
      assert.equal(v[8],a[8]);
      if(a[4]===-1)near(v[1],h-.135);
    }
    areas[a[4]===-1?'bottom':a[8]]+=length/2;
  }
  const perimeter=2*(R-L+F-D);
  near(areas.bottom,footprint);
  near(areas['#f7f6ef'],perimeter*.086);
  near(areas['#994634'],perimeter*.049);
  const corners=[[L,D],[R,D],[R,F],[K,F],[K,J],[L,J]].map(([x,z])=>P(x,h,z));
  const eaves=corners.map((p,i)=>key(p,corners[(i+1)%6]));
  assert.deepEqual([...seams].filter(([,n])=>n===1).map(([edge])=>edge).sort(),eaves.sort());
  for(const n of seams.values())assert.ok(n<=2);
  const elbow=P((K+R)/2,H,(D+J)/2);
  const valley=key(corners[4],elbow);
  assert.equal(seams.get(valley),2);
  assert.ok(!caps.includes(valley));
  assert.equal(new Set(caps).size,7);
  for(const edge of caps)assert.equal(seams.get(edge),2);
}

test('96 narrow roofs have a continuous hip and open valley, with metric tile UVs',()=>{
  const narrow=villas.filter(v=>v.rowPlan&&v.row<18);
  assert.equal(narrow.length,96);
  narrow.forEach(check);
});
