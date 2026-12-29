// The parked maintenance cart and low garden lanterns facing the
// Tianhu entrances. All positions are in road 241's kerb frame.
import {parkPoint as pos,westPoint} from './horizon-parking.js';
import {cart,shuttle} from './horizon-carts.js';
import {hallCovers} from './horizon-east-verge.js';
import {eastVerge} from './horizon-east-bays.js';
import {shoulderPiers} from './horizon-piers.js';
import {westFence,eastFence} from './horizon-fence.js';
const iron='#292924',amber='#dca523';
function yaw(s,t,pos){
  const [x,z]=pos(s,t),[X,Z]=pos(s+.05,t);
  return Math.atan2(z-Z,X-x);
}

export function fittings({solid,cyl,ground,box,beam,V},pos,lamps,bins){
  const line=(p,q,w,c)=>beam('metal',V(...p),V(...q),w,w,c);
  for(const [s,t] of lamps){
    const [x,z]=pos(s,t),y=ground(x,z),[X,Z]=pos(s+.364,t);
    solid(x,z,.134,.134);
    cyl('metal',x,y-.112,z,.047,2.627,iron,8,.035);
    line([x,y+2.481,z],[X,y+2.287,Z],.028,iron);
    line([x,y+2.236,z],[X,y+2.288,Z],.025,iron);
    cyl('metal',X,y+2.159,Z,.256,.129,iron,9,.069);
    cyl('shoreLens',X,y+1.999,Z,.095,.173,'#f5e3ae',9,.139);
    cyl('metal',X,y+1.979,Z,.096,.027,iron,9);
  }
  for(const [s,t] of bins){
    const [x,z]=pos(s,t),h=ground(x,z),a=yaw(s,t,pos);
    solid(x,z,.474,.385,a);
    box('plain',x,h-.031,z,.476,.726,.367,'#25548a',a);
    box('plain',x,h+.687,z,.514,.068,.418,'#3072a7',a);
    const [X,Z]=pos(s,t-.19);
    box('plain',X,h+.344,Z,.302,.224,.009,'#dce4e2',a);
  }
}

export const chains=[[275.183,278.026],[281.021,287.846],[291.311,298.424],
  [301.553,304.27],[313.016,315.836],[319.112,325.865],
  [329.217,336.497],[339.859,342.655],[351.652,354.461]];
export function parkVerge(W){
  const {ground,cyl,solid,box,beam,V}=W,items=[];
  cart(W,pos);
  shoulderPiers(W,items);
  const line=(p,q,w,c)=>beam('metal',V(...p),V(...q),w,w,c);
  // A low white and red chain on striped posts follows the garden side.
  for(const [a,b] of chains){
    const t=-2.733;
    const pt=f=>{
      const [x,z]=pos(a+(b-a)*f,t);
      return [x,ground(x,z)+.99-.162*4*f*(1-f),z];
    };
    for(const s of [a,b]){
      const [x,z]=pos(s,t),y=ground(x,z)+.191;
      solid(x,z,.197,.197);
      box('metal',x,y,z,.241,.083,.241,iron,yaw(s,t,pos));
      cyl('metal',x,y+.083,z,.059,.761,iron,7);
      for(const d of [.109,.446])cyl('metal',x,y+d,z,.061,.179,amber,7);
      cyl('metal',x,y+.837,z,.079,.029,iron,7,.026);
    }
    const n=Math.ceil((b-a)/.57);
    for(let i=0;i<n;i++)line(pt(i/n),pt((i+1)/n),.018,i%2?'#a9473e':'#e7e3d9');
  }

  fittings(W,pos,[[253.653,3.656],[274.52,4.034]],[[286.494,5.549],[287.06,5.549]]);
  for(const [s,t,turn,c] of [[272.846,3.14,1.54,[.782,.119,.021]],[310.377,3.77,.151,[.331,.018,.022]]]){
    const [x,z]=pos(s,t);
    items.push({x,z,k:5,s:yaw(s,t,pos)+turn,c});
  }
  for(let j=0;j<93;j++){
    const s=236.032+j*.875;
    if(Math.abs(s-286.749)<1.01||Math.abs(s-273)<1.13||Math.abs(s-253)<.96)continue;
    const [x,z]=pos(s,5.442+.083*Math.sin(6*s));
    if(s>254&&s<273){
      // Clipped crowns and dark red foliage opposite 5座.
      items.push({x,z,k:2,s:j%3===1?1.47:1.025,c:j%4?[.239,.46,.135]:[.43,.075,.119]});
    }else items.push({x,z,k:2,s:.579+.116*Math.sin(3*s),c:j%13<3?[1.003,.26,.394]:[.435,.716,.285]});
  }
  fittings(W,westPoint,[[82.71,4.57],[119.05,5.448],[157.48,5.48],[175.15,5.48],[211.3,5.35]],
    [[157.03,5.466],[157.93,5.466],[174.59,5.448],[175.77,5.448]]);
  shuttle(W,westPoint,194.21,false);
  shuttle(W,westPoint,198.99,true);
  westFence(W,items);
  eastVerge(W,items);
  hallCovers(W);
  eastFence(W);
  return items;
}
