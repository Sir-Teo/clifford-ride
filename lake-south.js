// South-shore clearings. See docs/lake-recreation.md for the distinction
// between the visible sand, circular edge and inferred recreation fittings.
const cx=261.28,cz=837.42,radius=8.74;
export function sandCourt(x,z){
  return x>333.95&&x<371.1&&z>825.9&&z<845.1&&southClearing(x,z);
}
const pale='#e3d9c1',timber='#796047',cord='#444644';

export function southClearing(x,z,pad=0){
  if(z<825-pad||z>847+pad)return false;
  if(x<280)return (x-cx)**2+(z-cz)**2<(radius+pad)**2;
  return (x>340-pad&&x<371.1+pad&&z>826-pad&&z<845.1+pad)||
    (x>333.95-pad&&x<=340&&z>830-pad&&z<841+pad);
}

function garden({beam,ground,walls,V,items,rng},slab){
  const rand=rng(9383);
  const e=radius+1.15;
  slab(cx-e,cz-e,cx+e,cz+e,(g,w,d)=>{
    for(const [r,col] of [[e,'#b29875'],[radius,'#695840']]){
      g.fillStyle=col;g.beginPath();g.arc(w/2,d/2,r,0,Math.PI*2);g.fill();
    }
  });
  // The east side is 65 cm above the west side. Follow the slope of
  // the path with short lengths of inset stone and a lighter cap.
  const P=(x,z,h)=>V(x,ground(x,z)+h,z);
  const circle=(i,h)=>{
    const a=i*Math.PI/24;
    return P(cx+radius*Math.cos(a),cz+radius*Math.sin(a),h);
  };
  for(let i=0;i<48;i++){
    const A=circle(i,.12),B=circle(i+1,.12);
    beam('plain',A,B,.35,.37,i%3?'#8e826d':'#9b8d74');
    beam('plain',circle(i,.333),circle(i+1,.333),.409,.091,pale);
    walls.push([A.x,A.z,B.x,B.z]);
  }
  // Diagonal planting beds terminate inside the ring, shortened on
  // both sides. The long edges run southwest to northeast.
  const q=Math.SQRT1_2;
  for(let j=-3;j<=3;j++){
    const u=j*1.86,len=Math.sqrt((radius-.58)**2-(Math.abs(u)+.56)**2);
    const row=(t,b,h)=>P(cx+(u+b+t)*q,cz+(u+b-t)*q,h);
    for(const side of [-1,1]){
      beam('plain',row(-len,side*.51,.193),row(len,side*.51,.193),.08,.226,timber);
      beam('plain',row(side*len,-.54,.193),row(side*len,.54,.193),.075,.226,timber);
    }
    // Stagger little shrubs above the continuous, low hedge. Keep the
    // tips below the sightline from the path at the upper side.
    if(items)for(let t=-len+.27;t<len-.18;t+=.54+rand()*.18){
      const {x,y,z}=row(t,rand()*.26-.13,.235);
      const a=.68+.58*rand();
      items.push({x,z,y,k:2,azimuth:rand()*6.28,s:.64+.32*rand(),c:[.96*a,a,.64*a]});
    }
    const count=Math.ceil(2*len/1.6);
    for(let i=0;i<count;i++){
      const t=len*(2*i/count-1),h=.27+.041*Math.sin(4*j+8*i);
      beam('hedge',row(t,0,h),row(t+2*len/count,0,h),.93,.295,
        ['#c2d795','#d3d683','#baae6a','#dacf92'][(i+2*j+8)%4]);
    }
  }
}

function volleyball({ground,cyl,beam,V,solid,walls,rng},slab){
  const rand=rng(19801);
  slab(333.7,825.25,372,846,(g,w,d)=>{
    g.fillStyle='#a46346';g.fillRect(.25,4.98,8.9,10.91);
    for(let i=1;i<6;i++){
      g.fillStyle='#c48763';g.fillRect(i,5.1,.081,10.6);
    }
    g.beginPath();g.moveTo(6.65,1.85);
    g.quadraticCurveTo(6.7,.69,9,.7);g.lineTo(32.9,.7);
    g.bezierCurveTo(38.3,2.95,38.6,15.16,33.4,18.48);
    g.quadraticCurveTo(30.7,20.48,26.56,19.76);
    g.lineTo(10.3,19.36);g.quadraticCurveTo(6.65,18.6,6.65,15);
    g.closePath();g.fillStyle='#dfc490';g.fill();
    g.strokeStyle='#b19768';g.lineWidth=.219;g.stroke();
    g.save();g.clip();
    // Shallow rake marks and scuffs, interrupted at the court boundary.
    for(let i=0;i<600;i++){
      const x=6+rand()*32,z=rand()*20;
      g.fillStyle=i%2?'rgba(110,73,43,.07)':'rgba(255,249,218,.12)';
      g.beginPath();g.ellipse(x,z,.1+rand()*.48,.03+rand()*.12,rand()*3,0,Math.PI*2);g.fill();
    }
    g.strokeStyle='#65788a';g.lineWidth=.088;g.strokeRect(14.1,6.30,16,8);
    g.restore();
  });
  const x=355.8,z=835.55,top=ground(x,z)+2.57;
  for(const side of [-1,1]){
    const Z=z+side*5,y=ground(x,Z);
    cyl('metal',x,y,Z,.078,top-y+.13,'#797a76',10);
    cyl('plain',x,y+.077,Z,.142,1.52,'#2f5869',12);
    for(const h of [.19,1.44])cyl('metal',x,y+h,Z,.146,.048,pale,12);
    cyl('white',x,top+.13,Z,.084,.045,pale,10);
    solid(x,Z,.285,.285);
  }
  // Slight sag between the supports. The net itself blocks cycling.
  walls.push([x,z-5,x,z+5]);
  const pt=(v,h)=>V(x,top-.103*(1-v*v/25)-h,z+v);
  for(let i=0;i<12;i++){
    const l=i/1.2-5,r=(i+1)/1.2-5;
    for(let j=0;j<=10;j++){
      const tape=j===0||j===10;
      beam(tape?'white':'plain',pt(l,j*.1),pt(r,j*.1),tape?.026:.009,tape?.066:.009,tape?pale:cord);
    }
  }
  for(let i=-45;i<=45;i++){
    const v=i/10;
    beam('plain',pt(v,0),pt(v,1),.009,.009,cord);
  }
}

export function southShore(site,slab){
  garden(site,slab);
  volleyball(site,slab);
}
