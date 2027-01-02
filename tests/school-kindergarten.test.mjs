import test from 'node:test';
import assert from 'node:assert/strict';
import data from '../data/world.json' with {type:'json'};
import * as W from '../world.js';
import {kindergartenLift,makeKindergarten} from '../school-kindergarten.js';
import {lowerSchoolWall,kindergartenLink} from '../school-kindergarten-link.js';
import {rearWalkLift} from '../school-rear-walk.js';
import {at,hall,court,stair,first,eave,piers,columns,blueCourtWalk} from '../school-blue-plan.js';

W.setData(data);
W.prepRoads();
const shell=W.pts(W.D.buildings[767][4]);
function model(compact){
  const solids=[],boxes=[],posts=[],planes=[],pads=[],signs=[];
  const indexed=new W.Buf();
  const plants=makeKindergarten({compact,lin:W.lin,ground:W.ground,
    solid:(...a)=>solids.push(a),box:(...a)=>boxes.push(a),cyl:(...a)=>posts.push(a),
    sign:(...a)=>signs.push(a),buf:m=>({v:indexed.v.bind(indexed),tri:indexed.tri.bind(indexed),get nv(){return indexed.nv},quad:(...q)=>planes.push([m,...q])}),
    patch(x,z,X,Z,px,draw,lift){
      pads.push([x,z,X,Z,px,lift]);
      draw({fillRect(){},fill(){},beginPath(){},closePath(){},moveTo(){},lineTo(){},ellipse(){},arc(){}},X-x,Z-z);
    }});
  return {solids,boxes,posts,planes,pads,signs,indexed,plants};
}
function clear(x,z,solids){
  return solids.every(([X,Z,w,d,yaw=0])=>{
    const u=x-X,v=z-Z,c=Math.cos(yaw),s=Math.sin(yaw);
    return Math.abs(u*c-v*s)>w/2+.35||Math.abs(u*s+v*c)>d/2+.35;
  });
}
for(const compact of [false,true]){
  const {solids,boxes,posts,planes,pads,signs,indexed}=model(compact);
  const mode=compact?'compact':'full';
  test(mode+' court opens into the real rear walk under the upper gallery window',()=>{
    // The floor now runs back under the galleries on all four sides.
    assert.equal(kindergartenLift(362.45,hall.south+.01),0);
    assert.equal(kindergartenLift(343,-55),.081);
    assert.equal(kindergartenLift(hall.west,hall.north),.081);
    assert.equal(kindergartenLift(hall.east+.01,-41),0);
    for(const x of [361.55,362.45,363.35]){
      assert.equal(kindergartenLift(x,hall.south),rearWalkLift(x,hall.south));
      for(let z=-35;z< -12;z+=.1){
        assert.ok(!W.inside(shell,x,z)&&clear(x,z,solids),String([x,z]));
        assert.equal(Math.max(kindergartenLift(x,z),rearWalkLift(x,z)),.081);
      }
    }
    const bridge=planes.filter(([,a,b,,,n])=>n[2]===-1&&a[0]>360.5&&b[0]>360.5);
    assert.equal(bridge.filter(([m])=>m==='foyer').length,1);
    for(const [,a] of bridge)assert.ok(a[1]>37,'no low panel across passage');
    for(const [,x,y,z,w,,d] of boxes)
      if(Math.abs(x-362.45)<w/2+.75&&Math.abs(z-hall.south)<d/2+1.7)assert.ok(y>37);
    const corners=[[362.45,-34.1],[362.45,-53.2],[347.9,-53.2],[347.9,-34.1]];
    corners.forEach(([x,z],i)=>{
      const [X,Z]=corners[(i+1)%4];
      for(let j=0;j<=160;j++){
        const u=x+(X-x)*j/160,v=z+(Z-z)*j/160;
        assert.ok(clear(u,v,solids)&&!W.inside(shell,u,v),String([u,v]));
      }
    });
    for(const [x,z] of [[352.97,-43.83],[351.42,-40.3],[357.7,-43.83],[351.42,-46.1]])
      assert.ok(!clear(x,z,solids),'bridge, slides and stairs block the walker');
  });
  test(mode+' blue court stays within one patch, with three distinct chutes',()=>{
    assert.deepEqual(pads,[[343,-55,364.4,-32,20,.081]]);
    assert.equal(signs.length,1);
    const y=W.ground(353,-40);
    const chutes=[[],[]];
    for(const [m,a,b,c,d,n] of planes){
      assert.ok([...a,...b,...c,...d].every(Number.isFinite));
      assert.ok(Math.abs(1-Math.hypot(...n))<1e-6);
    }
    const {P,N,I,ni,nv}=indexed;
    // Eight posts, 28 rail bars and three swept chutes.
    assert.equal(nv,8*16+7*10+3*13*13*2);
    assert.equal(ni,3*(8*16+7*10+3*13*12*2));
    for(let i=0;i<nv;i++){
      const [x,h,z]=P.subarray(3*i,3*i+3);
      const [u,v,w]=N.subarray(4*i,4*i+3);
      assert.ok(Math.abs(Math.hypot(u,v,w)-127)<1);
      if(v<70)continue;
      if(Math.abs(x-351.42)<.01&&z> -43.08)chutes[0].push(h-y);
      if(Math.abs(z+43.83)<.01&&x>355.27)chutes[1].push(h-y);
    }
    for(let i=0;i<ni;i+=3){
      const [a,b,c]=I.subarray(i,i+3);
      assert.ok(a<nv&&b<nv&&c<nv);
      const delta=j=>[0,1,2].map(k=>P[3*j+k]-P[3*a+k]);
      const [x,y,z]=delta(b),[u,v,w]=delta(c);
      for(const j of [a,b,c])assert.ok((y*w-z*v)*N[4*j]+(z*u-x*w)*N[4*j+1]+(x*v-y*u)*N[4*j+2]>0);
    }
    for(const heights of chutes){
      assert.ok(Math.min(...heights)<.36&&Math.max(...heights)>1.37);
      assert.ok(new Set(heights).size>=12,'swept profile');
    }
    const tris=boxes.length*12+posts.reduce((s,c)=>s+4*c[7],0)+planes.length*2+ni/3;
    assert.ok(tris>0&&tris<=(compact?11100:13400),'geometry excluding ground patch and sign '+tris);
  });
}

test('the awards photo equipment fits below the five-pane window off the perimeter walk',()=>{
  for(const compact of [true,false]){
    const {solids,planes,posts,signs,boxes}=model(compact);
    // The nameplate now sits on the teal band between the two storeys.
    const floor=W.ground(353,-40)+.081;
    assert.ok(signs[0][2]>floor+first&&signs[0][2]+signs[0][6]<floor+first+1.35);
    const equipment=solids.filter(([x,z])=>x>352&&x<356.5&&z> -57.9&&z< -57);
    assert.equal(equipment.length,5);
    for(const [x,z,w,d] of equipment){
      assert.ok(z+d/2< -57&&kindergartenLift(x,z)>0);
      assert.ok(clear(x,-55.55,solids));
    }
    const cups=posts.filter(([,x,,z])=>x>354.7&&x<355&&z< -57.2);
    assert.equal(cups.length,2);
    const tread=planes.filter(([m,a])=>m==='plain'&&a[0]>352.38&&a[0]<353.7&&
      a[2]> -57.8&&a[2]< -57.02&&a[1]<34.1);
    // Wheel fans start at the top of the rim, unlike the upright stems.
    const rims=tread.filter(([,a,b,c,d,n])=>Math.abs(n[0])===1&&a[1]>b[1]&&a[1]>d[1]);
    assert.equal(rims.length,6*2*3);
    const hinged=planes.filter(([m,,,,,n])=>m==='foyer'&&n[1]>.3&&n[2]>.9);
    assert.equal(hinged.length,2);
    for(const [,a,b,c] of hinged){
      assert.ok(Math.abs(a[2]-c[2]-.133)<.002);
      assert.ok(a[1]>W.ground(a[0],a[2])+1.8);
    }
  }
});

test('the red awards stand fits under the gallery with the doorway, toy display and perimeter walk clear',()=>{
  for(const compact of [true,false]){
    const {solids,boxes,posts,planes}=model(compact);
    const steps=boxes.filter(([,x,,z,,,,c])=>Math.abs(z+58.33)<1e-6&&c==='#ad1725');
    assert.equal(steps.length,3);
    const [second,first,third]=steps;
    assert.ok(first[5]>second[5]&&second[5]>third[5]);
    assert.ok(Math.abs(first[1]-353.7)<.001);
    for(const [,x,y,z,w,h,d] of steps){
      assert.ok(y<W.ground(x,z)+kindergartenLift(x,z));
      assert.ok(z+d/2< -57.9&&x-w/2>351.44&&x+w/2<355.96);
      assert.ok(!clear(x,z,solids));
    }
    const pots=posts.filter(([,x,,z,r])=>Math.abs(z+57.94)<1e-6&&r===.252);
    assert.equal(pots.length,2);
    const frame=boxes.filter(([,x,y,z,w])=>Math.abs(z+54.68)<1e-6&&w===1.02&&x>350&&x<357.5);
    assert.equal(frame.length,2);
    // The pale box and red indicator are outside the left door jamb.
    const fixture=planes.filter(([m,a,b])=>m==='plain'&&a[0]>350.27&&b[0]<350.48&&
      a[2]>-59.1&&a[2]<-59.05);
    assert.equal(fixture.length,5);
    const [,base,,top]=fixture[0],[,lamp,,cap]=fixture[4];
    assert.ok(lamp[1]>=top[1]&&lamp[0]>base[0]&&cap[0]<top[0]);
    assert.ok(cap[0]<353.7-2.57-1.014/2);
    const pane=planes.find(([m,a,b])=>m==='foyer'&&Math.abs(a[2]+59.085)<1e-6&&Math.abs(b[0]-a[0]-3.586)<.001);
    assert.ok(pane&&Math.abs((pane[1][0]+pane[2][0])/2-first[1])<.001);
    // The picture and two plates sit outside the glass and inside the
    // door jambs. Keep them on the wall behind the presentation steps.
    const plates=planes.filter(([m,a])=>m==='plain'&&Math.abs(a[2]+59.064)<.0001);
    assert.equal(plates.length,3);
    assert.equal(plates.filter(([,a])=>a[0]<353.7).length,1);
    for(const [,a,b] of plates)for(const [x] of [a,b]){
      const offset=Math.abs(x-353.7);
      assert.ok(offset>3.586/2&&offset<2.57-1.014/2);
    }
    for(const [,x,y,z,w,h,d] of frame){
      assert.ok(h>7.3&&Math.abs(x-first[1])>2.6);
      assert.ok(pots.some(([,a])=>Math.abs(a-x)<1&&Math.abs(a-x)>w/2+.252));
      for(const [u,v,W,D] of solids.filter(([u,v])=>v> -57.9&&v< -57))
        assert.ok(Math.abs(x-u)>(w+W)/2||Math.abs(z-v)>(d+D)/2);
    }
    for(const [,x,,z] of pots)assert.ok(!clear(x,z,solids));
    const numerals=planes.filter(([m,a])=>m==='metal'&&Math.abs(a[2]+57.964)<.0001);
    assert.equal(numerals.length,12);
    for(const [,a,b,c,d,n] of numerals){
      assert.deepEqual(n,[0,0,1]);
      for(const [X,Y,Z] of [a,b,c,d])assert.ok(steps.some(([,x,y,z,w,h,D])=>
        Math.abs(X-x)<w/2&&Y>y&&Y<y+h&&Z>z+D/2&&Z<z+D/2+.005));
    }
    for(let x=346;x<=360;x+=.12)assert.ok(clear(x,-56.44,solids));
    for(let z=-58.6;z< -55.55;z+=.06)assert.ok(clear(346.5,z,solids),String(z));
  }
});

test('rear walkway has continuous jambs and both ground-floor openings below the lintels',()=>{
  for(const p of [shell,shell.slice().reverse()]){
    const walls=p.map((a,i)=>[...a,...p[(i+1)%p.length]]);
    const faces=[];
    const buf=()=>({quad:(a,b,c,d)=>faces.push([a,b,c,d])});
    for(const [x,z,X,Z] of walls){
      if(Math.min(x,X)>347.8||Math.max(x,X)<345.2||z< -79||z> -59.2)continue;
      assert.ok(lowerSchoolWall(buf(),[x,z],[X,Z],[0,0,1],32,45,W.ground,[1,1,1]));
    }
    const lintels=faces.filter(([a,b])=>Math.min(a[0],b[0])===345.2&&Math.max(a[0],b[0])===347.8);
    assert.equal(lintels.length,2);
    for(const [a] of lintels)assert.ok(a[1]-W.ground(a[0],a[2])>3);
    kindergartenLink({walls,ground:W.ground,buf,lin:W.lin});
    for(const x of [345.2,347.8])assert.ok(walls.some(([u,v,X,Z])=>x===u&&x===X&&v< -78.7&&Z===-59.2));
    for(const [x,z,X,Z] of walls)if(Math.min(z,Z)>=-79&&Math.max(z,Z)<=-59.2)
      assert.ok(Math.max(x,X)<=345.2||Math.min(x,X)>=347.8);
  }
});

test('both stair flights climb from the yard to an unbroken gallery behind the bow',()=>{
  const walk=blueCourtWalk(()=>0),top=walk.base+first;
  for(const side of [-1,1]){
    let y=walk.base;
    const go=(s,d)=>{
      const [x,z]=at(side*s,d);
      assert.notEqual(walk.pass(x,z,null,y),false,String([s,d,y]));
      const h=walk.level(x,z,y)??walk.base;
      assert.ok(Math.abs(h-y)<.2,'step '+[s,d,h-y]);
      y=h;
    };
    for(let d=-1.6;d<1.35;d+=.05)go(0,d);
    assert.ok(Math.abs(y-walk.base-stair.landing)<.001);
    for(let s=0;s<10.8;s+=.05)go(s,1.35);
    assert.ok(Math.abs(y-top)<.001);
    for(let d=1.35;d<4;d+=.05)go(10.9,d);
    assert.ok(Math.abs(y-top)<.001);
  }
  // All four sides join upstairs. The yard side stays closed by the parapet.
  const loop=[[340,-57.4],[340,-29.4],[366.9,-29.4],[366.9,-57.4]];
  loop.forEach(([x,z],i)=>{
    const [X,Z]=loop[(i+1)%4];
    for(let j=0;j<=200;j++){
      const u=x+(X-x)*j/200,v=z+(Z-z)*j/200;
      assert.ok(walk.pass(u,v,null,top)===true,String([u,v]));
      assert.ok(Math.abs(walk.level(u,v,top)-top)<.001);
    }
  });
  for(const [x,z] of [[353.7,-54.5],[351.75,-32.5],[363.9,-43.5]])
    assert.equal(walk.pass(x,z,null,top),false);
  assert.equal(walk.level(353.7,-57,walk.base),undefined,'the yard keeps its own floor');
});

test('columns, piers and the play frame leave the yard open to walk',()=>{
  for(const compact of [true,false]){
    const {solids,plants}=model(compact);
    for(const [x,z] of columns)assert.ok(!clear(x,z,solids));
    for(const s of piers)assert.ok(!clear(...at(s,.1),solids));
    assert.equal(plants.length,4);
    for(const {x,z} of plants)assert.ok(!clear(x,z,solids));
    assert.ok(eave>first*2&&court.west>hall.west);
  }
});
