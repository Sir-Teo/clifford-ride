// Printed wraps on the two lobby columns, after the September 2022 guidance
// photograph: small pictures on white, upright blue letters over a thin rule
// and a blue band where the mosaic starts. ACADEMICS is legible. The second
// heading is cut off after FINE. All pictures here are original drawings.
const pi=Math.PI,blue='#2b4fa8';
function picture(g,x,y,w,h,k,r){
  const rect=(a,b,c,d,f)=>{g.fillStyle=f;g.fillRect(x+a*w,y+b*h,c*w,d*h)};
  const dot=(a,b,s,f)=>{g.fillStyle=f;g.beginPath();g.ellipse(x+a*w,y+b*h,s*w,s*w,0,0,2*pi);g.fill()};
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
  const kind=k%6;
  rect(0,0,1,1,['#c9b48d','#22252f','#5f9d4e','#d9dedd','#e9c23e','#7e3b46'][kind]);
  if(kind===1){rect(0,0,1,.5,'#3a1d3c');for(let i=0;i<4;i++)dot(.15+i*.23,.1,.04,'#ffe7a8')}
  if(kind===2){rect(0,0,1,.36,'#9fc6de');rect(0,.36,1,.12,'#3f7539')}
  if(kind===3){rect(0,0,1,.55,'#b9c9cf');rect(.1,.08,.8,.34,'#2f5b4c')}
  if(kind===0||kind===3)rect(0,.74,1,.26,'#8a6b48');
  // Small figures from behind or far away. No faces at this size.
  const n=3+k%4;
  for(let i=0;i<n;i++){
    const u=(i+.6)/(n+.2),v=.42+.1*r(),c=['#f4f3ee','#2c4778','#c23f43','#e7b32f','#3a7b60'][(i*3+k)%5];
    rect(u-.07,v+.1,.14,.5,c);dot(u,v,.055,['#2a1f1c','#3c2b22','#191618'][(i+k)%3]);
    if(kind===1)rect(u-.13,v+.16,.26,.05,'#f0d9a8');
    if(kind===3||kind===0)rect(u-.09,v+.36,.18,.06,'#fffef6');
  }
  if(kind===4){dot(.3,.6,.15,'#c93d50');dot(.66,.5,.18,'#3c86b0');rect(.2,.75,.6,.1,'#fff')}
  g.restore();
}
export function columnWraps(W,places){
  const w=W.compact?512:1024,h=w/2;
  W.art('wrap',w,h,g=>{
    g.scale(w/1024,w/1024);
    let seed=53;const r=()=>(seed=seed*16807%2147483647)/2147483647;
    g.fillStyle='#f3f4f6';g.fillRect(0,0,1024,512);
    for(let i=0;i<9;i++){g.fillStyle='#dfe6ee70';g.beginPath();g.ellipse(1024*r(),512*r(),90,40,r()*3,0,2*pi);g.fill()}
    g.textAlign='left';
    for(const [i,word] of ['ACADEMICS','FINE ARTS'].entries()){
      const x=256+i*512;
      g.save();g.translate(x+17,300);g.rotate(-pi/2);g.fillStyle=blue;g.font='bold 50px sans-serif';g.fillText(word,0,0,272);g.restore();
      g.fillStyle=blue;g.fillRect(x-3,312,6,158);
    }
    let k=0;
    for(let c=0;c<8;c++){
      // Two ranks of pictures either side of each heading.
      const x0=18+c*128+(c%4===1?-26:c%4===2?26:0);
      for(let y=20;y<430;k++){
        const a=70+28*r(),b=46+24*r(),x=x0+(92-a)*r();
        g.fillStyle='#51586940';g.fillRect(x+2,y+3,a,b);picture(g,x,y,a,b,k*5+c,r);
        if(k%4===1){g.fillStyle='#8f96a3';g.fillRect(x,y+b+5,a*.8,2.5);g.fillRect(x,y+b+10,a*.55,2.5)}
        y+=b+24+12*r();
      }
    }
    g.fillStyle=blue;g.fillRect(0,0,1024,9);g.fillRect(0,496,1024,16);
  });
  const b=W.buf('wrap'),c=W.lin('#ffffff'),n=32,R=.3415,low=.903,high=2.86;
  for(const [x,z,turn] of places){
    const k=b.nv;
    for(let i=0;i<=n;i++){
      const a=turn+2*pi*i/n,s=Math.sin(a),t=Math.cos(a);
      for(const [y,v] of [[low,0],[high,1]])b.v(x+R*s,y,z+R*t,s,0,t,i/n,v,...c);
    }
    for(let i=0;i<n;i++){const a=k+i*2;b.tri(a,a+2,a+1);b.tri(a+1,a+2,a+3)}
  }
}
