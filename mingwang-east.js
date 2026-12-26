// The smaller of the two uncovered plazas north of 5座. The November
// 2024 plan shows no stairs in this opening. The blue surface, shops and
// planted margins below the guard are interpretations. See docs/mingwang.md.
import {planterSprays} from './planter-sprays.js';
import {ShapeUtils,Vector2} from './lib/three.module.min.js';

const deck=[[717,-705],[750,-705],[750,-664],[717,-664]];
const y=27.38,grade=32.18;
const trim='#e9e0cc',stone='#c2b7a1',frame='#394743',steel='#abb6b5',brass='#bc9860';
const uv=[[0,0],[1,0],[1,1],[0,1]];
// The east rail sits back slightly from the fire access to tower 4.
export const eastCourtPlan=[
  [734.6,-701.55],[736.2,-701.55],[743.98,-698.64],[744.88,-697.93],
  [745.08,-696.86],[744.74,-695.38],[734.32,-670.1],[733.69,-669.1],
  [732.75,-668.39],[731.5,-668.1],[729.74,-668.1],[728.4,-668.49],
  [727.58,-669.25],[724.5,-674.31],[724.26,-675.09],[724.47,-676.25],
  [732.78,-699.82],[733.47,-700.97]
];

function surface(W,p,Y,col,holes=[],material='pave'){
  const b=W.buf(material,735,-685),k=b.nv,c=W.lin(col);
  const xy=loop=>loop.map(v=>new Vector2(...v));
  for(const [x,z] of [...p,...holes.flat()])b.v(x,Y,z,0,1,0,x/3,z/3,...c);
  for(const [a,r,s] of ShapeUtils.triangulateShape(xy(p),holes.map(xy)))b.tri(k+a,k+s,k+r);
}

// Increasing v faces into the court. All shop fittings stay below the
// overhanging rim. Using the same material batches as mingwang-court.js
// keeps the lights and glass consistent as the sun goes down.
function edge(W,[x,z],[X,Z]){
  const L=Math.hypot(X-x,Z-z),c=(X-x)/L,s=(Z-z)/L,yaw=Math.atan2(-s,c);
  const p=(u,v,h)=>[x+u*c-v*s,h,z+u*s+v*c];
  const box=(m,u,v,h,w,d,H,col)=>W.box(m,...p(u,v,h),w,H,d,col,yaw);
  const strip=(m,v,h,d,H,col)=>box(m,L/2,v,h,L,d,H,col);
  return {L,p,box,strip,normal:[-s,0,c]};
}

function frontage({L,box,strip}){
  const n=Math.max(1,Math.round(L/4.1)),w=(L-1.16)/n;
  strip('metal',.15,grade-.74,.35,.15,frame);
  strip('plain',.13,grade-.6,.45,.11,stone);
  for(let i=0;i<=n;i++){
    const u=.58+i*w;
    box('plain',u,.16,y,.32,.39,4.08,trim);
    box('plain',u,.21,y,.35,.39,.31,stone);
    box('metal',u,.21,y+.31,.35,.39,.045,brass);
    if(i===n)continue;
    const a=u+w/2,d=w-.32,door=i%3===1;
    box('foyer',a,.05,y+.03,d,.095,3.25,i%2?'#9eb9b4':'#819f9c');
    box('plain',a,.145,y,d,.27,door?.061:.24,stone);
    for(let j=1;j<4;j++)box('metal',u+.16+d*j/4,.136,y+.046,.055,.105,3.25,frame);
    box('metal',a,.143,y+2.63,d,.127,.086,frame);
    if(door)for(const dir of [-1,1])
      box('metal',a+dir*.143,.17,y+.92,.039,.173,.54,brass);
    box('metal',a,.15,y+3.24,d,.29,.82,frame);
    box('plain',a,.301,y+3.33,d-.17,.059,.59,i%2?'#a59073':'#7e5843');
    box('courtGlow',a,.304,y+3.203,d-.35,.138,.04,trim);
  }
}

function perimeter(W){
  for(const [i,a] of eastCourtPlan.entries()){
    const b=eastCourtPlan[(i+1)%eastCourtPlan.length];
    W.walls.push([...a,...b]);
    const section=edge(W,a,b),{L,p,normal,box,strip}=section;
    strip('plain',-.09,y-.08,.18,grade-y+.08,stone);
    strip('plain',.025,grade-.441,.184,.43,trim);
    strip('metal',.027,grade-.485,.202,.046,brass);
    if(L>5)frontage(section);
    else strip('plain',.06,y,.21,.28,trim);
    const n=Math.ceil(L/1.62);
    strip('metal',-.072,grade-.006,.13,.135,steel);
    strip('metal',-.072,grade+1.12,.096,.067,steel);
    for(let j=0;j<n;j++){
      const u=j*L/n,t=(j+1)*L/n;
      box('metal',u,-.072,grade,.047,.069,1.15,steel);
      const pt=(v,h)=>p(v,-.072,grade+h);
      W.buf('courtGlass',...a).quad(pt(u+.011,.09),pt(t-.011,.09),
        pt(t-.011,1.12),pt(u+.011,1.12),normal,uv,W.lin('#a0d0ca'));
    }
  }
}

// The indentation along the west side follows the line on the plan.
// Low planted seats leave a continuous walkway between the channel and
// the display windows. No swimming facility or water level is assumed.
export const eastChannel=[[735.85,-698.12],[737.05,-698.48],[740.51,-697.17],
    [741.41,-695.94],[741.2,-694.8],[732.84,-673.7],[731.8,-672.47],
    [730.08,-672.47],[728.55,-674.86],[728.86,-675.95],[731.37,-678.32],
    [732.23,-679.66],[734.41,-685.82],[734.4,-687.12],[733.18,-689.89],
    [733.22,-690.83]];

function garden(W){
  surface(W,eastChannel,y+.177,'#417e94',[],'courtTile');
  for(const [i,a] of eastChannel.entries()){
    const {strip}=edge(W,a,eastChannel[(i+1)%eastChannel.length]);
    strip('plain',0,y-.018,.238,.24,stone);
    strip('white',0,y+.222,.31,.076,trim);
    strip('metal',.133,y+.146,.04,.062,'#396b76');
  }
  for(const [a,b] of [[[731.6,-689.05],[730.11,-684.86]],[[729.78,-683.96],[728.48,-680.25]]]){
    const {L,box,strip}=edge(W,a,b);
    strip('plain',0,y,.93,.481,stone);
    strip('white',0,y+.481,1.05,.091,trim);
    box('plain',L/2,0,y+.572,L-.19,.78,.054,'#453c2c');
    for(let i=0;i<6;i++)
      box('hedge',(i+.5)*(L-.23)/6+.115,0,y+.622,(L-.23)/6-.014,.55,.176+.035*Math.sin(2*i),i%2?'#669247':'#87a758');
    planterSprays(W,a,b,y+.626,.78,.442);
    for(let j=0;j<4;j++)strip('plain',.51+j*.091,y+.47,.082,.058,'#966b4c');
    for(const u of [.22,L-.22])box('metal',u,.6,y,.064,.258,.478,frame);
  }
}

export function makeEastCourtMingwang(W){
  surface(W,deck,grade,'#b2bbbf',[eastCourtPlan]);
  surface(W,eastCourtPlan,y,'#c4c3bc');
  perimeter(W);
  garden(W);
}
