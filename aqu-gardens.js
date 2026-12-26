// The upper streets rise fast enough to need flights of up to 17 steps.
// Run the top rail along the nosings. Split it around the two gateposts.
import {aquRoads} from './aqu-site.js';
import {makeBquGardens,bquLift} from './bqu-gardens.js';

function railings({s,surface,centre,start,end,gate,steps,post,quad,collision}){
  if(steps<5)return;
  const steel='#939893',dark='#676e6e';
  for(const sign of [-1,1]){
    const u=centre+sign*.72;
    if(Math.abs(u)>s.width/2-.045)continue;
    for(const [a,b] of [[start+.04,gate-.81],[gate+.014,end-.033]]){
      if(b-a<.34)continue;
      const n=Math.ceil((b-a)/1.375);
      for(let i=0;i<=n;i++){
        const v=a+(b-a)*i/n,y=surface(centre,v);
        post(u,v,.044,.044,y-.17,y+.923,steel,'metal');
        post(u,v,.081,.081,y-.015,y+.097,dark,'metal');
      }
      for(const height of [.52,.918]){
        const L=surface(centre,a)+height,H=surface(centre,b)+height;
        const l=u-.023,r=u+.023;
        quad('metal',[[l,L,a],[l,H,b],[r,H,b],[r,L,a]],steel);
        for(const x of [l,r])quad('metal',[[x,L-.05,a],[x,H-.05,b],[x,H,b],[x,L,a]],dark);
      }
      collision(u,a,u,b);
    }
  }
}

export function makeAquGardens(env,sites){
  return makeBquGardens(env,sites,[...aquRoads,48],railings);
}
export const aquLift=bquLift;
