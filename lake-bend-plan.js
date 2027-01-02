// The east bend of 环湖北路 and the straight down to the lake toilets, from
// the street views of May 2017. Data and heights shared by the builder, the
// walker and the tests. Distances named d count from the face of a kerb.
// Seen and inferred parts are listed in docs/street-view-lake.md.
import {northKerb,southKerb,reach} from './lake-drive-plan.js';

export const end=531.5,half=4.45;
// Centre line of the road between x 531 and z 531, as in data/world.json.
const spine=[[531,374.15],[536.7,377.9],[542.4,383.9],[546.5,391.1],[548.8,399],[549.2,407.3],[543.8,516.1],[543.7,end]];
function offset(o){
  return spine.map(([x,z],i)=>{
    const p=spine[Math.max(0,i-1)],q=spine[Math.min(spine.length-1,i+1)];
    const a=i?[x-p[0],z-p[1]]:[q[0]-x,q[1]-z],b=i<spine.length-1?[q[0]-x,q[1]-z]:a;
    const A=Math.hypot(...a),B=Math.hypot(...b),t=[a[0]/A+b[0]/B,a[1]/A+b[1]/B],l=Math.hypot(...t);
    const n=[-t[1]/l,t[0]/l],c=n[0]*-a[1]/A+n[1]*a[0]/A;
    return [x+n[0]*o/c,z+n[1]*o/c];
  });
}
export const centreAt=z=>{
  for(let i=3;i<spine.length;i++){
    const [a,b]=spine[i-1],[c,d]=spine[i];
    if(z<=d||i===spine.length-1)return a+(c-a)*(z-b)/(d-b);
  }
};
// Lake side kerb, and the outer kerb with the recess for parked cars.
export const west=[[reach,southKerb(reach)],...offset(half).slice(1)];
const outer=offset(-half);
export const eastX=z=>centreAt(z)+half;
export const recess={from:417.5,stub:[452,455.2],to:476.4,deep:10.6,wide:3.9};
const R=recess,X=z=>eastX(z);
export const eastLines=[
  [[reach,northKerb(reach)],...outer.slice(1,6),[X(R.from),R.from],[X(R.from)+2.4,R.from+1.6],[X(422)+4.6,422.4]],
  [[X(R.stub[0])+R.deep,R.stub[0]],[X(R.stub[0])+.9,R.stub[0]],[X(453)+.1,R.stub[0]+.8],[X(454)+.1,R.stub[1]-.6],[X(R.stub[1])+.8,R.stub[1]],[X(R.stub[1])+R.wide,R.stub[1]+.3],
    [X(R.to)+R.wide-.5,R.to],[X(R.to)+.6,R.to],[X(R.to+.7),R.to+.7],[X(516.1),516.1],[X(end),end]]];
// Carriageway floor of the two recesses, as quads of [x,z].
export const bays=[[418,421.5,2.6,5],[421.5,452,R.deep,R.deep],[452,452.8,.9,.1],[454.6,R.stub[1],.1,.8],[R.stub[1],R.to,R.wide,R.wide-.5]];

const near=(line,x,z)=>{
  let best=[99,0];
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[c,d]=line[i],u=c-a,v=d-b,L=u*u+v*v,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/L));
    const e=Math.hypot(x-a-t*u,z-b-t*v);
    if(e<best[0])best=[e,(u*(z-b)-v*(x-a))/Math.sqrt(L)];
  }
  return best;
};
// Metres behind the lake kerb (negative on the road side).
export const westOf=(x,z)=>{const [d,s]=near(west,x,z);return s>0?d:-d};
export const eastOf=(x,z)=>{let b=near(eastLines[0],x,z);const c=near(eastLines[1],x,z);if(c[0]<b[0])b=c;return b[1]<0?b[0]:-b[0]};
export const inBay=(x,z)=>bays.some(([a,b,w,v])=>z>a&&z<b&&x>eastX(z)-.3&&x<eastX(z)+Math.min(w,v));

// Ground heights at four points of the 12 m terrain grid: x, z, metres. The
// circles show level ground behind the bend where the map had a slope.
const levelled=[[554,368,26.1],[566,368,26],[554,380,25.7],[566,380,25.55]];
export function bendGrade({nx,nz,step,H},box){
  if(nx!==392||nz!==314||step!==12||box[0]!==-2350||box[2]!==-1900)return;
  for(const [x,z,y] of levelled)H[(z-box[2])/step*nx+(x-box[0])/step]=y;
}
// The exercise yard, level above the road, with its bank and two stairs.
// Lily turf covers the bank from z lush; litter lies north of it.
export const yard={x0:557,x1:567.2,z0:376.5,z1:416.8,lush:393.4};
export const yardY=ground=>ground(560,405)+.52;
export const flights=[{z:397.6,w:.65,n:5},{z:410.6,w:1.3,n:6}];
export const building={x:561.2,z:430.6,w:4.4,d:8.8,h:3.2};
// Openings in the lake side planting: z at the kerb, half width, length.
export const openings=[[410.3,.75,5.4],[458.4,.8,5.4],[512.9,.75,5.6],[520.8,1.1,5.6]];
// The worn walk behind the lake side planting. It joins the park walk of the
// north leg at its first point and turns away to the lake at the last.
export const inner=[[533,387.2],...offset(half+6).slice(2,6),[centreAt(458)-half-6,458],[centreAt(463)-half-7.4,463],[centreAt(466)-half-10,466.5]];
const inYard=(x,z)=>x>yard.x0-.1&&x<yard.x1&&z>yard.z0&&z<yard.z1;

export const inBend=(x,z)=>x>reach&&x<572&&z>352&&z<end;
// Height of the walking surface above natural ground.
export function bendLift(ground,x,z){
  if(!inBend(x,z))return 0;
  if(inYard(x,z))return Math.max(0,yardY(ground)-ground(x,z));
  if(inBay(x,z))return .15;
  const w=westOf(x,z);
  if(w>=0&&w<2.6){
    const o=openings.find(([a,h])=>Math.abs(z-a)<h);
    return w<1.2?.285:Math.max(o?.1:0,.285-(w-1.2)*.204);
  }
  if(w>0&&(openings.some(([a,h,l])=>Math.abs(z-a)<h&&w<l)||w>5.2&&w<11&&z<468&&Math.abs(near(inner,x,z)[0])<.8))return .1;
  const e=eastOf(x,z);
  if(e>=0){
    if(z>yard.z0&&z<yard.z1&&x<yard.x0){
      const t=e/(e+yard.x0-x),top=yardY(ground)-ground(x,z);
      return .285+(Math.max(.285,top)-.285)*Math.min(1,t);
    }
    if(e<1.2)return .285;
    if(e<3)return .285-(e-1.2)*.158;
  }
  return 0;
}

// ---- planting and fittings. Lake side: z, d; outer side: z, d.
export const lakeTrees=[[389.2,1.1,1.25,.05],[393.4,1.6,1.3,-.04],[399,1.1,1.25,.04],[402.3,2.1,1.35,.14],[407.9,1.8,1.2,-.05],[413.9,2.4,1.25,.03],[421.9,2.4,1.25,-.04],
  [416.2,1.1,1.2,.05],[428.5,.9,1.45,-.03],[434.6,4.6,1.6,.3],[441.2,2,1.35,-.12],[446.2,4.4,1.2,0],[451.6,2.8,1.25,.05],[455.2,3.4,1.25,-.05],[460.4,2.3,1.2,.04],[464.6,1.7,1.15,0],
  [470,1.8,1.25,-.05],[473.1,1.2,1.2,.05],[477.2,1.1,1.35,.17],[484.7,1.3,1.2,-.02],[487.4,1.4,1.3,.04],[491.8,.9,1.2,-.05],[496.8,1.1,1.45,.02],[501.6,1.5,1.25,.05],[506.3,1.2,1.25,-.1],
  [509.3,1.9,1.2,.04],[514.9,1.1,1.35,.02],[518.6,1.1,1.45,.03],[526.4,1.4,1.3,-.06],[430,9.6,1.1,0],[437.9,8.8,1.1,0],[443.5,8,1.1,.05],[457.2,8.4,1.15,0],[463.4,9,1.1,0],[469.5,8.6,1.15,.03]];
// Forked trees that lean out of the outer bank: x, z, scale, lean.
export const bankTrees=[[536.4,364.3,1.1,.1],[540.6,368.2,1.15,-.12],[545.9,366.4,1.2,.16],[548.9,370.6,1.1,-.1],[550.9,376.3,1.15,.12],[553.4,373.2,1.1,-.05],[552.9,381.4,1.15,-.14],[555,386.6,1.1,.1],
  [555.3,390.9,1.15,-.1],[556,402.4,1.2,.14],[556.4,407.4,1.1,-.08],[556.3,416.1,1.15,.06],[559.6,419.2,1.1,-.1],[563.4,420.8,1.15,.05],
  [557.9,456.8,1.15,.05],[557.4,462.9,1.2,-.06],[558.3,469,1.15,.04],[556.2,473.7,1.1,.08],[552.6,480.6,.95,-.05],[553.2,491.2,1.2,.05],[554.6,498,1.15,-.05],[552.9,505.6,1.1,.06],[554.4,512.8,1.2,0],[552.8,520.1,1.1,-.06],[554.4,527.5,1.15,.04]];
// Tall thin eucalyptus on the slope: x, z, scale.
export const gums=[[564.6,420.5,1.2],[568.2,424.3,1.35],[566.6,431.5,1.3],[569.4,437,1.2],[565.8,442.3,1.4],[568.9,447.8,1.25],[563.6,452.6,1.3],[566.9,457.4,1.35],[562.4,462,1.2],[565.3,467.8,1.4],[561.5,473.4,1.25],
  [563.9,479.6,1.35],[559.3,484.8,1.2],[562.7,490.2,1.4],[558.1,496.4,1.3],[561.6,502,1.2],[557.9,507.9,1.35],[561,514.6,1.3],[557.6,520.6,1.25],[560.3,527.2,1.35]];
export const lamps=[[392.1,1],[420.6,1],[452.4,3.2],[482.4,.9],[511.3,.8]];
export const hedge=[478,end];
// x, z, heading, colour. Doors clear the traffic lanes.
export const cars=[[542.6,391.1,-1.05,'#c9c4b6'],[544.9,423.4,1.62,'#1d2748'],[543.9,441.2,1.62,'#e9e9e6'],[543.6,447.6,1.62,'#8c9093'],[543.3,453.6,1.62,'#dcdcd8'],
  [541.7,487.6,1.62,'#15171b'],[541.2,498.4,1.62,'#ecece8'],[547.3,517.1,-1.54,'#8f1a22'],
  [557,424.2,0,'#aab0b3'],[556.1,433.6,Math.PI,'#e9e9e4'],[557,437.6,Math.PI,'#c3c5c4'],[557,440.9,Math.PI,'#8f979b'],[557.1,444.3,Math.PI,'#54575a'],[557.1,447.5,Math.PI,'#6a7074'],[557,450.2,0,'#2a2d33']].map(([x,z,s,c])=>[x,z,s,c]);
export const lids=[[541.9,389.4],[551.2,397.6],[549.6,424.8],[550.2,439.3],[546.2,473],[548.4,473.2],[547,483.6],[546.6,511.9]];
// Gullies: x, z, turned along the kerb.
export const grates=[[543.9,439.6],[541.7,483.2],[549.5,483],[553.2,438.6],[540.3,512.4]];
export const posts=[[533.7,379.6],[537.5,383.2],[541,388.4]];

// Generic objects that the pictures do not show along this stretch.
export function bendClear(t){
  const {x,z,k}=t;
  // Open creeper slope above the exercise yard.
  if(!t.drive&&k<3&&x>567&&x<592&&z>372&&z<420)return true;
  if(t.drive||k>4||!inBend(x,z)||z>end-1)return false;
  const w=westOf(x,z),e=eastOf(x,z);
  if(k===4)return x<562;
  if(w>=0&&w<30&&!k){t.crown=1;t.stretch=1.25}
  if(w>=0&&k===1)return w<16;
  if(w>=0&&w<9){
    if(k)return w<7.8;
    return w<3.4||z<468&&near(inner,x,z)[0]<1.2||lakeTrees.some(([a,d])=>Math.abs(z-a)<2.6&&Math.abs(w-d)<2.6)||openings.some(([a,h,l])=>Math.abs(z-a)<h+.5&&w<l+.5);
  }
  if(w>-14&&w<0&&e<0)return true;
  if(x>yard.x0-1&&x<yard.x1+.8&&z>yard.z0-1&&z<yard.z1+.8)return true;
  if(Math.abs(x-building.x)<3.3&&Math.abs(z-building.z)<5.8||Math.abs(x-554.7)<3.4&&Math.abs(z-480.3)<4)return true;
  if(inBay(x,z)||z>418&&z<453&&x<eastX(z)+R.deep+.8)return true;
  return e>=0&&(k?e<6:e<2.6||bankTrees.some(([a,b])=>Math.hypot(a-x,b-z)<2.4));
}
