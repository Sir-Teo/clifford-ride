// The photographed B 第十一街 post stands beside a newer municipal plate.
// Its distance to the end gate is reconstructed from the sight line.
export const fulinPosts=[
  [614.72,-203.12], // blue plate
  [612.37,-203.08], // green cantilever
  [611.51,-202.94]  // yield triangle
];

// The mature trees bracket the roof rather than sprouting through it.
// Keep the hedge outside the two pedestrian paths on the eastern side.
export function fulinVerge(ground){
  // An inferred street light on the opposite verge illuminates the
  // rubber strip. The arm reaches south between the two crowns.
  const plants=[{x:619.35,z:-210.88,k:3,s:-Math.PI/2,lift:.07}];
  for(const [x,z,scale,crown] of [[610.91,-201.24,.98,0],[619.72,-203.85,.85,1]])
    plants.push({x,z,k:0,s:scale,lift:.07,crown,stretch:1.06,azimuth:x,c:[.81,.98,.72]});
  const shrub=(x,z,s,lift,stretch)=>plants.push({
    x,z,k:2,s,y:ground(x,z)+lift,stretch,azimuth:x,c:[.84,1.12,.63]
  });
  shrub(611.85,-201.92,.43,.37,1.38);
  for(let i=0;i<4;i++)shrub(614.65+i*.185,-202.36,.66,.058,1.24);
  for(let i=0;i<9;i++)shrub(610.76+.23*Math.cos(i),-201.76+i*.46,1.18,.04,1.87);
  for(let i=0;i<4;i++)shrub(612.43+i*.59,-200.93,.89,.16,1.64);
  return plants;
}

export function fulinCorner({ground,box,cyl,sign,walls}){
  const font='"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif';
  const steel='#909da1',green='#188e76',white='#eff6ea';
  const foot=(i,r=.05)=>{
    const [x,z]=fulinPosts[i];
    for(const side of [-1,1]){
      walls.push([x-r,z+side*r,x+r,z+side*r],[x+side*r,z-r,x+side*r,z+r]);
    }
    return [x,ground(x,z)+(i===2?.003:.071),z];
  };
  const ink=(g,t,x,y,size,family=font,col=white)=>{
    g.font='700 '+size+'px '+family;g.fillStyle=col;g.fillText(t,x,y);
  };
  function board(x,y,z,w,h,c,draw){
    box('metal',x,y-h/2,z,w,h,.033,c);
    sign('',x,y,z-.021,Math.PI,w,h,{streetPlate:true,fg:white,glow:.13,day:.045,draw});
  }
  {
    const [x,y,z]=foot(0);
    cyl('metal',x,y-.15,z,.042,2.45,steel,10);
    cyl('metal',x,y,z,.078,.19,'#838987',10,.061);
    for(const h of [1.99,2.22])box('metal',x,y+h,z,.86,.038,.048,steel);
    board(x,y+2.095,z-.07,1.82,.51,'#0a629d',(g,w,h)=>{
      g.scale(w/364,h/102);
      g.fillStyle='#1065a0';g.fillRect(0,0,364,102);
      g.strokeStyle='#e5f5ff';g.lineWidth=3;g.strokeRect(1.5,1.5,361,99);
      [...'祈福福临十一街'].forEach((t,i)=>ink(g,t,50+44*i,26,25));
      ink(g,'QIFU  FULIN  11  JIE',182,58,17,'sans-serif');
      g.fillStyle='#f8f8f2';g.fillRect(1,72,362,29);
      ink(g,'←     福临路',66,86,17,font,'#175a8c');
      ink(g,'福华路     →',299,86,17,font,'#175a8c');
      ink(g,'B 区',182,86,14,font,'#175a8c');
    });
  }
  {
    const [x,y,z]=foot(1);
    cyl('metal',x,y-.15,z,.046,2.45,green,12);
    box('metal',x+.517,y+2.24,z,1.11,.071,.079,green);
    for(const u of [.26,.95])box('metal',x+u,y+2.14,z,.028,.15,.033,steel);
    // Weathered striped sleeve on the post and a loose cone beside it.
    const pale='#e9dad1',rose='#ce6e6a',rubber='#373838';
    box('plain',x,y,z,.245,.082,.245,rubber);
    for(let j=0;j<6;j++)cyl('metal',x,y+.082+j*.106,z,.081,.106,j%2?pale:rose,12);
    const X=x+.32,Z=z-.258,Y=ground(X,Z)+.071;
    box('plain',X,Y,Z,.369,.061,.369,rubber);
    box('plain',X,Y+.061,Z,.317,.04,.317,'#484645');
    for(let j=0;j<5;j++)
      cyl('plain',X,Y+.101+j*.09,Z,.146-j*.021,.09,j%2?pale:rose,10,.125-j*.021);
    cyl('plain',X,Y+.551,Z,.041,.003,rubber,10);
    walls.push([X-.18,Z,X+.18,Z]);
    board(x+.599,y+1.998,z,.89,.383,'#096b51',(g,w,h)=>{
      g.scale(w/252,h/108);
      g.fillStyle='#08705c';g.fillRect(0,0,252,108);
      g.strokeStyle=white;g.lineWidth=4;g.strokeRect(2,2,248,104);
      g.fillStyle=white;g.fillRect(57,2,3,104);
      ink(g,'◇',30,34,44,'sans-serif');ink(g,'B',30,80,36,'sans-serif');
      ink(g,'第 十 一 街',155,34,30);
      ink(g,'E L E V E N T H',155,80,19,'sans-serif');
    });
  }
  {
    const [x,y,z]=foot(2);
    const X=611.85,Z=-201.92,Y=ground(X,Z);
    cyl('plain',X,Y,Z,.178,.35,'#315450',16,.213);
    cyl('plain',X,Y+.31,Z,.216,.052,'#b8c873',16);
    cyl('plain',X,Y+.362,Z,.232,.044,'#385956',16);
    cyl('plain',X,Y+.406,Z,.202,.01,'#504332',16);
    walls.push([X-.223,Z,X+.223,Z]);
    cyl('metal',x,y-.13,z,.034,2.1,'#40917d',12);
    sign('',x,y+2.02,z-.058,Math.PI-.47,.79,.703,{streetPlate:true,glow:.13,day:.04,draw:(g,w,h)=>{
      g.beginPath();g.moveTo(.05*w,.05*h);g.lineTo(.95*w,.05*h);g.lineTo(.5*w,.95*h);
      g.closePath();g.fillStyle='#efefe7';g.fill();
      g.lineJoin='round';g.strokeStyle='#ae3629';g.lineWidth=w*.071;g.stroke();
      ink(g,'让',w*.5,h*.385,h*.326,font,'#393431');
    }});
  }
}
