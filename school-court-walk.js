// In the graduation film, at 03:55 the four glazed banks of the hall
// are ahead and the International wing runs away towards them on the left.
import {walkingJoints} from './academy-paving.js';
export const sideline=-341.34;

// Preserve the surveyed end with the basket and three-point arc. The
// older area polygons include the margin and path in the practice strip.
export function paintedCourt(q){
  if(!q.half)return q;
  const far=q.z-q.d/2,edge=sideline-.78;
  return {...q,z:(edge+far)/2,d:edge-far};
}

export function courtWalk(W){
  const tile=W.patch(338.75,sideline,394.22,-336.53,12,(g,w,d)=>{
    g.fillStyle='#d0c4ba';g.fillRect(0,0,w,d);
    g.fillStyle='#af7772';
    for(const t of [.04,2.95])g.fillRect(0,t,w,.15);
    g.fillRect(0,1.52,w,.09);
    for(let i=0;i<12;i++){
      g.fillStyle='rgba(36,33,30,.077)';g.fillRect(2,2.6+.09*i,w-4,d);
    }
  },.085);
  walkingJoints(tile,55.47,-336.53-sideline,.119,.123);
  const {box,solid}=W,y=W.ground(360,-338)+.085;
  const white='#efeee7',post='#c3cdcc';
  // Six horizontal square rails rise in steps to screen the opening
  // beneath the projecting canopy. The narrow hedge faces the players.
  for(const [a,b] of [[342.4,353.1],[354.3,380.68],[381.88,392.4]]){
    const x=(a+b)/2,d=b-a,z=-337.32,n=Math.round(d/1.36);
    box('plain',x,y-.07,z,d,.569,.236,'#b4aea5');
    box('white',x,y+.499,z,d,.064,.31,white);
    for(let k=0;k<3;k++)box('metal',x,y+.681+.316*k,z,d,.054,.047,white);
    for(let k=0;k<=n;k++)box('metal',a+d*k/n,y+.527,z,.054,.852,.054,post);
    box('plain',x,y,z-.503,d,.141,.737,'#9d9385');
    box('hedge',x,y+.131,z-.503,d,.572,.693,[.498,.626,.352]);
    for(let i=0;i<d-.18;i+=.303){
      const h=.035+.028*Math.sin(i*4);
      box('hedge',a+i+.12,y+.654,z-.502,.31,h+.058,.635+h,[.746,.873,.495]);
    }
    solid(x,z-.162,d,1.47);
  }
  for(const x of [353.7,381.28]){
    box('foyer',x,y+.02,-336.56,1.324,2.335,.078,'#3a5451');
    for(const s of [-1,1]){
      box('plain',x+s*.72,y,-336.64,.103,2.34,.19,white);
      box('metal',x+s*.077,y+.76,-336.669,.031,.49,.046,post);
      for(let j=0;j<=6;j++)
        box('metal',x+s*.787,y+.44+j*.317,-336.958,.053,.046,.926,white);
    }
    for(const j of [-1,0,1])box('metal',x+.774*j,y+2.291,-337.04,.056,.078,1.21,white);
    box('foyer',x,y+2.365,-337.04,1.71,.031,1.214,'#829b97');
    box('white',x,y+2.302,-337.65,1.78,.116,.062,post);
    box('plain',x,y,-337.35,1.432,.114,1.889,'#babbb2');
  }
  // The double red bin visible at the far end, outside the walking line.
  for(const x of [344.7,345.26]){
    box('plain',x,y,-338.52,.494,.818,.45,'#a33232');
    box('plain',x,y+.818,-338.52,.487,.115,.439,'#29282e');
    box('plain',x,y+.934,-338.52,.532,.053,.471,'#bf443d');
    box('plain',x,y+.482,-338.75,.16,.157,.015,'#e3c6a3');
  }
  solid(344.98,-338.52,1.11,.471);
}
