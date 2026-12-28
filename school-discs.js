// The speed limit and quiet-zone discs hang on the same green
// post. The 千色园 sign adds a pedestrian disc at the foot of the stack.
import {speed20} from './aqu-corner.js';

function noHorn(g,w,h){
  g.scale(w/100,h/100);
  for(const [r,c] of [[50,'#818786'],[49,'#b5312f'],[41,'#f6f5ea']]){
    g.fillStyle=c;g.beginPath();g.arc(50,50,r,0,2*Math.PI);g.fill();
  }
  g.fillStyle=g.strokeStyle='#232728';
  g.beginPath();g.moveTo(24,26);g.lineTo(41,41);g.lineTo(41,48);
  g.lineTo(24,62);g.fill();
  g.lineCap='round';g.lineWidth=4;
  g.beginPath();g.moveTo(37,43);g.lineTo(66,43);g.arc(66,55,12,-Math.PI/2,Math.PI/2);
  g.lineTo(46,67);g.arc(46,61,6,Math.PI/2,Math.PI*1.5);g.lineTo(83,55);g.stroke();
  g.strokeStyle='#b5312f';g.lineWidth=8;
  g.beginPath();g.moveTo(19,18);g.lineTo(80,82);g.stroke();
}

export function schoolDiscs({ground,buf,lin,sign,box,cyl,solid},x,z,angle,pedestrians=null){
  const y=ground(x,z),base=pedestrians?1.537:2.04;
  const nx=Math.sin(angle),nz=Math.cos(angle),teal='#398277';
  cyl('metal',x,y+(pedestrians?.095:.19),z,.045,pedestrians?2.916:2.62,teal,10);
  cyl('metal',x,y+.249,z,.073,.147,'#395f59',10,.063);
  solid(x,z,.099,.099);
  const plate=buf('metal',x,z),silver=lin('#a0a69e');
  for(const [i,draw] of (pedestrians?[pedestrians,noHorn,speed20]:[noHorn,speed20]).entries()){
    const h=y+base+.707*i,r=.328;
    const a=x+nx*.084,b=z+nz*.084;
    sign('',a+nx*.009,h,b+nz*.009,angle,2*r,2*r,
      {draw,pixelsPerMetre:200,day:.054,glow:.142,streetPlate:true});
    const vertex=(u,v)=>plate.v(a+nz*u,h+v,b-nx*u,-nx,0,-nz,0,0,...silver);
    const centre=vertex(0,0);
    for(let j=0;j<=32;j++){
      const p=j*Math.PI/16,k=vertex(r*Math.cos(p),r*Math.sin(p));
      if(j)plate.tri(centre,k-1,k);
    }
    for(const offset of [-.123,.123])
      box('metal',x+nx*.062,h+offset,z+nz*.062,.429,.032,.034,'#58635d',angle);
  }
}
