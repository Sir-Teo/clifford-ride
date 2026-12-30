// Photo 4. Share the lower quarter of the column poster sheet with
// the bunting, teacher displays and end board. No portrait data.
import {DoubleSide} from './lib/three.module.min.js';
const navy='#172655',gold='#f3d38c',white='#fff9ed',pi=Math.PI;
export function anniversaryPrints(g){
  g.save();g.translate(0,384);
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()};
  const text=(s,x,y,n,c=white)=>{
    g.fillStyle=c;g.font='bold '+n+'px sans-serif';g.textAlign='center';g.fillText(s,x,y);
  };
  rect(0,0,768,128,navy);
  for(const [i,label] of ['三十华诞','祈福英校'].entries()){
    const x=48+96*i;
    dot(x,43,28,gold);dot(x,43,26,navy);
    text('30',x,54,32,gold);text(label,x,89,17);
    text('ANNIVERSARY',x,107,10);
  }
  rect(192,0,96,128,'#cb2032');
  for(const [x,y,r] of [[216,26,14],[238,8,4.6],[248,20,4.6],[248,34,4.6],[238,46,4.6]]){
    g.fillStyle='#ffde44';g.beginPath();
    for(let j=0;j<10;j++){
      const a=j*pi/5+(r===14?-pi/2:Math.atan2(26-y,216-x)),d=j%2?r*.382:r;
      g.lineTo(x+d*Math.cos(a),y+d*Math.sin(a));
    }
    g.fill();
  }
  for(let i=0;i<3;i++){
    const x=324+i*72;
    rect(x-36,57,72,71,gold);dot(x,57,32,navy);
    text('师恩留芳',x,16,12);dot(x,48,23,gold);
    dot(x,48,21,navy);
    const hair=['#482e2f','#201f27','#382533'][i];
    dot(x,43,11,hair);
    if(i!==1)rect(x-11,44,22,14,hair);
    dot(x,61,12,['#b5ccdb',white,'#bd7f71'][i]);
    dot(x,45,8,'#f3cab1');dot(x-4+i*4,37,6,hair);
    text('30',x,90,14,navy);
    for(let j=0;j<4;j++)rect(x-23,96+j*5,46-(j+i)%3*4,1.5,'#99703c');
  }
  for(let i=0;i<3;i++)rect(504,96+i*6,264,2,i===1?gold:'#4667b2');
  text('三十华诞 · 童心归来',636,54,23,gold);
  text('30TH ANNIVERSARY',636,79,13);
  g.restore();
}

export function anniversaryFloor(g){
  for(const [i,c] of ['#d85450','#62b7cc','#369378','#e97a55'].entries()){
    g.beginPath();g.arc(0,0,4.21-i*.84,0,2*pi);
    g.fillStyle=c;g.fill();g.strokeStyle='#fff8ea';g.lineWidth=.065;g.stroke();
  }
  g.fillStyle='#35221e49';
  for(let i=-26;i<=26;i++){
    const d=Math.sqrt(4.21**2-(i*.16)**2);
    g.fillRect(i*.16,-d,.012,d*2);g.fillRect(-d,i*.16,d*2,.012);
  }
  g.fillStyle='#2852ae';g.fillRect(-7.8,-1.17,15.4,2.34);
  // Photo 4. Project the same corners onto the painted floor once.
  // The sun angle is approximate. Keep the runner clear of the posts.
  function shadow(corners){
    g.beginPath();
    for(const [x,y,z] of corners)g.lineTo(x+.44*y,z-.28*y);
    g.closePath();g.fill();
  }
  g.fillStyle='#14204473';
  rows(shadow);
  displays((x,z,yaw)=>{
    const u=.37*Math.cos(yaw),v=-.37*Math.sin(yaw);
    shadow([[x-u,0,z-v],[x+u,0,z+v],[x+u,1.565,z+v],[x-u,1.565,z-v]]);
    g.save();g.translate(x,z);g.rotate(-yaw);g.fillRect(-.4,-.19,.8,.38);g.restore();
  });
}

const wire=z=>4.92+.058*Math.abs(z);
function rows(flag){
  for(let i=0;i<12;i++)for(let j=-8;j<=8;j++){
    const x=-6.6+1.2*i,z=j*1.04;
    // Both top corners follow the cable. A small breeze lifts the hem.
    const a=z-.24,b=z+.24,h=wire(a),H=wire(b);
    const tilt=.09+.065*Math.sin(x+z),drop=Math.sqrt(.66**2-tilt**2);
    flag([[x+tilt,h-drop,a],[x+tilt,H-drop,b],[x,H,b],[x,h,a]],
      i%3===1?2:Math.abs(j%2),j);
  }
}

function displays(place){
  for(const s of [-1,1])for(const [i,x] of [-5.8,-4.3,-2.8,-1.3,.32,3.7,5.12,6.54].entries())
    place(x,s*2.64,-pi/2+s*.64,i);
}

export function anniversary(W,bowDepth){
  const {panel,box,mats}=W;
  mats.prints.side=DoubleSide; // double-sided cloth and freestanding cards
  const region=(x,w)=>[[x/768+.002,.004],[(x+w)/768-.002,.004],[(x+w)/768-.002,.246],[x/768+.002,.246]];
  const prints=[0,96,192].map(x=>region(x,96));
  const cloth=W.buf('prints'),tint=W.lin(white);
  rows(([a,b,c,d],id,j)=>{
    const x=d[0],tilt=a[0]-x;
    cloth.quad(a,b,c,d,[-Math.sqrt(1-(tilt/.66)**2),-tilt/.66,0],prints[id],tint);
    if(j===0){
      // Keep each wire on the court side of the second-floor gallery.
      const rail=-10.393;
      W.beam('metal',W.V(x,4.82,rail),W.V(x,wire(rail),rail),.026,.026,'#777574',true);
      for(const end of [rail,bowDepth(x)])
        W.beam('metal',W.V(x,wire(0),0),W.V(x,wire(end),end),.014,.014,'#777574',true);
    }
  });
  displays((x,z,yaw,i)=>{
    panel('prints',x,.045,z,.74,1.52,yaw,white,region(288+72*(i%3),72));
    box('metal',x,.009,z,.76,.047,.35,navy,yaw);
  });
  panel('prints',7.52,0,0,4.6,2.26,-pi/2,white,region(504,264));
}
