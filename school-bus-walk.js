// The west yard is level with the classrooms. The two shaded approaches
// descend to the Gate 5 apron and the outer edge of the drop-off loop.
import {clippedHedge} from './street-hedge.js';
import {vergeSprays} from './xueyuan-planting.js';
import {yardShade} from './school-bus-shade.js';

const left=263,right=267;
const clamp=t=>Math.max(0,Math.min(1,t));
// Overlap the kerb by a centimetre or two so there is no strip of
// exposed grass at the turn. The inner corner follows a 2.75 m radius.
const foot=x=>x<=265?-181.85+.165*(x-left):
  x<=265.5?-181.52+.21*(x-265):x<=266?-181.415+.41*(x-265.5):-181.21+.67*(x-266);
// Northern arm of road 409, along the diagonal kerb by Upper Elementary.
const loop=x=>-174.995+(x-274)*5.3/5.1;
function pathY(x,z,g){
  const start=.045+.103*(281-x)/14;
  const t=z< -286?clamp((-286-z)/20.45):clamp((z+202)/(loop(x)+202));
  return g(x,z)+.083+((z< -286?start:.13)-.083)*t;
}
function ramp(x,z,g,y,north){
  const base=g(x,z),t=clamp(north?(z+302.5)/16.5:(foot(x)-z)/(foot(x)+202));
  // The crossfall diminishes towards the level apron. At the west
  // boundary a low kerb retains the exposed edge of the concrete.
  const start=north?.148:.13;
  return base+start+(y-base-start)*t;
}
export function busWalkY(x,z,g,y){
  if(x>=left&&x<=right){
    if(z>=-302.5&&z< -286)return ramp(x,z,g,y,true);
    if(z> -202&&z<=foot(x))return ramp(x,z,g,y,false);
  }
  if(x>272.5&&x<=277.13&&z>=-286&&z<=-202)return y;
  if(x>=274&&x<=276.6&&z>=-306.45&&z<=loop(x))return pathY(x,z,g);
}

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

// The 02:28 flyover shows two rows of low beds with pale cross paths
// between them. Leave a through walk past the projecting classroom bays.
export function busWalk(W,y,cap){
  const {box,solid}=W;
  yardShade(W);
  for(const z of [-286,-202]){
    cap((257.5+left)/2,z,left-257.5,.23);
    cap((right+272.5)/2,z,272.5-right,.23);
    approach(W,y,z===-286);
    pavement(W,z===-286);
  }
  box('pave',274.815,y-.196,-244,4.63,.196,84,'#ded8ca');
  const site={...W,ground:()=>y};
  const beds=W.buf('plain',275,-244),tint=W.lin(stone);
  // The coping covers the top, and the base stays below the walkway
  // even at the southern turn. Shade the reveal under the pale lip.
  function face(x,z,X,Z,n){
    const low=y-.242,high=y+.179,u=Math.hypot(X-x,Z-z)/3;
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
      box('plain',x,y+.179,z,w+.047,.061,d+.048,rim);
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
