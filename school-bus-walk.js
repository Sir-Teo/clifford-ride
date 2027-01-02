// The bus yard lies about 1.2 m above 学院路, two metres below the walk
// beside the classrooms. Both lanes at its ends and the two flights of
// steps between the beds are described in docs/bus-yard-surface.md.
import {clippedHedge} from './street-hedge.js';
import {vergeSprays} from './xueyuan-planting.js';
import {yardShade} from './school-bus-shade.js';
import {lanes,foot,loop,pathY,ramp,yardBox,classWalkY,steps} from './school-yard-plan.js';

const {left,right}=lanes;

const stone='#c6bfb2',rim='#e4e1d6',up=[0,1,0];
function approach(W,y,north){
  const {buf,ground:g,lin,solid}=W;
  const edge=north?-286:-202;
  const floor=buf('pave',265,edge),side=buf('plain',265,edge);
  const count=north?17:22;
  const at=(x,i)=>{
    const z=edge+((north?-302.5:foot(x))-edge)*i/count;
    return [x,ramp(x,z,g,y,north),z];
  };
  const quad=(B,q,n,c)=>B.quad(...q,n,q.map(([x,h,z])=>[(n[0]?h:x)*.46,z*.46]),lin(c));
  const cuts=[left,left+.19,264,265,265.5,266,right-.19,right];
  for(let i=0;i<count;i++){
    const a=north?i+1:i,b=north?i:i+1;
    for(let j=1;j<cuts.length;j++){
      const l=cuts[j-1],r=cuts[j];
      quad(floor,[at(l,a),at(l,b),at(r,b),at(r,a)],up,
        j===1||j===cuts.length-1?'#ad8774':i%5?'#c7c6bf':'#c4c0b6');
    }
    for(const u of [-1,1]){
      const x=u===1?right:left;
      const A=at(x,u===1?a:b),B=at(x,u===1?b:a);
      const low=([x,h,z])=>[x,g(x,z)-.08,z];
      quad(side,[A,B,low(B),low(A)],[u,0,0],'#b5b0a7');
    }
    if(i>=count-3)continue;
    const p=(x,j,h)=>{const [,v,z]=at(left,j);return [x,v+h,z]};
    const l=left-.145;
    quad(side,[p(l,a,.13),p(l,b,.13),p(left,b,.13),p(left,a,.13)],up,rim);
    quad(side,[p(left,a,.13),p(left,b,.13),p(left,b,0),p(left,a,0)],[1,0,0],stone);
    quad(side,[p(l,b,.13),p(l,a,.13),p(l,a,-1.15),p(l,b,-1.15)],[-1,0,0],stone);
  }
  const [,h,z]=at(left,count-3);
  W.box('plain',left-.072,h-.31,z,.145,.44,.028,stone);
  solid(left-.072,(edge+z)/2,.145,Math.abs(z-edge));
}

function pavement({buf,ground,lin},north){
  const edge=north?-286:-202,n=north?21:30;
  const p=(x,i)=>{
    const z=edge+((north?-306.45:loop(x))-edge)*i/n;
    return [x,pathY(x,z,ground),z];
  };
  const B=buf('pave',275.3,edge);
  for(let j=0;j<n;j++){
    const a=north?j+1:j,b=north?j:j+1;
    for(const [x,X] of [[274,274.16],[274.16,275.3],[275.3,276.44],[276.44,276.6]]){
      const q=[p(x,a),p(x,b),p(X,b),p(X,a)];
      B.quad(...q,up,q.map(([u,,v])=>[u*.37,v*.37]),lin(X-x<.2?'#b98d7a':j%5?'#d4cdc0':'#d0c8bb'));
    }
  }
}

// Concrete runs on from the lanes to a kerb right behind the school fence.
// Motorbikes and the turquoise canopy stand on this strip.
function apron({buf,ground,lin},y){
  const {x,z,Z}=yardBox,floor=buf('pave',x+1.7,(z+Z)/2),face=buf('plain',x,(z+Z)/2);
  for(let v=z;v<Z;v+=6){
    const q=[[x,v],[x,v+6],[257.5,v+6],[257.5,v]];
    floor.quad(...q.map(([a,b])=>[a,y,b]),up,q.map(([a,b])=>[a*.3,b*.3]),lin(v%12?'#a9a69b':'#b0ac9f'));
    face.quad([x,ground(x,v)-.1,v],[x,ground(x,v+6)-.1,v+6],[x,y,v+6],[x,y,v],[-1,0,0],[[0,0],[2,0],[2,.3],[0,.3]],lin(stone));
  }
}

const plate=(B,q,n,c)=>B.quad(...q,n,[[0,0],[1,0],[1,.2],[0,.2]],c);
// The wall under the classroom walk. It runs on a little at both ends
// until the grass banks have climbed to the walk.
function terrace({box,buf,lin,solid},y){
  const x=272.5,walk=classWalkY,ends=[-290.6,-197],wall=buf('plain',x,-244),rail='#465655';
  const runs=[ends[0],...steps.at.flatMap(c=>[c-steps.half,c+steps.half]),ends[1]];
  box('pave',(steps.top+277.13)/2,walk-.196,-244,277.13-steps.top,.196,84,'#ded8ca');
  for(let i=0;i<runs.length;i+=2){
    const a=runs[i],b=runs[i+1],l=Math.max(a,-286),r=Math.min(b,-202),L=b-a;
    box('pave',(x+steps.top)/2,walk-.196,(l+r)/2,steps.top-x,.196,r-l,'#ded8ca');
    wall.quad([x,y-.3,a],[x,y-.3,b],[x,walk-.1,b],[x,walk-.1,a],[-1,0,0],[[0,0],[L/3,0],[L/3,.7],[0,.7]],lin('#c9c5ba'),undefined,[.6,.6,1,1]);
    box('white',x,walk-.1,(a+b)/2,.24,.19,L,rim);
    for(const h of [.5,.93])box('metal',x,walk+h,(a+b)/2,.045,.045,L,rail);
    const n=Math.round(L/2.4);
    for(let k=0;k<=n;k++)box('metal',x,walk+.09,a+.05+(L-.1)*k/n,.05,.86,.05,rail);
    solid(x,(a+b)/2,.24,L);
  }
  const {foot,top,count,half}=steps,rise=(walk-y)/count,run=(top-foot)/(count-1);
  for(const z of steps.at){
    for(let k=0;k<count-1;k++)box('pave',foot+run*(k+.5),y-.05+rise*k,z,run+.012,rise+.05,2*half,k%2?'#cbc5b8':'#d2ccbf');
    for(const s of [-1,1]){
      // A sloping cheek on both sides.
      const v=z+s*(half+.09),line=(h,o)=>[foot,top].map(u=>[u,y+h+(walk-y)*(u-foot)/(top-foot),v+o]);
      for(const o of [-.09,.09]){
        const [a,b]=line(-.3,o),[d,c]=line(.24,o);
        plate(wall,o<0?[b,a,d,c]:[a,b,c,d],[0,0,Math.sign(o)],lin(stone));
      }
      const [a,b]=line(.24,-.09),[d,c]=line(.24,.09),[e,f]=[line(-.3,-.09)[0],line(-.3,.09)[0]];
      plate(wall,[a,d,c,b],up,lin(rim));
      plate(wall,[e,f,d,a],[-1,0,0],lin(stone));
      solid((foot+x)/2,v,x-foot,.18);
    }
  }
}

// The 02:28 flyover shows two rows of low beds with pale cross paths
// between them. Leave a through walk past the projecting classroom bays.
export function busWalk(W,y,cap){
  const {box,solid}=W,walk=classWalkY,{x:west}=yardBox;
  yardShade(W,y);
  apron(W,y);
  terrace(W,y);
  for(const z of [-286,-202]){
    cap((west+left)/2,z,left-west,.23);
    cap((right+272.5)/2,z,272.5-right,.23);
    approach(W,y,z===-286);
    pavement(W,z===-286);
  }
  const site={...W,ground:()=>walk};
  const beds=W.buf('plain',275,-244),tint=W.lin(stone);
  // The coping covers the top, and the base stays below the walkway
  // even at the southern turn. Shade the reveal under the pale lip.
  function face(x,z,X,Z,n){
    const low=walk-.242,high=walk+.179,u=Math.hypot(X-x,Z-z)/3;
    beds.quad([x,low,z],[X,low,Z],[X,high,Z],[x,high,z],n,
      [[0,0],[u,0],[u,.14],[0,.14]],tint,undefined,[.91,.91,.56,.56]);
  }
  for(let i=0;i<8;i++){
    const z=-269+10*i;
    for(const [x,w,d,h] of [[273.61,1.45,7.63,.57],[276.24,.73,8.64,.89]]){
      // The southernmost bed extends past the flat yard onto the slope.
      const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2;
      face(l,a,l,b,[-1,0,0]);face(r,b,r,a,[1,0,0]);
      face(r,a,l,a,[0,0,-1]);face(l,b,r,b,[0,0,1]);
      box('plain',x,walk+.179,z,w+.047,.061,d+.048,rim);
      clippedHedge(site,()=>x,z-d/2+.065,z+d/2-.065,w-.127,h+.025,
        i%3?[.49,.71,.31]:[.55,.77,.36],.23);
      solid(x,z,w,d);
      if(W.mats?.white&&W.rng){
        const sign=x>275?-1:1;
        vergeSprays(site,x,z-d/2+.08,z+d/2-.08,w-.14,h,sign);
      }
    }
  }
}
