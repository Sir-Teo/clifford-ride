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

function garden({beam,ground,walls,V,items,solid,rng,buf,lin,details,Buf}){
  const rand=rng(9383),top=ground(cx,cz)+.75;
  // One mitred rim around the pale surface. The narrow dark return is
  // visible against the far edge in the May 2017 view from 环湖西路.
  const mesh=buf('plain',cx,cz),up=[0,1,0],fill=lin('#b9a18f');
  const surface=top-.021,centre=mesh.v(cx,surface,cz,...up,0,0,...fill);
  const ring=Array.from({length:48},(_,i)=>{
    const a=i*Math.PI/24,u=Math.cos(a),v=Math.sin(a);
    const x=cx+radius*u,z=cz+radius*v;
    const p=(r,y)=>[x+u*r,y,z+v*r];
    const foot=ground(x,z)-.09,end=p(-.17,surface);
    mesh.v(...end,...up,u*3,v*3,...fill);
    return {x,z,row:[p(.14,foot),p(.14,top-.04),p(.17,top+.04),
      p(-.1,top+.04),p(-.1,top+.092),p(-.17,top+.092),end]};
  });
  const shades=['#333336','#71635c','#c4ac98','#62554f','#766860','#524947'].map(lin);
  for(let i=0;i<48;i++){
    const j=(i+1)%48,{x,z,row:a}=ring[i],{x:X,z:Z,row:b}=ring[j];
    walls.push([x,z,X,Z]);
    mesh.tri(centre,centre+j+1,centre+i+1);
    const dx=X-x,dz=Z-z,len=Math.hypot(dx,dz),out=[dz/len,0,-dx/len];
    for(let m=0;m<6;m++){
      const points=[a[m],a[m+1],b[m+1],b[m]];
      const n=m===2||m===4?up:m===5?[-out[0],0,-out[2]]:
        m===1?[out[0]*.937,-.351,out[2]*.937]:out;
      mesh.quad(...points,n,points.map(([u,y,v])=>[(u+v)/3,(u-v+y)/3]),shades[m]);
    }
  }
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
    // The May view shows a narrow neck and a globe about one eighth
    // of the post height. Share the rings instead of stacking caps.
    const y=ground(x,z),iron=lin('#303438'),glass=lin('#f7e5b4');
    function profile(mat,rings,col){
      const b=details?details.batch(mat,x,z,Buf,false):buf(mat,x,z),n=8;
      let prev;
      for(const [h,r,ny] of rings){
        const start=b.nv,k=Math.sqrt(1-ny*ny);
        for(let i=0;i<(r?n:1);i++){
          const a=i*Math.PI*2/n,u=Math.cos(a),v=Math.sin(a);
          b.v(x+r*u,y+h,z+r*v,u*k,ny,v*k,0,0,...col);
        }
        if(prev!=null)for(let i=0;i<n;i++){
          const j=(i+1)%n;
          b.tri(prev+i,r?start+i:start,prev+j);
          if(r)b.tri(prev+j,start+i,start+j);
        }
        prev=start;
      }
    }
    profile('metal',[[-.065,.098,0],[.47,.092,.13],[.56,.042,.2],
      [2.25,.042,0],[2.36,.102,-.45]],iron);
    profile('white',[[2.36,.102,-.8],[2.425,.155,-.42],[2.496,.17,0],
      [2.581,.147,.5],[2.643,.085,.866],[2.666,0,1]],glass);
    solid(x,z,.24,.24);
  }
}

function volleyball({ground,cyl,beam,V,solid,walls,rng,buf,lin,details,Buf},slab){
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
  const sag=v=>top-.103*(1-v*v/25);
  const pt=(v,h)=>V(x,sag(v)-h,z+v);
  for(let i=0;i<12;i++){
    const l=i/1.2-5,r=(i+1)/1.2-5;
    for(const h of [0,1])beam('white',pt(l,h),pt(r,h),.026,.066,pale);
  }
  // The existing double-sided trim can carry the weave in one batch.
  // Separate the two directions slightly to avoid coplanar crossings.
  const net=details?details.batch('white',x,z,Buf,false):buf('white',x,z);
  const dark=lin(cord),light=lin(pale);
  function join(){
    const i=net.nv-4;
    net.tri(i,i+1,i+2,i+2,i+1,i+3);
  }
  for(let j=1;j<10;j++){
    for(let i=-6;i<=6;i++){
      const v=i*.8,y=sag(v)-j*.1;
      for(const h of [-.0045,.0045])net.v(x,y+h,z+v,1,0,0,0,0,...dark);
      if(i>-6)join();
    }
  }
  // Bind the mesh at both ends. The pale straps line up with the
  // painted sidelines, four metres either side of the centre.
  for(let i=-48;i<=48;i++){
    const v=i/10,tape=Math.abs(i)===40,w=tape?.025:Math.abs(i)===48?.012:.0045;
    const y=sag(v);
    for(const side of tape?[-1,1]:[1]){
      for(const d of [-w,w])for(const h of [-1,0])
        net.v(x+side*.003,y+h,z+v+d,1,0,0,0,0,...(tape?light:dark));
      join();
    }
  }
}

export function southShore(site,slab){
  garden(site);
  volleyball(site,slab);
}
