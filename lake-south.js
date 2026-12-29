// South-shore clearings. See docs/lake-recreation.md for the distinction
// between the visible sand, circular edge and inferred recreation fittings.
const cx=261.28,cz=837.42,radius=8.74;
export function sandCourt(x,z){
  return x>333.95&&x<371.1&&z>825.9&&z<845.1&&southClearing(x,z);
}
const pale='#e3d9c1',cord='#444644';

export function southClearing(x,z,pad=0){
  if(z<825-pad||z>847+pad)return false;
  if(x<280)return (x-cx)**2+(z-cz)**2<(radius+pad)**2;
  return (x>340-pad&&x<371.1+pad&&z>826-pad&&z<845.1+pad)||
    (x>333.95-pad&&x<=340&&z>830-pad&&z<841+pad);
}

function garden({beam,ground,walls,V,items,cyl,solid,rng}){
  const rand=rng(9383),top=ground(cx,cz)+.75;
  // A dark, level fascia. The ground falls on the west side, exposing
  // more of the vertical face there. Preserve the original footprint.
  const circle=(i,y)=>{
    const a=i*Math.PI/24;
    return V(cx+radius*Math.cos(a),y,cz+radius*Math.sin(a));
  };
  for(let i=0;i<48;i++){
    const A=circle(i,top),B=circle(i+1,top);
    const h=top-Math.min(ground(A.x,A.z),ground(B.x,B.z))+.09;
    beam('plain',circle(i,top-h/2),circle(i+1,top-h/2),.29,h,i%3?'#3c3939':'#45403f');
    beam('plain',A,B,.34,.079,'#84746c');
    walls.push([A.x,A.z,B.x,B.z]);
  }
  cyl('plain',cx,top-.24,cz,radius,.219,'#b9a18f',48);
  // The diagonal lines are visible from above. Their profile is an estimate.
  for(let j=-3;j<=3;j++){
    const u=j*1.86,len=Math.sqrt((radius-.26)**2-u*u);
    const row=t=>V(cx+(u+t)*Math.SQRT1_2,top+.034,cz+(u-t)*Math.SQRT1_2);
    beam('plain',row(-len),row(len),.17,.11,'#d3c3af');
  }
  const shrub=(x,z)=>items?.push({x,z,k:2,azimuth:rand()*6.28,s:.85+.18*rand(),stretch:.86,c:[.76,.91,.5]});
  for(let i=0;i<84;i++){
    const a=i*Math.PI/42,r=radius+.78;
    shrub(cx+r*Math.cos(a),cz+r*Math.sin(a));
  }
  // Clipped planting spreads out on the side facing the street.
  for(let i=0;i<29;i++){
    const a=2.54+i*.07,r=radius+1.52;
    shrub(cx+r*Math.cos(a),cz+r*Math.sin(a));
  }
  for(const [x,z] of [[246.6,821.45],[256.3,818.73],[271,817.42]]){
    const y=ground(x,z),dark='#373c3b';
    cyl('metal',x,y,z,.138,.19,dark,8,.102);
    cyl('metal',x,y+.19,z,.064,1.08,dark,8);
    cyl('metal',x,y+1.27,z,.077,.11,dark,8,.149);
    cyl('white',x,y+1.38,z,.108,.13,'#f7edd5',8,.173);
    cyl('white',x,y+1.51,z,.173,.16,'#f7edd5',8,.055);
    solid(x,z,.24,.24);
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
  garden(site);
  volleyball(site,slab);
}
