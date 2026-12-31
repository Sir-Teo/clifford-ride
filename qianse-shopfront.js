// The west wall, street-facing glass and side window seen in the two
// May 2017 panoramas. All lettering and product silhouettes are redrawn.
import {MeshStandardMaterial,DoubleSide} from './lib/three.module.min.js';

export function martFinish({mats,cv,tx,rng,night,buf,lin,compact},X,Y,Z){
  if(!mats.martFront){
    const size=compact?768:1024;
    const [canvas,g]=cv(size,size),r=rng(136874);
    if(compact)g.scale(.75,.75);
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    const label=(s,x,y,font,c)=>{
      g.fillStyle=c;g.font=font;g.textBaseline='middle';g.textAlign='center';g.fillText(s,x,y);
    };
    const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill()};
    // Three separate bays of bottles, cartons and snacks behind tinted glass.
    const colours=['#ba6942','#55985a','#d3b956','#95a89b','#6b9ac7','#9b3031','#ecd576','#526da1'];
    for(let bay=0;bay<3;bay++){
      const L=bay*338;
      rect(L,0,338,512,'#192322');
      for(let j=0;j<5;j++){
        const y=481-j*91;
        for(let x=L+8;x<L+312;){
          const w=12+Math.floor(r()*24),h=31+r()*31,c=colours[Math.floor(r()*8)];
          if(j%2){
            rect(x+w*.32,y-h-11,w*.34,13,'#a8ac87');
            rect(x+w*.28,y-h-12,w*.42,5,c);
          }
          rect(x,y-h,w-2,h,c);
          rect(x+1,y-h+4,2,h-10,'rgba(255,255,255,.32)');
          rect(x+.62*w,y-h,w*.3,h,'rgba(0,0,0,.21)');
          rect(x+3,y-h*.71,w-8,h*.36,'rgba(246,238,203,.66)');
          x+=w;
        }
        rect(L,y,338,9,'#808371');rect(L,y+8,338,8,'#1b211d');
        for(let x=L+10;x<L+304;x+=52)rect(x,y,18,7,'#ded1a1');
      }
      rect(L,0,338,512,'rgba(10,32,33,.46)');
      const sky=g.createLinearGradient(0,0,0,512);
      sky.addColorStop(0,'rgba(10,12,10,.86)');
      sky.addColorStop(.3,'rgba(24,32,30,.39)');sky.addColorStop(.7,'rgba(55,86,96,.14)');
      sky.addColorStop(1,'rgba(16,18,15,.55)');
      rect(L,0,338,512,sky);
      for(let i=0;i<140;i++)
        disc(L+20+r()*298,40+r()*225,4+14*r(),'rgba(132,162,121,.063)');
      rect(L,264,338,26,'#11649a');
      for(const x of [L+97,L+256])label('PRIME MART',x,278,'bold 12px sans-serif','#dbddc8');
      for(const x of [L,L+332])rect(x,0,6,512,'#151f20');
    }
    // A round blade sign with a blue field and a curved yellow foot.
    disc(160,683,153,'#acb5ad');disc(160,683,147,'#186193');
    g.save();g.beginPath();g.arc(160,683,142,0,2*Math.PI);g.clip();
    rect(0,729,320,120,'#edca51');disc(160,663,106,'#186193');
    g.restore();
    label('便利店',160,694,'bold 54px sans-serif','#f5f0d5');
    for(const [i,c] of ['#9bca4c','#e44461','#ffd057'].entries()){
      const x=92+i*68,y=i===1?603:619;
      rect(x-27,y-17,54,42,c);disc(x,y-18,15,c);disc(x,y-18,9,'#186193');
    }
    for(const [i,letter] of Array.from('PRIME MART').entries()){
      g.save();g.translate(160,683);g.rotate((4.5-i)*.183);
      label(letter,0,119,'bold 25px sans-serif','#181e29');g.restore();
    }
    rect(335,525,250,171,'#174f79');rect(344,546,232,6,'#7ca6b4');
    label('营业中',460,600,'bold 53px sans-serif','#dbe6dd');
    label('便 利 店',460,657,'bold 29px sans-serif','#e1dfce');
    // Fine off-white mosaic with water marks below exposed tile joints.
    rect(601,524,421,496,'#a09782');
    for(let j=0;j<41;j++)for(let i=0;i<35;i++){
      const k=218+Math.floor(r()*27-28*Math.exp(-j*.13)*(1+r()*Math.sin(i*7)));
      rect(602+i*12,525+j*12,11.1,11.1,'rgb('+k+','+(k-2)+','+(k-8)+')');
    }
    rect(335,720,249,174,'#c4521a');
    label('e 栈',461,779,'bold 61px sans-serif','#fff2ca');
    label('智能快递柜',461,851,'bold 26px sans-serif','#fff2d2');
    // Four rows of barrel tiles fit beneath the locker sign. The gutter
    // keeps the shelf and mosaic colours outside the filtered roof edge.
    for(let j=0;j<4;j++)for(let i=0;i<59;i++){
      const x=i*10,y=904+j*29;
      rect(x,y,10,29,['#934831','#874431','#984e36'][Math.floor(r()*3)]);
      rect(x+2,y,3,29,'#ffbb8740');
      rect(x+7,y,3,29,'#39181061');
      rect(x,y,10,5,'#38170f75');
    }
    const map=tx(canvas);
    mats.martFront=new MeshStandardMaterial({map,side:DoubleSide,vertexColors:true,roughness:.55});
    mats.martGlass=new MeshStandardMaterial({map,side:DoubleSide,vertexColors:true,roughness:.24,
      emissiveMap:map,emissive:0xffe0ab,emissiveIntensity:0});
    night.push([mats.martGlass,1.63]);
  }
  // u increases south along the wall. Positive v is towards the road.
  function print(u,h,v,w,d,height,rect,tint,glass=false){
    const b=buf(glass?'martGlass':'martFront',X,Z),[x,y,W,H]=rect;
    const p=(t,k)=>[X-v-d*t,Y+h+k,Z+u+w*t],L=Math.hypot(w,d);
    b.quad(p(0,0),p(1,0),p(1,height),p(0,height),[-w/L,0,-d/L],
      [[x,y+H],[x+W,y+H],[x+W,y],[x,y]].map(([s,t])=>[s/1024,1-t/1024]),
      lin(tint),undefined,[.78,.8,.95,.89]);
  }
  return print;
}
