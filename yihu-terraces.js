// The frontage at the bases of 25 and 29 in Fang's Phase II photographs.
// The photos do not tie either number to a mapped outline.
import {hupanEnv} from './hupan-kit.js';
import {yihuDoors} from './yihu-low.js';
import {planterSprays} from './planter-sprays.js';

const rail='#66645e';
function washing({block,quad},x,v,y,seed){
  block(x,y,v,1.97,.026,.027,'#74767a','metal');
  for(const k of [-1,1])block(x+k*.884,y,v,.024,.296,.024,rail,'metal');
  const fabrics=['#354457','#d4c4ba','#e6d4c9','#727c86','#3f4654','#c49093','#587373'];
  for(let j=0;j<6;j++){
    const a=x+(j-2.5)*.262,shade=fabrics[(j+seed)%7],length=.55+.087*((j+seed)%5);
    const p=(i,h)=>{
      const u=(i-2)*(h?.058:.041);
      return [a+u+.021*h*Math.cos(j),y-.093-h*length+.023*Math.sin(i+j),
        v+u*1.18+.033*Math.sin(i*2.25+j+h*.38)];
    };
    block(a,y-.119,v,.015,.127,.015,'#ced2c9','metal');
    for(let k=0;k<4;k++)quad('white',[p(k,0),p(k,1),p(k+1,1),p(k+1,0)],shade);
  }
}

export function yihuTerraces(env,s){
  const c=Math.cos(s.a),t=Math.sin(s.a);
  for(const [i,{u,v,base}] of yihuDoors(s,env.ground).entries()){
    const seed=3*s.index+i;
    const e=hupanEnv(env,{x:s.x+c*u,z:s.z+t*u,base,seed,fx:-t,fz:c});
    const {block,quad}=e;
    // Inset black stone rectangle and flush light under the canopy.
    for(const sign of [-1,1]){
      block(.613*sign,.035,v-.704,.057,.006,.895,'#51473c','metal');
      block(0,.035,v-.704+sign*.418,1.225,.006,.059,'#51473c','metal');
    }
    block(0,2.491,v-.806,.339,.037,.339,'#443d33','metal');
    block(0,2.483,v-.806,.258,.008,.258,'#f8eacc','shoreLens');
    block(.967,1.05,v-.153,.135,.39,.037,'#a29a88','metal');
    for(const h of [1.093,1.275])block(.967,h,v-.177,.108,.105,.021,'#373936','metal');
    for(const k of [-1,1]){
      const x=k*2.754,d=v-.682;
      // Small projecting rail in front of the ground-floor glass.
      const [X,,Z]=e.point(x,0,d);
      const rise=Math.max(.34,base-env.ground(X,Z)+.28);
      block(x,.015-rise,v-.35,2.634,rise,.759,'#c7aa91');
      block(x,1.084,d,2.53,.039,.046,rail,'metal');
      for(const dx of [-1.253,0,1.253])block(x+dx,.012,d,.033,1.093,.039,rail,'metal');
      for(const dx of [-1.25,1.25])block(x+dx,1.083,v-.356,.034,.038,.686,rail,'metal');
      for(const h of [.189,.432,.682,.933])block(x,h,d,2.508,.019,.019,rail,'metal');
      // Dark internal bars behind the smaller pair of street windows.
      const doors=Math.round(s.w/18),mid=k*.34*s.w/doors;
      quad('rail',[[mid+.804,.815,v-.082],[mid-.804,.815,v-.082],[mid-.804,2.286,v-.082],
        [mid+.804,2.286,v-.082]],'#757570',[[0,0],[1.34,0],[1.34,1],[0,1]]);
      if((seed+k)%3===0)washing(e,x,v-1.034,2.509,seed);
      if((seed-k)%4===0)washing(e,x,v-1.081,5.535,seed+3);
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
