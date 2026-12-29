// Between the shortenings in the roof strips are five leafy openings.
// At two of them a second, pale-edged rectangle continues to the east.
// Its use is uncertain, so keep the surfacing free of sport markings.
import {hujingSites} from './hujing-site.js';

// Derive the centre from the same two kerbs as the adjacent terraces.
// n is the strip from the north, independent of the skipped street numbers.
function middle(n,x){
  const s=hujingSites.find(s=>s.n===n);
  return s.z-s.side*1.75+s.slope*(x-s.x);
}
export const hujingCourts=[
  {n:11,x:23.2,w:25.1,d:18.4,dark:false},
  {n:19,x:23.8,w:25.4,d:18.7,dark:true}
].map(c=>({...c,z:middle(c.n,c.x)}));
export const hujingGreens=[[3,-35.5],[6,-8.5],[11,-11],[15,-10.5],[19,-10]]
  .map(([n,x])=>[x,middle(n,x)]);

export function hujingCourtPlants(compact=false){
  const plants=[];
  for(const [j,[x,z]] of hujingGreens.entries()){
    for(let i=0;i<8;i++){
      if(compact&&i%4===0)continue;
      const a=i*Math.PI/4+.24;
      plants.push({x:x+9*Math.cos(a),z:z+6.65*Math.sin(a),
        k:i===2||i===6?1:0,s:.87+.07*((i*3+j)%5)});
    }
    for(let i=0;i<14;i+=compact?2:1){
      const a=.4488*i;
      plants.push({x:x+10.62*Math.cos(a),z:z+8.43*Math.sin(a),
        k:2,s:1.1+.13*(i%3),c:i%5?[.94,1.21,.61]:[2.2,.68,.5]});
    }
  }
  // Do not advance the shared car paint or foliage seed when restoring
  // a missing grove on compact devices.
  if(compact)for(const [i,t] of plants.entries()){
    t.azimuth=i*2.4;
    if(t.k<2){
      t.stretch=.94+(i%5)*.04;
      t.c=[.84+(i%3)*.055,.97,.78];
    }
  }
  return plants;
}

// Keep narrow caps level with the same triangles as the visible paving.
export function courtHeight(x,z){
  if(x<9||x>38)return 0;
  for(const c of hujingCourts)if(Math.abs(x-c.x)<=c.w/2&&Math.abs(z-c.z)<=c.d/2)return .14;
  return 0;
}

export function hujingCourtDetails({ground,buf,lin,box,walls},compact=false){
  const edge=lin('#dbcdb7'),joint=lin('#a89b87');
  function patch(x,z,X,Z,tone,y){
    const point=(a,b)=>[a,ground(a,b)+y,b];
    const p=[point(x,z),point(x,Z),point(X,Z),point(X,z)];
    buf('pave',x,z).quad(...p,[0,1,0],p.map(([a,,b])=>[a*.46,b*.46]),tone);
  }
  for(const {x,z,w,d,dark} of hujingCourts){
    const field=dark?['#57575a','#575758']:['#c5b298','#c8b69f'];
    // Two light bands, with a thin inset line and darker paved panels.
    const steps=(c,length,n)=>[c-length/2,...Array.from({length:n+1},(_,i)=>
      c+(i/n-.5)*(length-.64)),c+length/2];
    const X=steps(x,w,compact?7:14),Z=steps(z,d,compact?5:10);
    for(let j=1;j<Z.length;j++)for(let i=1;i<X.length;i++){
      const p=i===1||i===X.length-1||j===1||j===Z.length-1;
      const left=X[i-1],right=X[i],near=Z[j-1],far=Z[j];
      const c=p?edge:lin(field[(i+j)%2]);
      patch(left,near,right,far,c,.14);
      if(!p&&i%3===0)patch(left,near,left+.028,far,joint,.153);
      if(!p&&j%3===0)patch(left,near,right,near+.03,joint,.153);
    }
    // A single sloping face per span closes the raised rim on mobile.
    function skirt(x,z,u,v,nx,nz){
      const p=[x,ground(x,z)+.14,z],q=[u,ground(u,v)+.14,v];
      buf('pave',x,z).quad(p,q,[u,q[1]-.38,v],[x,p[1]-.38,z],
        [nx,0,nz],[[0,0],[1,0],[1,.2],[0,.2]],edge);
    }
    for(const side of [-1,1]){
      if(compact){
        const a=x+side*w/2,b=z+side*d/2;
        for(let i=1;i<X.length;i++)skirt(X[i-1],b,X[i],b,0,side);
        for(let i=1;i<Z.length;i++)skirt(a,Z[i-1],a,Z[i],side,0);
        continue;
      }
      for(let i=1;i<X.length;i++){
        const a=(X[i]+X[i-1])/2,b=z+side*d/2;
        box('pave',a,ground(a,b)-.26,b,X[i]-X[i-1],.37,.083,edge);
      }
      for(let j=1;j<Z.length;j++){
        const a=x+side*w/2,b=(Z[j]+Z[j-1])/2;
        box('pave',a,ground(a,b)-.26,b,.083,.37,Z[j]-Z[j-1],edge);
      }
    }
  }
  for(const [x,z] of hujingGreens){
    // The small clearings are in the shade. Two seats face one another
    // either side of the open middle of each grove.
    for(const side of [-1,1]){
      const b=z+side*3,y=ground(x,b);
      for(const t of [-.68,.68]){
        box('metal',x+t,y-.3,b,.083,.77,.47,'#324542');
        box('metal',x+t,y+.29,b+.24*side,.07,.58,.056,'#324542');
      }
      if(compact){
        box('plain',x,y+.465,b,1.93,.054,.51,'#93654a');
        box('plain',x,y+.593,b+.21*side,1.93,.306,.045,'#9a6b4b');
      }else{
        for(let j=0;j<5;j++)box('plain',x,y+.465,b+(j-2)*.103,1.93,.054,.094,'#93654a');
        for(let j=0;j<3;j++)box('plain',x,y+.593+.106*j,b+.21*side,1.93,.094,.045,'#9a6b4b');
      }
      walls.push([x-.99,b,x+.99,b]);
    }
  }
  return hujingCourtPlants(compact);
}
