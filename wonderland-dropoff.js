// 鸿福路. A white pedestrian rail between the westbound road and the
// short vehicle queue, ending before the colourful Wonder Park entrance.
import {wonderCourt} from './wonderland-court.js';
import {bollard} from './wonderland-food.js';

export function dropoff(env,kerb){
  const {ground,buf,lin,solid}=env;
  const rail=x=>kerb(x)-1.09;
  const point=(x,h)=>[x,ground(x,rail(x))+.272+h,rail(x)];
  // Short alternating sleeves replace the hoops opposite the bus stop.
  for(let j=0;j<20;j++){
    const x=376.75+.63*j;
    // The sleeves share their rims. Omit buried caps between colours.
    const [,y,z]=point(x,-.048),batch=buf('metal',x,z);
    const uv=[[0,0],[1,0],[1,1],[0,1]],yellow=lin('#e7b644'),ink=lin('#353437');
    const corners=[[-1,-1],[-1,1],[1,1],[1,-1]];
    const pt=(j,i)=>[x+corners[j][0]*.0475,y+i*.165,z+corners[j][1]*.0475];
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      const n=[(corners[j][1]-corners[k][1])/2,0,(corners[k][0]-corners[j][0])/2];
      for(let i=0;i<6;i++)
        batch.quad(pt(j,i),pt(k,i),pt(k,i+1),pt(j,i+1),n,uv,i%2?yellow:ink);
    }
    batch.quad(pt(0,6),pt(1,6),pt(2,6),pt(3,6),[0,1,0],uv,yellow);
    solid(x,rail(x),.105,.105);
  }
  hoopRails(env,rail,[[319.6,327.6,3],[327.6,335.6,3],[335.6,376.3,14],[389.17,465.2,26]]);
  // Cars in the photographed queue face west. Keep the ramp, bridge
  // column, planters and both end manoeuvres open.
  const paint=['#25262a','#e9e8e2','#d9d7d2','#393b3b','#ebe8dd'];
  // A thin ochre edge separates the queue and passing traffic.
  const p=x=>[x,ground(x,kerb(x)-3.64)+.115,kerb(x)-3.64];
  for(let x=336;x<464;x+=2){
    const a=p(x),b=p(x+2);
    buf('paint',x,a[2]).quad(a,[x,a[1],a[2]+.104],[x+2,b[1],b[2]+.104],b,
      [0,1,0],[[0,0],[0,1],[1,1],[1,0]],lin('#c5a363'));
  }
  return [343.8,359.9,370.2,393.8,404.1,414.4,431.9,443.8,454.1].map((x,i)=>({
    x,z:kerb(x)-5.05,k:4,s:-1.564,c:lin(paint[i%paint.length]),parkModel:[1,2,4,0,3][i%5]
  }));
}

// Use the same bent hoops at the separate scooter bays east of Wonder Park.
export function hoopRails({ground,buf,lin,box,solid,details,Buf},rail,runs){
  const point=(x,h)=>[x,ground(x,rail(x))+.272+h,rail(x)];
  const ivory=lin('#f4f4ee'),shade=lin('#bbbfbc'),uv=[[0,0],[1,0],[1,1],[0,1]];
  // A three-facet crown keeps the full span and rises within 8 mm of
  // the old circular tip. Keep each fold in the range-culled metal trim.
  const crown=[[-1,0],[-.52,.95],[.52,.95],[1,0]];
  for(const [start,end,count] of runs){
    const w=(end-start)/count,yaw=Math.atan2(rail(start)-rail(end),end-start);
    for(let i=0;i<=count;i++){
      const x=start+i*w,[,,z]=point(x,0);
      if(i<count||!runs.some(r=>r[0]===end)){
        box('metal',...point(x,-.042),.276,.164,.324,'#373e41',yaw);
        box('metal',...point(x,.121),.089,.971,.094,'#e3e3df',yaw);
        box('metal',...point(x,.816),.098,.108,.104,'#b73233',yaw);
      }
      if(i===count)break;
      const length=w/Math.cos(yaw);
      const n=[Math.sin(yaw),0,Math.cos(yaw)];
      box('metal',...point(x+w/2,.141),length,.048,.054,'#c4c9c8',yaw);
      solid(x+w/2,rail(x+w/2),length,.116,yaw);
      // The white loops are folded strips. They share the metal batch
      // and follow the bend and grade without a new transparent texture.
      const d=(w-.12)/10;
      for(let j=0;j<10;j++){
        const c=x+.06+d*(j+.5);
        const inner=d*.433-.016,outer=d*.433+.016;
        // Index each hoop within one close-trim cell. The folds share
        // positions and normals up to the colour break on the right leg.
        const B=details?details.batch('metal',c,rail(c),Buf,false):buf('metal',c,z);
        let a=point(c-inner,.169),b=point(c-outer,.169);
        let i0=B.v(...a,...n,0,0,...ivory),i1=B.v(...b,...n,1,0,...ivory);
        for(const [u,v] of crown){
          const p=point(c+inner*u,.897+inner*v),q=point(c+outer*u,.897+outer*v);
          const i2=B.v(...q,...n,1,1,...ivory),i3=B.v(...p,...n,0,1,...ivory);
          B.tri(i0,i1,i2,i0,i2,i3);
          i0=i3;i1=i2;
          a=p;b=q;
        }
        B.quad(a,b,point(c+outer,.169),point(c+inner,.169),n,uv,shade);
      }
    }
  }
}

// Original drawing after the eastern entrance visible in the 2022 view.
// The two rows of raised white lettering sit over a bright skyline.
export function parkSign(g,w,h){
  g.clearRect(0,0,w,h);
  g.save();g.scale(w/800,h/440);
  const colors=['#db3945','#3baddd','#9ebc29','#fab925','#e43f82','#42c3b3'];
  function disc(x,y,r,col){
    g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();
  }
  function flag(x,y,l,t,c){
    g.fillStyle=c;g.beginPath();g.moveTo(x-l/2,y);
    g.lineTo(x,y+t);g.lineTo(x+l/2,y);g.closePath();g.fill();
  }
  for(let i=0;i<11;i++){
    const x=92+i*58,y=45+54*(1+Math.cos(i*2.3));
    g.fillStyle=colors[i%6];g.fillRect(x,y,56,314-y);
    flag(x+28,y,65,-43,colors[(i+2)%6]);
    flag(x+28,312,56,68+42*Math.sin(i*1.8),colors[(i+3)%6]);
    for(const a of [x+9,x+33]){g.fillStyle='#295069';g.fillRect(a,y+15,13,23)}
  }
  for(let i=0;i<12;i++){
    const u=Math.cos(i*Math.PI/6),v=Math.sin(i*Math.PI/6);
    g.beginPath();g.moveTo(692,200);g.lineTo(692+95*u,200+117*v);
    g.strokeStyle='#edcf99';g.lineWidth=6;g.stroke();
    disc(692+95*u,200+117*v,21,colors[i%6]);
  }
  disc(692,200,32,'#edac14');disc(692,200,18,'#efedf1');
  for(const [name,x,y,size] of [['WONDER  PARK',340,178,73],['动感乐园',346,272,93]]){
    g.font='900 '+size+'px sans-serif';g.lineJoin='round';
    g.strokeStyle='#392438';g.lineWidth=19;g.strokeText(name,x,y+9);
    g.fillStyle='white';g.fillText(name,x,y);
  }
  g.restore();
}

export function wonderPark({base,at,block,panel,word},env,top){
  wonderCourt(env,top);
  const g=base(477.5)+.09;
  block(470,485,31.53,.91,1.14,2.29,'#5c2824','metal');
  block(470,485,32.37,.56,1.89,3.78,'#8e332a','metal');
  for(const [a,b] of [[470,473.5],[481.8,485]])panel(a,b,g-.32,4.96,.093,'#281d1c','white');
  for(let i=0;i<7;i++){
    const x=474.21+i*1.16;
    block(x-.17,x+.17,32.28,.09,3.55,.136,'#ffe7c4','goldScreen');
  }
  for(const x of [470.61,473,482.35,484.36]){
    const [u,,v]=at(x,g,1.24);
    block(x-.54,x+.54,g-.4,32-g,1.24,2.32,'#a3392e');
    env.solid(u,v,1.08,2.32);
  }
  word('动感乐园',477.5,38,1.5,13.45,8.33,{draw:parkSign,pixelsPerMetre:64,glow:1});
  block(485,494.45,31.69,1.92,1.21,1.52,'#272628','metal');
  word('BURGER KING 汉堡王',490.26,32.72,1.994,7.8,1.14,{tenant:true,fg:'#fff1d6',glow:1.28});
  for(let i=0;i<2;i++)for(let j=0;j<6;j++){
    const x=i?483.9+j*.83:471.12-j*.84,z=-620.92+j*.74;
    bollard(env,x,z);
  }
}
