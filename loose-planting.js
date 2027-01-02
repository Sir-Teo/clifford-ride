// Untrimmed growth for kerbs, rails and wall feet, shared by every district.
// Sprays of the avenue planting atlas fan out of a line, so a metre costs
// about a dozen triangles and joins one batch. Callers pass the line and
// what the street view shows: height, width, tone, standing or hanging.
import {leafy} from './xueyuan-planting.js';

const bark=[[.16,.118,.078],[.2,.155,.11],[.118,.088,.06]];
// A round enough stem of three flat sides from one point to another.
function stem(W,[x,y,z],[X,Y,Z],r,c,taper=.6){
  const B=W.buf('plain',x,z),uv=[[0,0],[.1,0],[.1,.6],[0,.6]];
  for(let i=0;i<3;i++){
    const a=i*2.094,b=a+2.094,m=a+1.047,p=(t,k,x,y,z)=>[x+r*k*Math.cos(t),y,z+r*k*Math.sin(t)];
    B.quad(p(b,1,x,y,z),p(a,1,x,y,z),p(a,taper,X,Y,Z),p(b,taper,X,Y,Z),[Math.cos(m),0,Math.sin(m)],uv,c);
  }
}

export const tones={
  weed:[.17,.31,.075],dark:[.095,.19,.055],lime:[.22,.36,.085],moss:[.135,.25,.07],
  rust:[.30,.21,.07],bougainvillea:[.40,.085,.17],
};
const cells=[[.004,.506],[.504,.506]].map(([u,v])=>[[u,v],[u+.49,v],[u+.49,v+.49],[u,v+.49]]);

// at(t) gives [x,y,z] along the line, out is the horizontal unit vector
// away from the wall. hang turns the sprays over an edge.
export function looseStrip(W,at,length,out,{h=.5,w=.4,tone=tones.weed,seed=1,both=false,gaps=0,step=W.compact?1.15:.56}={},hang=false){
  if(length<.3||!leafy(W))return;
  const [mx,,mz]=at(length/2),B=W.buf('vergeSprays',mx,mz);
  const n=Math.max(1,Math.round(length/step)),[ox,oz]=out;
  let s=seed*9301+49297;
  const r=()=>(s=(s*9301+49297)%233280)/233280;
  // Two corners at the root and two at the tip, as [along, out, up].
  const card=(t,root,tip,half,tint,cell)=>{
    const [x,y,z]=at(Math.min(length-.05,Math.max(.05,t))),skew=(r()-.5)*.24;
    const p=(u,[o,v])=>[x-oz*u+ox*o,y+v,z+ox*u+oz*o];
    const q=[p(-half,root),p(half,root),p(half+skew,tip),p(-half+skew,tip)];
    const a=q[1].map((v,i)=>v-q[0][i]),b=q[3].map((v,i)=>v-q[0][i]);
    let N=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    // Face the street, or the sky when the card lies flat.
    const face=N[0]*ox+N[2]*oz,flip=(Math.abs(face)>.25*Math.abs(N[1])?face:N[1])<0;
    const uv=cells[cell].slice(),shade=hang?[.8,.8,.95,.95]:[.34,.34,1,1];
    if(flip){q.reverse();uv.reverse();shade.reverse()}
    // Light the sprays as one mass rather than by their own slant.
    const c=tint.map((v,i)=>v*(1+.16*(r()-.5)*(i===1?.6:1)));
    B.quad(...q,[ox*.55,.83,oz*.55],uv,c,undefined,shade);
  };
  for(let i=0;i<n;i++){
    const t=(i+.5)*length/n,k=.72+.5*r(),H=h*k,half=(W.compact?.62:.37)+.13*r(),e=.85+.3*r();
    if(r()<gaps)continue;
    const tint=tone.map(v=>v*e);
    if(hang){
      card(t,[-.1,-.04],[w*(.7+.5*r()),-H],half,tint,i&1);
      if(!W.compact||i%2)card(t+.2*(r()-.5),[.08,-.22],[-.05-.2*r(),.22+.3*H*r()],half*.9,tint,1-(i&1));
      if(!W.compact&&i%2)card(t+.25,[0,-.3*H],[w*.8,-H*1.45],half*.8,tint,i>>1&1);
      continue;
    }
    card(t,[w*.86,-.05],[w*.42,H*.86],half,tint,i&1);
    if(!W.compact||i%2)card(t+.22*(r()-.5),[w*.62,H*.4],[-.06,H*1.12],half*1.05,tint,1-(i&1));
    if(both)card(t,[-w*.86,-.05],[-w*.3,H*.9],half,tint,i&1);
    else if(!W.compact&&i%2)card(t+.3,[w*.9,.02],[w*1.35,H*.5],half*.75,tint,i>>1&1);
  }
}

// The airy crown of a small garden tree or tall shrub: tiers of sprays
// leaning out from the stem. Standing alone it is a rounded shrub, so never
// leave one in the air without a trunk.
export function looseCrown(W,x,y,z,r,h,tone,seed=1){
  if(!leafy(W))return;
  const B=W.buf('vergeSprays',x,z),n=W.compact?4:6;
  let s=seed*7919+13;
  const rnd=()=>(s=(s*9301+49297)%233280)/233280;
  for(let tier=0;tier<(W.compact?2:3);tier++)for(let i=0;i<n;i++){
    const a=(i+.5*tier+.35*rnd())*2*Math.PI/n,c=Math.cos(a),q=Math.sin(a),k=.75+.5*rnd();
    const R=r*k*[1,.95,.6][tier],lo=h*([.02,.24,.46][tier]+.2*rnd()),hi=lo+h*[.34,.44,.5][tier]*(.45+rnd());
    const half=r*(.5+.2*rnd()),p=(u,o,v)=>[x+c*o-q*u,y+v,z+q*o+c*u];
    const Q=[p(half,.1*r,lo),p(-half,.1*r,lo),p(-half,R,hi),p(half,R,hi)];
    // Seen from outside and below the sprays curve over the stem.
    const e=.78+.44*rnd(),t=tone.map(v=>v*e);
    B.quad(...Q.slice().reverse(),[c*.5,.86,q*.5],cells[i&1].slice().reverse(),t,undefined,[1,1,.4,.4]);
    B.quad(...Q,[c*.6,.5,q*.6],cells[i&1],t,undefined,[.3,.3,.72,.72]);
  }
}

// A small tree rooted in soil at y. The trunk runs up through the crown,
// forking low enough to show under the leaves. lean is a horizontal shift.
export function smallTree(W,x,y,z,{h=2.2,r=.9,crown=1.7,girth=.06,lean=[0,0],tone=tones.moss,seed=1}={}){
  const c=bark[seed%3],X=x+lean[0],Z=z+lean[1],fork=y+h*.55;
  const mid=[x+lean[0]*.55,fork,z+lean[1]*.55];
  stem(W,[x,y-.12,z],mid,girth,c,.8);
  stem(W,mid,[X,y+h+crown*.55,Z],girth*.8,c,.4);
  if(!W.compact)for(const d of [-1,1]){
    const a=seed*1.7+d*1.3;
    stem(W,mid,[X+r*.62*Math.cos(a),y+h+crown*.34,Z+r*.62*Math.sin(a)],girth*.55,c,.4);
  }
  looseCrown(W,X,y+h-.12*crown,Z,r,crown,tone,seed);
}

// A climber on a fence. rail(t) is the top of the rail, out the way to the
// street and soil the height it grows from, behind the fence. Woody stems
// rise to the rail, leaves fill the bars behind and spill over the front.
export function climber(W,rail,length,out,{soil,h=.6,w=.3,tone=tones.weed,seed=1}={}){
  if(length<.3)return;
  const [ox,oz]=out,back=t=>{const [x,y,z]=rail(t);return [x-ox*.07,y,z-oz*.07]};
  const n=Math.max(1,Math.round(length/(W.compact?1.7:1.2))),tall=rail(length/2)[1]-soil;
  for(let i=0;i<n;i++){
    const t=(i+.5)*length/n,a=back(t),b=back(Math.min(length-.05,t+.18*((seed>>i&1)?1:-1)));
    stem(W,[a[0],soil-.1,a[2]],[b[0],b[1]-.02,b[2]],.017,bark[(seed+i)%3],.7);
  }
  // Foliage behind the bars, from half way up to just above the rail.
  looseStrip(W,t=>{const [x,y,z]=back(t);return [x-ox*.05,y-tall*.55,z-oz*.05]},length,out,{h:tall*.6,w:.1,tone,seed:seed+5,step:W.compact?1.6:.9});
  looseStrip(W,rail,length,out,{h,w,tone,seed},true);
}
