// Looking uphill out of 第二十街 in the May 2017 Baidu traverse.
// The leaves stand open, pointing downhill along the two gutters.
// Keep each one level on its hinges despite the grade along the road.
const white='#eae9e2', stone='#c5c5c0', iron='#212325', brass='#ca9c4e';
const x=1305.35,z=130.6;

export function twentiethGate({roads,ground,box,solid}){
  const r=roads[707];
  if(r?.n!=='福华二十街'||r.w!==5.5||r.p.slice(-2).join()!=='1294.8,130.6,1321.9,130.6')return;
  const y=ground(x,z)+.14;
  for(const side of [-1,1]){
    const Z=v=>z+side*v;
    const stonework=(v,w,d,b,h,c)=>box('white',x,y+b,Z(v),w,h,d,c);
    // Tall plain piers with a narrow, weathered cap. The northern
    // railing ends at the existing D block garden wall.
    stonework(3.32,.69,.68,-.52,3.3,white);
    stonework(3.32,.73,.71,2.76,.065,stone);
    stonework(3.32,.75,.73,2.825,.063,white);
    stonework(3.32,.71,.70,-.4,.58,stone);
    solid(x,Z(3.32),.71,.7);
    const end=side<0?5.45:9.18, middle=(3.64+end)*.5, width=end-3.64;
    stonework(middle,.23,width,-.53,1.10,white);
    stonework(middle,.28,width,.57,.085,stone);
    solid(x,Z(middle),.29,width);
    if(side>0){
      for(const v of [6.4,end]){
        stonework(v,.38,.38,-.53,2.47,white);
        stonework(v,.43,.42,1.94,.08,stone);
      }
      box('hedge',x-.57,y-.58,Z(middle),.77,1.12,width,[.71,.81,.53]);
    }
    for(const h of [.72,1.71])box('metal',x,y+h,Z(middle),.055,.051,width,iron);
    const bars=Math.ceil(width/.205);
    for(let i=0;i<bars;i++)box('metal',x,y+.65,Z(3.64+(i+.5)*width/bars),.031,1.16,.031,iron);

    // The repeated open lozenge at hand height is picked out in gold.
    const leaf=(u,h,w,b,c=iron,offset=0,angle=0)=>
      box('metal',x-u,y+h-b/2,Z(2.98+offset),w,b,c===brass ? .027 : .052,c,0,0,angle);
    const mid=1.835;
    for(const v of [.21,2.14,2.5])leaf(mid,v,2.98,.06);
    for(let j=0;j<=8;j++)leaf(.37+j*.366,1.35,j%8 ? .035 : .061,2.3);
    for(const v of [.35,2.28])leaf(.39,v,.16,.12,iron,.043);
    function diamond(h,a,b,c){
      for(const i of [-1,1])for(const j of [-1,1])
        leaf(mid+i*a/2,h+j*b/2,Math.hypot(a,b)+.012,.032,c,-.039,i*j*Math.atan2(b,a));
    }
    diamond(2.32,.22,.18,iron);
    diamond(1.20,.76,.415,brass);
    diamond(1.20,.41,.218,brass);
    solid(x-mid,Z(2.98),2.98,.124);
  }
}
