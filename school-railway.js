// Display study from the 14 April 2026 open day. The photograph looks
// along the board. Here +u is to the viewer's right and +v is upstage.
// The two tracks disappear behind the mountains outside the visible run.
const snow='#fffefa',chalk='#f5f3eb',ink='#1e2634',grey='#a0a4ad',red='#b53230';
const wire='#942837',gold='#d68b27',grass='#99bb4a',pi=Math.PI;
const stream=v=>.16-.21*v+.051*Math.sin(10*v);
const road=u=>.265*u-.035;
const tent=[.532,-.207];
const sheep=[[.268,-.34],[.482,-.363],[.633,-.297],[.357,-.154],[.111,-.066],
  [.021,.087],[-.132,.307],[-.047,.287],[.056,-.236]];
const pines=[
  [-.642,.022],[-.616,-.061],[-.666,-.105],[-.771,-.131],[-.599,-.221],[-.747,-.276],
  [-.687,-.379],[-.607,-.35],[-.548,.095],[.692,.346],[.99,.092],[.99,.017],
  [.981,-.064],[1.008,-.132],[.965,-.223],[1.043,-.316],[.307,.346],[.406,.318]
];
// Main line on graded piers, with the last curve down to the edge of
// the model. The other visible tunnel opens onto the short near track.
function line(t,near=false){
  if(near)return [-.9+.033*t+.096*t*t,.013,-.123-.31*t];
  return [-.739+1.704*t-.143*Math.pow(t,9),.014+.111*(1-t)**2,
    .238-.099*t-.568*Math.pow(t,7)];
}

export function railwayPaint(g,shadow,rng){
  g.save();g.scale(-1,1);
  g.beginPath();g.rect(-1.14,-.475,2.28,.95);g.clip();
  const c=g.createLinearGradient(-.7,0,.72,0);
  for(const [x,tint] of [[0,snow],[.15,'#ecf1f1'],[.27,'#cfb7a3'],[.39,'#b3bd6c'],
    [.65,grass],[.96,'#accb51'],[1,'#a6a9a0']])c.addColorStop(x,tint);
  g.fillStyle=c;g.fillRect(-1.14,-.475,2.28,.95);
  const stroke=(color,w,pos,n=32)=>{
    g.strokeStyle=color;g.lineWidth=w;g.beginPath();
    for(let i=0;i<=n;i++)g.lineTo(...pos(i/n));
    g.stroke();
  };
  const river=t=>[stream(t-.5),t-.5];
  stroke('#c3cb95',.048,river);
  stroke('#84cfe8',.036,river);
  stroke('#4d9ad4',.022,river);
  for(let i=0;i<2300;i++){
    const x=rng()*2.28-1.14,z=rng()-.5;
    g.fillStyle=i%5?'#f9f9dc78':'#26332447';
    g.fillRect(x,z,.004+.012*rng(),.003+.008*rng());
  }
  for(let i=0;i<120;i++){
    const z=rng()-.5;
    g.fillStyle='#f8feffd4';g.fillRect(stream(z)+.028*rng()-.015,z,.004,.019*rng());
  }
  for(const near of [false,true]){
    const track=t=>{const [x,,z]=line(t,near);return [x,z]};
    stroke('#26283126',.106,track);stroke('#20233745',.074,track);
  }
  stroke('#2e190b42',.142,t=>[t*1.75-.845,road(t*1.75-.845)+.045]);
  for(const [x,z] of pines)shadow(g,x-.012,z,.061,.054,'#313a32a9');
  for(const [x,z] of sheep)shadow(g,x-.005,z,.063,.044,'#282611a7');
  for(const z of [-.114,.232])shadow(g,-.88,z,.36,.262,'#27344198');
  shadow(g,...tent,.175,.164,'#342c1ce3');
  shadow(g,.881,.298,.345,.136,'#231e24a7');
  g.restore();
}

export function westernRailway(W,x,y,z,random){
  const at=(u,h,v)=>W.V(x-u,y+h,z+v);
  const block=(u,h,v,w,t,d,c,a=0)=>W.box('plain',x-u,y+h,z+v,w,t,d,c,a);
  const disc=(u,h,v,r,t,c,r1=r,n=10)=>W.cyl('plain',x-u,y+h,z+v,r,t,c,n,r1);
  const beam=(a,b,w,h,c)=>W.beam('plain',at(...a),at(...b),w,h,c);
  const label=(u,h,v,w,t,a,i)=>W.panel('scienceSheets',x-u,y+h,z+v,w,t,pi+a,'#ffffff',
    [[i/3+.005,.005],[(i+1)/3-.005,.005],[(i+1)/3-.005,.161],[i/3+.005,.161]]);

  // Crumpled white slopes with a darker band of bare rock underneath.
  // Cut two flat dark recesses into their fronts at the rail elevations.
  function hill(u,h,v,w,d){
    const buffer=W.buf('plain'),n=11;
    const facet=(a,b,c,col)=>{
      const p=b.clone().sub(a).cross(c.clone().sub(a)).normalize();
      if(p.y<0)p.negate();
      const rgb=W.lin(col),k=buffer.nv;
      for(const q of [a,b,c])buffer.v(q.x,q.y,q.z,p.x,p.y,p.z,0,0,...rgb);
      buffer.tri(k,k+1,k+2);
    };
    let prev;
    for(let j=0;j<=4;j++){
      const ring=[];
      for(let i=0;i<n;i++){
        const a=2*pi*(i+.19*j)/n,r=(.96+.08*random())*(1-j*.219);
        ring.push(at(u+w*r*Math.cos(a),h*(j*.23+.08*random()),v+d*r*Math.sin(a)));
        if(!j)ring[i].y=y+.001;
      }
      if(prev)for(let i=0;i<n;i++){
        const a=prev[i],b=prev[(i+1)%n],c=ring[(i+1)%n],e=ring[i];
        facet(a,b,c,j===1?'#9da0aa':j===2?'#c1c6ce':snow);
        facet(a,c,e,j===1?'#acb0b9':j===2?'#dcdde1':'#edf1f2');
      }
      prev=ring;
    }
    const top=at(u,h,v);
    for(let i=0;i<n;i++)facet(prev[i],prev[(i+1)%n],top,snow);
  }
  hill(-.866,.378,.243,.24,.189);
  hill(-.709,.292,.303,.187,.134);
  hill(-.95,.237,-.051,.153,.167);
  hill(-.972,.288,.073,.13,.141);
  for(const near of [false,true]){
    const [u,h,v]=line(near?.48:.095,near),a=near?.12:1.21;
    const frame=(dx,dy,d,w,t,b,c)=>block(u+Math.cos(a)*dx+Math.sin(a)*(d-.174),h+dy,
      v+Math.sin(a)*dx-Math.cos(a)*(d-.174),w,t,b,c,a);
    frame(0,-.013,.076,.137,.137,.19,grey);
    frame(0,-.004,.174,.099,.1,.01,ink);
    for(const s of [-1,1])frame(s*.058,-.01,.18,.016,.124,.03,chalk);
    frame(0,.102,.18,.143,.033,.027,snow);
    label(u+.021*Math.sin(a),h+.103,v-.021*Math.cos(a),.095,.031,a,1);

    // Jointed black track with silver running surfaces and dark sleepers.
    const n=near?6:27;
    function point(i,d=0,lift=0){
      const [x,h,z]=line(i/n,near),[X,,Z]=line((i+.001)/n,near);
      const k=d/Math.hypot(X-x,Z-z);
      return [x+k*(Z-z),h+lift,z-k*(X-x)];
    }
    for(let i=2;i<n;i++){
      const [x,h,z]=point(i);
      if(h>.022){
        beam(point(i,0,-.011),point(i+1,0,-.011),.076,.017,'#89939d');
        if(i%3===0)block(x,.002,z,.027,h-.012,.072,'#7e8a90');
      }
      for(const s of [-1,1]){
        beam(point(i,.025*s,.006),point(i+1,.025*s,.006),.011,.016,ink);
        beam(point(i,.025*s,.015),point(i+1,.025*s,.015),.005,.003,'#616c78');
      }
      for(let k=0;k<3;k++){
        const t=i+k/3;
        beam(point(t,-.038),point(t,.038),.008,.007,ink);
      }
    }
  }

  // The deck crosses above the tracks. Its white tower carries two fans
  // of red thread with gold inner stays. One tiny car on either approach
  // and a purple car directly beneath the fan give the project its scale.
  const tower=.228,top=.233;
  const pos=(u,h,d=0)=>[u,h,road(u)+d];
  for(const [a,h,b,H] of [[-.724,.013,-.542,top],[-.542,top,.64,top],[.64,top,.819,.01]]){
    beam(pos(a,h),pos(b,H),.107,.015,'#c8c8c8');
    beam(pos(a,h+.008),pos(b,H+.008),.086,.003,'#81828b');
    for(const s of [-1,1])beam(pos(a,h+.012,.051*s),pos(b,H+.012,.051*s),.008,.014,snow);
  }
  for(const s of [-1,1]){
    beam(pos(tower,.002,.093*s),pos(tower,.458,.044*s),.022,.023,chalk);
    for(let j=1;j<=8;j++)for(const d of [-1,1])
      beam(pos(tower,.448-j*.002,.044*s),pos(tower+d*(.036+j*.04),.254,.053*s),.0035,.0035,
        j<3?gold:j%2?red:wire);
  }
  block(tower,.456,road(tower),.036,.019,.119,chalk);
  block(tower,.475,road(tower),.123,.039,.018,snow,.26);
  label(tower+.003,.475,road(tower)-.011,.122,.039,.26,0);
  for(const [u,c] of [[-.25,snow],[.135,'#8151b6'],[.46,red]]){
    const a=.259,v=road(u);
    block(u,.246,v,.102,.022,.048,c,a);
    block(u,.266,v,.061,.017,.043,ink,a);
    block(u,.283,v,.044,.004,.043,c,a);
    for(const d of [-1,1]){
      block(u+.049*d,.256,v+.013*d,.007,.006,.027,d>0?snow:'#ea6849',a);
      block(u-.006*d,.266,v+.021*d,.004,.018,.004,c,a);
    }
    for(const s of [-1,1])for(const t of [-1,1])
      disc(u+.029*s-.006*t,.243,v+.008*s+.019*t,.009,.013,ink);
  }

  // The right-hand stop, its row of arch panels, and a white banded tent.
  block(.88,.002,.312,.391,.131,.136,'#a2a7b3');
  block(.88,.133,.312,.403,.008,.145,'#d1d4db');
  for(let i=-2;i<=2;i++){
    const u=.88+i*.075;
    block(u,.006,.242,.062,.098,.006,'#d3d5e2');
    block(u,.102,.242,.051,.013,.006,'#d3d5e2');
    block(u,.115,.242,.032,.008,.006,'#d3d5e2');
  }
  block(.887,.141,.286,.123,.059,.013,chalk);
  label(.887,.141,.278,.121,.058,0,2);
  const [u,v]=tent;
  disc(u,.003,v,.093,.059,'#fff2da',.092,18);
  disc(u,.049,v,.094,.012,'#dec29a',.094,18);
  disc(u,.061,v,.1,.039,snow,.037,18);
  disc(u,.1,v,.037,.011,'#b98d61',.032,14);
  disc(u,.111,v,.026,.005,chalk);
  for(let i=0;i<12;i++){
    const a=i*pi/6;
    block(u+.093*Math.cos(a),.031,v+.093*Math.sin(a),.005,.021,.021,i%2?red:gold,a);
  }
  for(const [x,z] of pines){
    const h=.053+random()*.071;
    disc(x,.002,z,.006,h*.46,'#936e4a',.006,5);
    for(let i=0;i<3;i++){
      const r=h*(.26-i*.046),y=h*(.195+.214*i);
      disc(x,y,z,r,h*.422,i%2?'#28634c':'#397e57',.002,7);
      if(x<0)disc(x,y+h*.078,z,r*.881,h*.371,snow,.001,7);
    }
  }
  for(const [x,z] of sheep){
    for(const d of [-1,1])block(x+.013*d,.002,z,.01,.023,.022,'#60483c');
    disc(x,.016,z,.022,.025,snow,.017,7);
    disc(x-.02,.016,z,.009,.019,ink,.008,6);
  }
  for(let i=0;i<(W.compact?22:58);i++){
    const x=-.518+random()*.351,z=-.422+random()*.821;
    const r=.004+random()*.014;
    disc(x,.001,z,r,r,i%2?'#948472':'#acabad',r*.646,5);
  }
}
