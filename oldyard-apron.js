// Former bus station west of 祈福广场. The most recent overhead checked
// (2 April 2025) shows empty hardstanding, with traces of diagonal bays.
// The eastern drive is inside the yard. It adds no public driving route.
import {apronWear,apronLight} from './oldyard-surface.js';
export const yardApron=[
  [250.2,-915.7],[250.6,-938.5],[251.5,-944.5],[254.8,-948.5],[263,-956.1],
  [270.8,-959.8],[278,-966.7],[284,-971.8],[295,-976.3],[339,-989.1],
  [363,-995],[374,-996.4],[381.5,-995.2],[387.4,-990.3],[390.9,-980.6],
  [394.1,-965],[395.9,-950.2],[395.6,-940.2],[393,-928.5],[389,-921.5],
  [384.2,-915.7],[374.5,-912.9],[357,-911.1],[275,-891.9],[269.4,-892.5],
  [265.5,-895.3],[255.1,-909.4]
];

export function yardApronBlocked({x,z,k}){
  if(k>4||x<250||x>396||z< -997||z> -891)return false;
  let inside=false;
  for(let i=0,j=yardApron.length-1;i<yardApron.length;j=i++){
    const [a,b]=yardApron[i],[c,d]=yardApron[j];
    if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))inside=!inside;
  }
  return inside;
}

// This zebra crosses road 538. Match the game road elevation rather than
// burying the markings in the lower concrete texture.
function westCrossing(W){
  const x=266,z=-950.696,theta=Math.atan2(-31.4,115.6),dx=Math.cos(theta),dz=Math.sin(theta);
  const paint=W.buf('paint',x,z);
  const q=(u,v)=>{
    const a=x+u*dx-v*dz,b=z+u*dz+v*dx;
    return [a,W.ground(a,b)+.144,b];
  };
  for(let i=-3;i<=3;i++){
    const a=i*.765-.2,b=a+.4;
    paint.quad(q(-1.98,a),q(-1.98,b),q(1.98,b),q(1.98,a),[0,1,0],
      [[0,0],[0,1],[1,1],[1,0]],[.75,.745,.71]);
  }
}

export function makeYardApron(W){
  const random=W.rng(538);
  const apron=W.patch(250,-997,396,-891,12,g=>{
    g.save();g.translate(-250,997);
    g.beginPath();
    for(const [i,[x,z]] of yardApron.entries())if(i)g.lineTo(x,z);else g.moveTo(x,z);
    g.closePath();g.clip();
    // A worn light concrete slab grid parallel to the two southern covers.
    g.fillStyle='#938f86';g.fillRect(250,-997,146,106);
    g.save();g.translate(264,-934.5);g.rotate(-.237);
    for(let i=-6;i<29;i++)for(let j=-14;j<16;j++){
      g.fillStyle=random()<.5?'#534b4019':'#f9f7e915';
      g.fillRect(i*5,j*4,5,4);
    }
    g.fillStyle='#493e34a0';
    for(let i=-6;i<29;i++)g.fillRect(i*5,-80,.115,150);
    for(let i=-16;i<16;i++)g.fillRect(-35,i*4,180,.112);
    // Old paint is strongest north of the long canopy. Do not reinstate
    // functional parking bays, signs or arrows on the retired platforms.
    const bays=(left,top,count,step,skew,length,opacity)=>{
      g.lineWidth=.21;g.strokeStyle='#f8f3dd';
      for(let i=0;i<=count;i++){
        const p=left+i*step;
        for(let j=0;j<10;j++){
          g.globalAlpha=opacity*(.16+random()*.84);
          g.beginPath();g.moveTo(p+skew*j/10,top+length*j/10);
          g.lineTo(p+skew*(j+1)/10,top+length*(j+1)/10);g.stroke();
        }
      }
      g.globalAlpha=1;
    };
    bays(36,-31.7,15,4.65,-6.3,8.5,.56);
    bays(9,3.2,19,4.78,4.58,5.55,.59);
    bays(12,19.1,17,4.78,4.58,-5.55,.52);
    g.restore();
    apronWear(g,random);
    // Service drive bends towards the colonnade, with a stone edge and
    // narrow channel. The eastern crossing faces the landing by the bend.
    for(const [width,colour] of [[10.4,'#d6cec0'],[9.87,'#796f61'],[9.45,'#96948c']]){
      g.strokeStyle=colour;g.lineWidth=width;
      g.beginPath();g.moveTo(380,-990);g.lineTo(388.4,-948.5);
      g.bezierCurveTo(391,-935.6,385.7,-927,378.3,-916.2);
      g.lineTo(374.5,-911.4);g.stroke();
    }
    g.save();g.translate(385.77,-961.5);g.rotate(-.20);
    g.fillStyle='#f1eed7bb';
    for(let i=-5;i<=5;i++)g.fillRect(.8*i-.21,-2.16,.42,4.32);
    g.fillStyle='#f6f0df90';
    for(const z of [-3.46,3.25])g.fillRect(-4.64,z,9.28,.19);
    g.restore();
    for(let i=0;i<24500;i++){
      g.fillStyle=i%2?'#514c4220':'#fff8ee25';
      g.fillRect(250+random()*146,-997+random()*106,.07+random()*.12,.107);
    }
    g.restore();
  },.085);
  if(apron)apronLight(apron,W.mats);
  westCrossing(W);
}
