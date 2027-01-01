import {creeper,tiledColumn,vineSprig} from './academy-lawn.js';

// Lawn photograph. The clear width, bay spacing and number hidden by
// the trees are estimates. Keep the two ends open at the paving grade.
const inner=338.65,outer=342.35,start=-120.7,end=-83.3,bays=8;
const pitch=(end-start)/bays,lift=.057,ivory='#f4f1e9';
const uv=[[0,0],[1,0],[1,1],[0,1]],east=[1,0,0];

export function rearLawnGallery(W){
  vineSprig(W);
  const {box,ground}=W,mid=(start+end)/2,top=ground(340.4,mid)+3.5;
  const rnd=W.rng(1643),bark=W.lin('#69583f'),wire=W.lin('#504c45');
  for(const x of [inner,outer]){
    box('plain',x,top,mid,.36,.294,end-start+.46,ivory);
    box('white',x,top+.294,mid,.412,.067,end-start+.51,'#d6d3c7');
  }
  for(let i=0;i<=bays;i++){
    const z=start+pitch*i,y=ground(inner,z)+lift;
    tiledColumn(W,outer,z,top,lift);
    box('plain',inner,y-.02,z,.41,top-y+.055,.405,'#e5e4de');
    W.solid(inner,z,.41,.405);
    box('plain',340.5,top+.018,z,3.74,.265,.305,ivory);
    if(i===bays)break;

    const centre=z+pitch/2,pot=ground(inner,centre)+lift;
    W.cyl('plain',inner,pot,centre,.139,.324,'#973f31',8,.206);
    W.cyl('plain',inner,pot+.314,centre,.217,.053,'#b25440',8);
    W.solid(inner,centre,.43,.43);
    creeper(W,inner,pot+.347,centre,.29,.64+rnd()*.19,.304,rnd);

    // A slack line beneath the beam and a woody runner on its lip.
    // Reuse the double-sided white batch for the narrow strips.
    const B=W.buf('white',outer,z),edge=(t,h,d)=>[outer+d,top+h,z+pitch*t];
    const cable=(t,h)=>edge(t,.046-.45*t*(1-t)+h,.19);
    for(let j=0;j<4;j++){
      const l=j/4,r=(j+1)/4;
      B.quad(cable(l,0),cable(r,0),cable(r,.018),cable(l,.018),east,uv,wire);
    }
    B.quad(edge(0,.35,.209),edge(1,.35,.209),edge(1,.39,.209),edge(0,.39,.209),east,uv,bark);
    if(i%2){
      // Raised cream fittings with recessed dark centres. Their
      // function is unclear in the lawn view.
      box('white',outer+.187,top+.139,centre,.188,.328,.308,ivory);
      box('metal',outer+.285,top+.211,centre,.018,.151,.156,'#67635a');
      box('white',outer+.226,top+.457,centre,.221,.035,.332,'#ddd9cb');
      // A thin stem spirals just outside the 231 mm radius shaft.
      const base=ground(outer,z)+lift,turn=i%4===1?1:-1;
      const stem=(j,w)=>{
        if(j===10)return [outer+.209,top+.37,z+.24*w];
        const a=turn*(j-10)*.54+w;
        return [outer+.243*Math.cos(a),base+(top+.37-base)*j/10,z+.243*Math.sin(a)];
      };
      for(let j=0;j<10;j++){
        const a=turn*(j-9.5)*.54;
        B.quad(stem(j,-.066),stem(j,.066),stem(j+1,.066),stem(j+1,-.066),
          [Math.cos(a),0,Math.sin(a)],uv,bark);
      }
    }
    if(!W.mats?.academyVine)continue;
    const leaves=W.buf('academyVine',outer,z);
    for(const t of i%2?[.12,.61,.84]:[.17,.26,.74]){
      const H=.52+rnd()*.82,h=.36+.27*H;
      const leaf=(w,y)=>edge(t+w,y,.221);
      leaves.quad(leaf(-.033,h-H),leaf(.038,h-H),leaf(.033,h),leaf(-.038,h),
        east,uv,[.76,.93,.68]);
    }
  }
}
