// Two low borders around the kettle, based on Fang exterior 7.
// Paint a strip of each species once. One 256px canvas supplies the whole
// ring including the leaf silhouettes beside the three breaks in the beds.
import {FrontSide} from './lib/three.module.min.js';

function leaves({cv,tx,mats,rng}){
  const [canvas,g]=cv(256,256),r=rng(6801);
  // Two halves with different highlights meet along the curved vein.
  for(let j=0;j<2;j++){
    g.save();
    g.beginPath();g.rect(0,128*j+2,256,124);g.clip();
    for(let i=0;i<(j?75:16);i++){
      const x=256*r(),y=(j?250:125)-(j?74:32)*r();
      for(let k=-3;k<=3;k++){
        const w=(j?4:5)+r()*3,h=(j?14:57)+r()*(j?24:40);
        const tone=95+r()*110-9*Math.abs(k);
        const angle=k*.39+r()*.43-.215,bend=(r()-.5)*w*1.4;
        for(const u of [x,x+(x<128?256:-256)]){
          if(u< -h||u>256+h)continue;
          g.save();g.translate(u,y);g.rotate(angle);
          for(const side of [-1,1]){
            const t=tone+side*31;
            g.fillStyle='rgb('+t+','+t+','+t+')';
            g.beginPath();g.moveTo(0,0);
            g.quadraticCurveTo(bend,-.55*h,0,-h);
            g.bezierCurveTo(side*w+bend,-h*.79,side*w+bend,-h*.45,0,0);
            g.fill();
          }
          g.restore();
        }
      }
    }
    g.restore();
  }
  const m=mats.kettleLeaves=mats.white.clone();
  m.map=tx(canvas);m.map.anisotropy=2;m.side=FrontSide;m.alphaTest=.39;
}

// Fold both strips over the top of each bed. The darker row rises
// beyond the flat top and conceals the near wall of the basin.
export function kettleBorder(W,x,z){
  if(W.cv&&W.tx&&!W.mats.kettleLeaves)leaves(W);
  const B=W.buf('kettleLeaves',x,z),random=W.rng(6804);
  return (a,t,high,inner)=>{
    const r=inner?17.11:18.05,m=(a+t)/2,c=Math.cos(m),s=Math.sin(m);
    const v=inner?.506:.006,u=random()<.5?.004:.996;
    const uv=[[u,v],[1-u,v],[1-u,v+.488],[u,v+.488]];
    const colour=inner?[.258,.061,.072]:[.348,.488,.133];
    const outer=(d,h,k)=>{
      const b=k?t:a,l=k?.015:-.015;
      return [x+(r+d)*Math.cos(b)-s*l,high(b)+h,z+(r+d)*Math.sin(b)+c*l];
    };
    const H=inner?.235+.161*random():.095+.061*random();
    B.quad(outer(.043,-.408,1),outer(.04,-.431,0),outer(.09,H,0),outer(.068,H,1),
      [c*.866,.5,s*.866],uv,colour,undefined,[.32,.29,1,.84]);
    B.quad(outer(.078,-.081,1),outer(.085,-.059,0),outer(-.58,H,0),outer(-.55,H*.91,1),
      [c*.371,.928,s*.371],uv,colour,undefined,[.61,.48,.97,1]);
    if(!inner)return;
    B.quad(outer(-.74,-.12,1),outer(-.66,-.12,0),outer(-.38,H+.08,0),outer(-.46,H+.096,1),
      [.8*c,.6,.8*s],uv,colour,undefined,[.46,.34,1,.89]);
    B.quad(outer(-1.25,-.14,0),outer(-1.23,-.14,1),outer(-1.48,H,1),outer(-1.41,H+.06,0),
      [-.8*c,.6,-.8*s],uv,colour,undefined,[.46,.34,.91,.88]);
  };
}
