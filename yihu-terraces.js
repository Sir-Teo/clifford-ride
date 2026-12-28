// The frontage at the bases of 25 and 32 in Fang's Phase II photographs.
// The Baidu views identify the entrance sequence. See docs/yihu-stairs.md.
import {gardenSteps} from './yihu-plan.js';
import {hupanEnv} from './hupan-kit.js';
import {yihuFrontage} from './yihu-frontage.js';
import {yihuDoors} from './yihu-low.js';
import {planterSprays} from './planter-sprays.js';

const rail='#66645e';
function washing({block,quad},x,v,y,seed,occupied){
  block(x,y,v,1.97,.026,.027,'#74767a','metal');
  for(const k of [-1,1])block(x+k*.884,y,v,.024,.317,.024,rail,'white');
  if(!occupied)return;
  const fabrics=['#1e2a36','#c9b597','#f5ecdd','#5c6271','#3a414e','#974846','#385555'];
  for(let j=0;j<6;j++){
    const a=x+(j-2.5)*.27,id=j+seed,shade=fabrics[id%7];
    const angle=.96+.21*Math.cos(j+seed),c=Math.cos(angle),s=Math.sin(angle);
    const length=.53+.061*(id%4);
    // Angled shoulders, loose sleeves and a corrugated hem. A pair of
    // dark trouser legs hangs at one end of the rack.
    const point=(u,h)=>{
      const fold=.023*Math.sin(36*u+id+.57*h);
      return [a+u*c+fold*s+.022*h*h*Math.cos(id),y-.093-h*length,
        v+u*s-fold*c];
    };
    block(a,y-.134,v,.015,.157,.015,'#ced2c9','white');
    const section=(l,r,t,b)=>quad('white',[point(l,t),point(l,b),point(r,b),point(r,t)],shade);
    if(id%5===0){
      section(-.19,.19,0,.366);
      for(const side of [-1,1])section(side*.019,side*.19,.366,1.38);
      continue;
    }
    const widths=[.068,.186,.277,.18,.206],heights=[0,.089,.38,.31,1];
    const at=(k,l)=>point((k/2-1)*widths[l],heights[l]+(l===4?.037*Math.sin(k*2.45+id):0));
    for(let l=0;l<4;l++)for(let k=0;k<4;k++)
      quad('white',[at(k,l),at(k,l+1),at(k+1,l+1),at(k+1,l)],shade);
  }
}

function lanterns({point,cyl},x,v){
  for(const offset of [-1.044,1.044]){
    const [X,Y,Z]=point(x+offset,5.421,v-1.322);
    cyl('metal',X,Y+.19,Z,.011,.247,'#76522d',5);
    cyl('white',X,Y-.006,Z,.247,.184,'#9c251c',12,.127);
    cyl('white',X,Y-.172,Z,.134,.167,'#841713',12,.247);
    for(const h of [.168,-.199])cyl('white',X,Y+h,Z,.113,.049,'#ad7b3e',10);
    cyl('white',X,Y-.363,Z,.034,.167,'#bb7131',6,.013);
  }
}

export function yihuTerraces(env,s,items){
  const c=Math.cos(s.a),t=Math.sin(s.a);
  const doors=yihuDoors(s,env.ground),frontage=yihuFrontage(env,s,doors,items);
  for(const [i,{u,v,base,number}] of doors.entries()){
    const seed=3*s.index+i;
    const e=hupanEnv(env,{x:s.x+c*u,z:s.z+t*u,base,seed,fx:-t,fz:c});
    const {block,quad}=e;
    frontage(e,doors[i],seed);
    // Inset black stone rectangle and flush light under the canopy.
    for(const sign of [-1,1]){
      block(.613*sign,.035,v-.704,.057,.006,.895,'#51473c','metal');
      block(0,.035,v-.704+sign*.418,1.225,.006,.059,'#51473c','metal');
    }
    block(0,2.491,v-.806,.339,.037,.339,'#443d33','metal');
    block(0,2.483,v-.806,.258,.008,.258,'#f8eacc','shoreLens');
    block(.967,1.05,v-.153,.135,.39,.037,'#a29a88','metal');
    for(const h of [1.093,1.275])block(.967,h,v-.177,.108,.105,.021,'#373936','metal');
    if(number===32){
      // A single exposed condenser stands on the left end of the canopy.
      block(.856,2.757,v-.448,.82,.604,.368,'#e0ddce');
      const ring=(i,r)=>[.933+r*Math.cos(i*Math.PI/6),3.068+r*Math.sin(i*Math.PI/6),v-.645];
      for(let j=0;j<12;j++)quad('metal',[ring(j,.067),ring(j+1,.067),ring(j+1,.246),ring(j,.246)],'#716f65');
      block(.428,2.873,v-.449,.068,.061,.792,'#c9c4b6');
    }
    for(const k of [-1,1]){
      const x=k*2.754,d=v-.682,steps=gardenSteps(number,k);
      const midRail=steps?k*2.179:x,halfRail=steps?.67:1.253;
      // Small projecting rail in front of the ground-floor glass.
      const [X,,Z]=e.point(x,0,d);
      const rise=Math.max(.34,base-env.ground(X,Z)+.28);
      block(x,.015-rise,v-.35,2.634,rise,.759,'#c7aa91');
      block(midRail,1.084,d,halfRail*2,.039,.046,rail,'metal');
      for(const dx of [-halfRail,0,halfRail])block(midRail+dx,.012,d,.033,1.093,.039,rail,'metal');
      for(const dx of [-halfRail,halfRail])block(midRail+dx,1.083,v-.356,.034,.038,.686,rail,'metal');
      for(const h of [.189,.432,.682,.933])block(midRail,h,d,halfRail*2,.019,.019,rail,'metal');
      // Dark internal bars behind the smaller pair of street windows.
      const mid=k*.34*s.w/doors.length;
      quad('rail',[[mid+.804,.815,v-.082],[mid-.804,.815,v-.082],[mid-.804,2.286,v-.082],
        [mid+.804,2.286,v-.082]],'#757570',[[0,0],[1.34,0],[1.34,1],[0,1]]);
      const rack=number===24||number===25?k===-1:!steps&&(seed+k)%3===0;
      washing(e,x,v-1.034,2.509,seed,rack);
      if(k===1&&seed%9===0)lanterns(e,x,v);
      else washing(e,x,v-1.081,5.535,seed+3,(seed-k)%4===0);
      washing(e,x,v-1.078,8.56,seed+5,(seed+2*k)%4===1);
      // Small hanging troughs hook over the dark rail cap.
      const row=(seed+k+2)%3+1,y=row*3.03+.816;
      for(const u of [.386,.937])block(x+u,y+.216,v-1.562,.032,.061,.396,rail,'metal');
      block(x+.662,y,v-1.376,.823,.232,.329,'#94523b');
      block(x+.662,y+.224,v-1.376,.875,.052,.359,'#c48a6e');
      const at=u=>{const [a,,b]=e.point(u,y,v-1.376);return [a,b]};
      planterSprays(env,at(x+.25),at(x+1.074),base+y+.274,.295,.386);
    }
  }
}
