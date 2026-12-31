// The south end of the play frame in 千色园. The cameras see the
// entrance, one return behind the arch, and the open yellow mouth.
// The hidden side of the tube follows a constant radius around its post.
const blue='#398994',green='#215e54',sand='#d5be96',gold='#efb831',grey='#645d52';
const turn=Math.PI*2,deck=26.794;

// +z points out of the entry. Smooth the last tangent before the lip.
// Frames here have a horizontal transverse axis and an inclined up axis.
export function chute(t){
  let x=125.18,z=46.23+t*1.39,y=3.01-.226*t,a=0;
  if(t>1&&t<=7){
    a=(t-1)*turn/6;
    x=124.19+.99*Math.cos(a);z=47.62+.99*Math.sin(a);y=2.784-.302*(t-1);
  }else if(t>7){
    const p=(t-7)/2;
    z=47.62+2.96*p;
    y=.972-.36*p-.42*p*p*(3-2*p);
  }
  return [x,deck+y,z,a];
}

function tube({buf,lin,cyl,solid,beam,V}){
  const shell=buf('white',124,48),sides=18;
  // One circular section curls down and opens into a shallower
  // trough. Build both faces at the lip and roll the end over.
  function ring(t,r,colour,end=false){
    const [x,y,z,a]=chute(t),[X,Y,Z]=chute(t+.001),[x0,y0,z0]=chute(t-.001);
    const pitch=Math.atan2(Y-y0,Math.hypot(X-x0,Z-z0)),c=Math.cos(a),s=Math.sin(a);
    const l=Math.cos(pitch),m=Math.sin(pitch),base=shell.nv;
    const p=Math.max(0,t-8);
    const opening=Math.PI*(1-.435*Math.min(1,p*1.85)-.106*p);
    const w=r*(1+.07*p),v=r*(1-.66*p*p*(3-2*p)),rise=.132*p*p;
    for(let i=0;i<=sides;i++){
      const angle=(2*i/sides-1)*opening,d=Math.sin(angle),h=-Math.cos(angle);
      // The southern view shows raised cheeks as the yellow trough
      // flattens. Keep its centre line and the runout on the old deck.
      const F=h*v+rise*d*d;
      const A=d*(v-2*rise*h),B=h*w,L=Math.hypot(A,B);
      shell.v(x+c*d*w+s*m*F,y+l*F,z+s*d*w-c*m*F,
        end?0:(A*c+B*s*m)/L,end?m:B*l/L,end?l:(A*s-B*c*m)/L,i/sides,t,...colour);
    }
    return base;
  }
  function join(a,b){
    for(let k=0;k<sides;k++)shell.tri(a+k,b+k,b+k+1,a+k,b+k+1,a+k+1);
  }
  // Share each ring until the sleeve colour changes. The straight
  // entry needs just one span either side of the first colour break.
  let prev,right,inner;
  for(let t=0;t<9;){
    const u=t<.375?.375:t<1?1:t>=7&&t<8?t+.25:t+.125;
    const tint=t>=8?gold:t<.375||t>=7||Math.abs(t-2.5)<.32||Math.abs(t-5.25)<.29?blue:sand;
    const colour=lin(tint),left=tint===prev?right:ring(t,.436,colour);
    right=ring(u,.436,colour);
    join(left,right);
    if(t>=8){
      const a=inner??ring(t,.397,colour),b=ring(u,.397,colour);
      join(b,a);
      for(const k of [0,sides])shell.tri(a+k,b+k,right+k,a+k,right+k,left+k);
      inner=b;
    }
    t=u;prev=tint;
  }
  // The two end faces need their own normals, perpendicular to the
  // flanks. Otherwise adjacent lip triangles alternate light and dark.
  const yellow=lin(gold);
  for(const t of [8,9])join(ring(t,.436,yellow,true),ring(t,.397,yellow,true));
  for(const t of [.16,.375,2.25,2.875,4.03,5,5.63,7,8]){
    const colour=lin(t===8?gold:blue);
    let a=ring(t-.021,.432,colour);
    for(const [u,r] of [[-.018,.477],[.018,.477],[.021,.432]]){
      const b=ring(t+u,r,colour);
      join(a,b);a=b;
    }
  }
  cyl('metal',124.19,deck,47.62,.069,3.32,grey,10);
  cyl('white',124.19,deck+3.31,47.62,.116,.14,gold,10,.063);
  for(const t of [1,2.5,4,5.5,7]){
    const [x,y,z]=chute(t);
    beam('metal',V(x,y-.3,z),V(124.19,y-.56,47.62),.064,.064,grey);
  }
  for(const t of [4.91,6.11,7.45,8.25]){
    const [x,y,z]=chute(t);
    cyl('metal',x,deck,z,.043,y-deck-.39,grey,9);
    cyl('metal',x,deck,z,.106,.076,grey,9);
  }
  solid(124.19,47.62,2.91,2.91);
  solid(125.18,49.827,1.05,1.523);
}

function platform({box,cyl,beam,solid,V,ball}){
  const bar=(a,b,c=blue,r=.039)=>beam('metal',V(a[0],deck+a[1],a[2]),V(b[0],deck+b[1],b[2]),r,r,c);
  // Offset two levels and leave the slide end of the high deck open.
  for(const [x,z,w,d,h] of [[121.62,44.693,1.83,1.724,1.26],[124.89,45.14,1.87,2.18,2.59]]){
    box('metal',x,deck+h-.124,z,w,.124,d,green);
    for(const s of [-1,1])for(const q of [-1,1]){
      const a=x+s*(w/2-.041),b=z+q*(d/2-.041);
      cyl('metal',a,deck,b,.057,h+1.184,green,10);
      cyl('white',a,deck+h+1.18,b,.073,.088,gold,8,.041);
    }
    const a=x-w/2,b=z-d/2;
    for(const side of [-1,1]){
      if(side===1&&x>124)continue;
      for(const H of [.172,.954])box('metal',x,deck+h+H,z+side*(d/2-.04),w,.047,.046,blue);
      for(let i=1;i<13;i++)cyl('metal',a+w*i/13,deck+h+.175,z+side*(d/2-.04),.019,.795,blue,6);
    }
    solid(x,z,w,d);
    // Cream play wall with a pair of raised wheel hubs, seen through the portals.
    box('white',a,deck+.22,b+.82,.126,.702,1.52,sand);
    for(let i=0;i<4;i++)box('white',a-.08,deck+.293+i*.15,b+.85,.061,.075,1.35,'#b9a272');
    for(const dz of [.34,1.3]){
      ball('plain',a-.093,deck+.236,b+dz,.216,'#a79575');
      ball('plain',a-.184,deck+.236,b+dz,.152,sand);
    }
  }
  for(let i=0;i<7;i++)
    box('white',122.638+i*.201,deck+1.303+i*.19,44.866,.24,.134,1.062,sand);
  for(const z of [44.35,45.382]){
    bar([122.48,2.2,z],[123.986,3.541,z]);
    for(let j=0;j<7;j++)cyl('metal',122.64+j*.201,deck+1.4+j*.19,z,.022,.936,blue,6);
  }
  solid(123.247,44.866,1.482,1.075);
  // Short return rail beside the circular mouth.
  for(const x of [123.997,125.782]){
    bar([x,3.57,45.33],[x,3.57,46.18]);
    for(let i=0;i<=5;i++)cyl('metal',x,deck+2.56,45.33+i*.16,.019,1.011,green,6);
  }
  for(const z of [44.19,45.17]){
    let p;
    for(let i=0;i<=12;i++){
      const a=i*Math.PI/24,q=[120.747-1.23*Math.cos(a),1.97*Math.sin(a),z];
      if(i)bar(p,q,blue,.057);
      if(i%2===1)bar([q[0],q[1],44.19],[q[0],q[1],45.17],sand,.064);
      p=q;
    }
  }
  solid(120.11,44.68,1.24,1.055);
}

export function playSlide(W){
  platform(W);tube(W);
}
