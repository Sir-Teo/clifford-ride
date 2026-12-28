import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenVilla} from '../garden-villa.js';
import {Buf,rng,lin} from '../world.js';

function build(front,feature,width=9.6){
  const cells={},boxes=[],buf=m=>cells[m]??=new Buf();
  function box(m,x,y,z,w,h,d,c,yaw,rx=0,rz=0){
    assert.ok([x,y,z,w,h,d,yaw].every(Number.isFinite));
    assert.ok(w>0&&h>0&&d>0);
    const C=Math.abs(Math.cos(yaw)),S=Math.abs(Math.sin(yaw));
    const extX=Math.abs(x)+(w*C+d*S)/2,extZ=Math.abs(z)+(w*S+d*C)/2;
    const extra=y>8.9?.6:0;
    assert.ok(extX<=width/2+extra);
    // Include the two-millimetre lip over the enamel handrail.
    const balcony=feature&&y>=2.98&&y<4.354&&front*z>=6.35;
    const condenser=feature&&y>=6.18&&y<7&&front*z>6;
    assert.ok(extZ<=(balcony?7.69:condenser?6.62:6.5+extra));
    boxes.push([m,x,y,z,w,h,d,c,yaw,rx,rz]);
  }
  gardenVilla({x:0,z:0,width,depth:13,front,base:0,lo:-.4,
    box,buf,lin,rng,seed:163,fits:[],feature});
  return {cells,boxes};
}

test('both villa orientations and the balcony variant have tiled roofs and three glazed floors',()=>{
  for(const [front,feature] of [[1,false],[-1,false],[-1,true]]){
    const {cells}=build(front,feature);
    const {tile,dquPane:g}=cells;
    assert.equal(tile.ni,36);
    for(const cell of Object.values(cells)){
      assert.ok(cell.P.subarray(0,cell.nv*3).every(Number.isFinite));
      assert.ok(cell.I.subarray(0,cell.ni).every(i=>i<cell.nv));
    }
    const ids=new Set(),levels=new Set();
    let corner=0,returns=0;
    for(let j=0;j<g.nv;j+=4){
      const id=g.C[j*4+3];
      ids.add(id);
      const s=front*g.P[j*3];
      const v=front*g.P[j*3+2];
      levels.add(Math.floor(g.P[j*3+1]/3.16));
      if(v>6&&s>.5)corner++;
      if(s>4.5&&v>6)returns++;
      for(let i=j;i<j+4;i++){
        assert.equal(g.C[i*4+3],id);
        for(let k=0;k<2;k++)assert.ok([.0015,.2485].some(t=>Math.abs(g.U[i*2+k]-t)<1e-6));
      }
    }
    assert.equal(levels.size,3);
    assert.equal(corner,6);
    assert.equal(returns,3);
    assert.ok(ids.size>=37);
  }
});

test('the splayed west handrail spans the tiled posts and both side rails reach the wall',()=>{
  const {boxes,cells:{no2Ceramic:tile}}=build(-1,true);
  const rails=boxes.filter(([m,,y,z])=>m==='metal'&&z< -6.4&&y>3&&y<4.4);
  const tops=rails.filter(b=>b[5]===.016&&b[6]===.033);
  assert.equal(tops.length,3);
  // Each post starts just below the tiled deck surface. Measure its
  // four base corners from the actual tile faces, including the returns.
  const posts=[];
  for(let i=0;i<tile.nv;i+=4){
    const [x,y,z]=tile.P.subarray(3*i,3*i+3);
    if(Math.abs(y-3.178)>.0001||z> -7||Math.abs(tile.N[4*i+1])!==127)continue;
    const u=tile.P[3*i+6],v=tile.P[3*i+8];
    posts.push((a,b)=>(a-x)*(a-u)<0&&(b-z)*(b-v)<0);
  }
  assert.equal(posts.length,4);
  const inPost=(x,z)=>posts.some(inside=>inside(x,z));
  for(const [,x,,z,w,,,,yaw] of tops)for(const hand of [-1,1]){
    const r=hand*w/2;
    assert.ok(inPost(x+r*Math.cos(yaw),z-r*Math.sin(yaw)),'rail must reach its pier');
  }
  const side=rails.filter(b=>b[5]===.037&&b[6]>.8);
  assert.equal(side.length,2);
  for(const [,x,,z,,,d] of side){
    assert.ok(inPost(x,z-d/2));
    assert.ok(Math.abs(z+d/2+6.38)<.0001);
  }
  const centre=tops.find(b=>b[1]< -2&&b[1]> -2.5);
  assert.ok(Math.abs(Math.sin(centre[8]))>.18&&Math.abs(Math.sin(centre[8]))<.25);
  const pickets=rails.filter(b=>b[8]===centre[8]&&b[4]===.0035);
  assert.equal(pickets.length,12);
  for(const [,,,,,h] of pickets){
    assert.ok(Math.abs(h-.374*.54)<.001||Math.abs(h-.514*.54)<.001);
  }
  const crosses=rails.filter(b=>Math.abs(b[10])>.4&&b[8]===centre[8]);
  assert.equal(crosses.length,12,'three bays with paired upper and lower Xs');
  for(const [,,,,w,,,,,,tilt] of crosses){
    const rise=Math.abs(w*Math.sin(tilt));
    assert.ok(Math.abs(rise-.374)<.001||Math.abs(rise-.514)<.001);
  }
  for(const [,,,,,h,d] of rails)assert.ok(d<.4||h<.15);
  assert.equal(build(-1,false).boxes.filter(q=>q[3]<-7.5).length,0);
});

test('No. 2 terrace bosses have four sloping shoulders seated on each crossing',()=>{
  const {boxes,cells:{white:trim}}=build(-1,true);
  const bosses=boxes.filter(([m,,y,z,w,h])=>m==='metal'&&z<-6.4&&y>3&&w===.041&&h===.041);
  assert.equal(bosses.length,12);
  for(const [,x,y,z,,,d,,yaw] of bosses){
    const sides=new Set();
    for(let i=0;i<trim.nv;i+=4){
      const u=trim.P[i*3]-x,v=trim.P[i*3+2]-z;
      const along=u*Math.cos(yaw)-v*Math.sin(yaw),depth=-u*Math.sin(yaw)-v*Math.cos(yaw);
      const up=trim.P[i*3+1]-y-.0205;
      if(Math.abs(depth-d/2)>.0005||Math.abs(up)>.021||Math.abs(along)>.021)continue;
      const rise=trim.N[i*4+1]/127;
      const run=(trim.N[i*4]*Math.cos(yaw)-trim.N[i*4+2]*Math.sin(yaw))/127;
      if(Math.abs(rise)>.3)sides.add(rise>0?'top':'bottom');
      if(Math.abs(run)>.3)sides.add(run>0?'right':'left');
    }
    assert.equal(sides.size,4);
  }
});

test('foreground terrace piers have fourteen tiles across without crossing atlas seams',()=>{
  const {cells:{no2Ceramic:t}}=build(-1,true);
  let piers=0,returns=0,caps=0;
  for(let i=0;i<t.nv;i+=4){
    const [u,v,U,,x,V]=t.U.subarray(i*2,i*2+6);
    if(u*1024<704||v>.5)continue;
    assert.ok(u*1024>=710&&U*1024<=1016&&v*1024>=8&&V*1024<=506);
    assert.equal(x,U);
    if(t.N[4*i+1])continue;
    const across=(U-u)*1024/6,down=(V-v)*1024/6;
    if(down===80){
      assert.equal(across,t.N[4*i]?15:14);
      piers++;
    }else if(down===77){
      assert.equal(across,t.N[4*i]?15:16);
      returns++;
    }else if(down===4){
      // The wider side-post caps have 21 tiles across their long face.
      const side=Math.abs(t.P[3*i])<1.1||Math.abs(t.P[3*i])>4;
      assert.equal(across,side&&!t.N[4*i]?21:17);
      caps++;
    }
  }
  assert.equal(piers,8);
  assert.equal(returns,8);
  assert.equal(caps,16);
});

test('villa generation is deterministic',()=>{
  assert.deepEqual(build(1,true),build(1,true));
});

test('wider southern homes keep the porch and columns together with four extra windows per floor',()=>{
  const standard=build(1,false),wide=build(1,false,16.6);
  const entrance=({boxes})=>boxes.filter(b=>[1.405,.258,1.91,.108,1.79].includes(b[4]));
  const narrow=entrance(standard),broad=entrance(wide);
  assert.equal(broad.length,narrow.length);
  assert.ok(broad.length>=9);
  narrow.forEach((b,i)=>assert.ok(Math.abs(b[1]-broad[i][1])<1e-6));
  assert.equal(wide.cells.dquPane.nv-standard.cells.dquPane.nv,4*3*4);
});


test('No. 2 has three crossed panels per balcony, one shaded blue bay and a tiled coping',()=>{
  const {boxes,cells}=build(-1,true);
  for(const y of [3.16,6.32]){
    const bars=boxes.filter(([m,x,h,z,,,,,,,angle])=>
      m==='metal'&&Math.abs(angle)>.5&&h>y&&h<y+1.25&&z<-5.85&&z>-6.35);
    assert.equal(bars.length,6);
    for(let i=0;i<3;i++){
      const [r,s]=bars.slice(i*2,i*2+2);
      assert.equal(r[1],s[1]);
      assert.equal(r[10],-s[10]);
      assert.ok(r[1]>-.66&&r[1]<2.24);
    }
  }
  const {dquPane:g,no2Ceramic:t,no2Canopy:reflection}=cells;
  const blue=[];
  for(let i=0;i<g.nv;i++){
    const [x,y,z]=g.P.subarray(3*i,3*i+3);
    if(y>7&&x<0&&z<-6.2){
      blue.push([x,y,z]);
      assert.ok(g.C[4*i+2]>3*g.C[4*i]);
    }
  }
  assert.equal(blue.length,4);
  const ceramic=Array.from({length:t.nv},(_,i)=>t.P.subarray(i*3,i*3+3));
  const cap=ceramic.filter(([,y,z])=>y>9.6&&z<-6.84);
  assert.ok(cap.length>0);
  assert.equal(reflection.nv,8);
  assert.ok(!build(-1,false).cells.no2Ceramic);
});

test('the practice ring lies horizontally above the cabinet, left of both entrance posts',()=>{
  const {cells:{metal:ring,no2Acrylic:board}}=build(-1,true);
  // Measure from the board centre so a shifted mounting must carry its rim.
  // The opal film high on the other wing uses this same clear material.
  const panels=Array.from({length:board.nv/4},(_,j)=>board.P.subarray(j*12,j*12+12));
  const acrylic=panels.find(p=>Math.abs(p[1]-2.89)<1e-4);
  assert.ok(acrylic&&panels.some(p=>p[1]>6.9&&p[7]>8.8));
  const cx=(acrylic[0]+acrylic[3])/2,cz=acrylic[2]-.387;
  assert.ok(Math.abs(cx-3.254)<.001&&Math.abs(cz+6.481)<.001);
  const radii=[];
  for(let i=0;i<ring.nv;i++){
    const [x,y,z]=ring.P.subarray(3*i,3*i+3);
    assert.ok(x>2.24&&y>3.04&&y<3.08&&z<-6.2);
    radii.push(Math.hypot(x-cx,z-cz));
  }
  assert.ok(radii.length>0&&Math.min(...radii)>.21&&Math.max(...radii)<.24);
  // The sun should strike the outer face of the metal even with the
  // double-sided material. Test both triangles of every ring segment.
  for(let i=0;i<ring.ni;i+=3){
    const [p,q,r]=ring.I.subarray(i,i+3);
    const edge=t=>[0,1,2].map(axis=>ring.P[t*3+axis]-ring.P[p*3+axis]);
    const [a,b,c]=edge(q),[d,e,f]=edge(r);
    const [x,y,z]=ring.N.subarray(p*4,p*4+3);
    assert.ok(x*(b*f-c*e)+y*(c*d-a*f)+z*(a*e-b*d)>0);
  }
});

test('No. 2 entrance mat, shoes and dish meet the stone and darken their actual contact points',()=>{
  const {boxes,cells:{white}}=build(-1,true);
  const top=-.123;
  const points=[];
  for(let i=0;i<white.nv;i++){
    const [x,y,z]=white.P.subarray(i*3,i*3+3);
    if(Math.abs(y-top)<.0001&&white.N[4*i+1]===127)
      points.push([-x,-z,white.C[4*i]]);
  }
  assert.ok(points.length>3000&&points.length<4500);
  const at=(u,v)=>{
    let nearest=.05,value;
    for(const [x,z,c] of points){
      const d=Math.hypot(x-u,z-v);
      if(d<nearest){nearest=d;value=c}
    }
    assert.ok(value>0);
    return value;
  };
  const clear=at(-.79,5.56);
  const props=boxes.filter(([m,x,y,z,w,,d])=>m==='white'&&
    (w===.814&&d===.453||w===.093&&d===.215||w===.231&&d===.229));
  assert.equal(props.length,4);
  for(const [,,y] of props)assert.equal(y,top);
  for(const [,x,,z] of props)assert.ok(at(-x,-z)<.64*clear);
  const joint=boxes.find(([m,x,y,z,w,h])=>m==='metal'&&Math.abs(x-.673)<.0001&&w===.019&&h>2.48);
  assert.ok(joint&&joint[2]<-.08&&joint[2]+joint[5]>2.39);
});

test('the cupboard trays and shoe stand sit below the board on the stepped service side',()=>{
  const {boxes}=build(-1,true);
  const trays=boxes.filter(([,x,,,w,h])=>w===.303&&h===.176&&x>2.24);
  assert.equal(trays.length,4);
  assert.ok(trays.every((b,i)=>!i||b[2]>trays[i-1][2]+trays[i-1][5]));
  const feet=boxes.filter(([m,x,y,,w,h])=>m==='metal'&&x>4&&w===.018&&h===.83&&y===-.123);
  assert.equal(feet.length,4);
  assert.equal(new Set(feet.map(p=>p[1])).size,2);
  assert.equal(new Set(feet.map(p=>p[3])).size,2);
  const tiles=boxes.filter(([m,x,y,z,w,h])=>m==='white'&&x>1&&y>6.5&&z< -4.39&&h===.073);
  assert.ok(tiles.length>12);
  for(let i=1;i<tiles.length;i++)assert.ok(tiles[i][2]>tiles[i-1][2]);
});
