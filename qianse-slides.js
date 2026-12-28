// The northern play terrace in 千色园. The three existing masonry arches
// are our common reference across the street panoramas. Fit the red play
// frame between those arches and the retaining wall of the terrace.
const red='#b82d37',rail='#d53e35',joint='#8f2a32',rose='#c34e85';
const x=115.49,y=25.262,z=-551.87;
const tau=Math.PI*2;

// Stitch indexed rings so the rounded plastic catches a single highlight
// across its seams. A partial ring at the end leaves a real open trough.
function band(buf,a,b,n){
  for(let j=0;j<n;j++)buf.tri(a+j,a+j+1,b+j+1,a+j,b+j+1,b+j);
}

function tube({buf,lin,cyl,box}){
  const b=buf('metal',x,z),N=24;
  const blue=lin('#2f60bd'),navy=lin('#233b8e'),inner=lin('#214896');
  const length=3.918;
  // Centreline easing gives horizontal tangents at the deck and outlet.
  const ring=(s,r,colour,n,inside=false)=>{
    const u=Math.max(0,Math.min(1,s/length)),k=b.nv;
    const dy=-1.76*6*u*(1-u)/length,h=y+2.49-1.76*u*u*(3-2*u);
    const f=1/Math.hypot(1,dy),g=inside?-1:1;
    for(let i=0;i<=n;i++){
      const a=tau*(i/N+.5),nx=Math.cos(a),ny=f*Math.sin(a),nz=-ny*dy;
      b.v(x+nx*r,h+ny*r,z+.904+s+nz*r,g*nx,g*ny,g*nz,0,0,...colour);
    }
    return k;
  };
  const joins=[0,.654,1.47,2.29,3.11,length];
  // Raised plastic joints. The flanges at both ends of the tunnel and
  // at the lip have to return all the way around to the bore.
  const collar=(p,m,full)=>{
    let k=ring(p,full ? .448 : .504,navy,m);
    for(const [d,r]of [[-.031,.523],[0,.554],[.037,.523],[.039,.504]]){
      const l=ring(p+d,r,r>.53?blue:navy,m);
      band(b,k,l,m);k=l;
    }
  };
  for(let j=1;j<joins.length;j++){
    const s=joins[j-1],t=joins[j],n=j===5?N/2:N;
    let a=ring(s,.504,blue,n),bore=ring(s,.448,inner,n,true);
    for(let i=1;i<=4;i++){
      const p=s+(t-s)*i/4,r=ring(p,.504,blue,n),q=ring(p,.448,inner,n,true);
      band(b,a,r,n);band(b,bore,q,n);
      if(j===5){
        // Close the upper faces of both edges along the actual curve.
        const P=k=>Array.from(b.P.subarray(k*3,k*3+3));
        for(const f of [0,n])b.quad(P(a+f),P(r+f),P(q+f),P(bore+f),[0,1,.21],
          [[0,0],[1,0],[1,1],[0,1]],blue);
      }
      a=r;bore=q;
    }
    collar(s,N,j===1||j===5);
    if(j===5)collar(t,n,true);
  }
  for(const side of [-1,1]){
    // Two feet stop inside the plastic instead of puncturing the bore.
    const X=x+side*.202;
    cyl('metal',X,y,z+4.263,.036,.377,red,8);
    cyl('metal',X,y,z+4.263,.062,.055,joint,8);
  }
  box('metal',x,y+.297,z+4.263,.431,.041,.057,joint);
}

// Three rose-coloured roofs with a lifted centre, pointed finial and
// scalloped valance. The rear repeats the visible pitch.
function canopy({buf,lin,cyl},Z,h){
  const b=buf('metal',x,Z),N=32;
  let prev;
  for(const [r,height,wave,slope] of [[.036,.817,0,1.3],[.29,.534,0,.64],
    [.792,.372,.06,.51],[1.148,.205,.105,.81],[1.155,.011,.161,8]]){
    const k=b.nv,f=1/Math.hypot(1,slope);
    for(let j=0;j<=N;j++){
      const a=tau*j/N,u=Math.cos(a),v=Math.sin(a),petal=Math.cos(8*a);
      const colour=lin(j%4===0?'#da6693':j%4===2?'#b34779':rose);
      b.v(x+u*r,h+height+wave*petal,Z+v*r,u*slope*f,f,v*slope*f,0,0,...colour);
    }
    if(prev!==undefined)band(b,prev,k,N);
    prev=k;
  }
  cyl('metal',x,h+.748,Z,.063,.245,'#bb557a',8,.026);
  cyl('metal',x,h+.974,Z,.048,.07,'#d59a60',8,.033);
}

function tower(W,j){
  const {box,cyl}=W,Z=z-2.02*j,H=y+[2.042,1.68,1.44][j],eave=H+1.598;
  canopy(W,Z,eave);
  box('metal',x,H-.117,Z,1.47,.117,2.014,'#bd3b2e');
  for(const s of [-1,1]){
    const a=x+s*.669;
    for(const v of [-1,1]){
      const t=Z+v*.732;
      cyl('metal',a,y,t,.054,eave-y+.371,red,9);
      for(const h of [y,H-.133,H+.68,eave-.012])
        cyl('metal',a,h,t,.071,.084,joint,9);
    }
    for(const h of [.27,.603,.914]){
      const first=Z-(j===2 ? .753 : 1.012),last=Z+(j===0 ? .753 : 1.012);
      box('metal',a,H+h,(first+last)*.5,.055,.053,last-first,rail);
    }
    for(let i=-2;i<=2;i++)
      box('metal',a,H+.039,Z+i*.28,.033,.875,.033,red);
  }
  if(j>0){
    const d=[0,.362,.24][j];
    box('metal',x,H-.02,Z+1.01,1.424,d+.02,.057,joint);
    box('metal',x,H+.003,Z+.84,1.398,d/2,.301,'#ce5639');
  }
  if(j===0){
    for(const s of [-1,1])
      box('metal',x+s*.616,H,Z+.927,.199,1.16,.085,red);
    box('metal',x,H+1.061,Z+.927,1.421,.135,.087,red);
  }
}

function climbingFrame({box,cyl}){
  const a=z-5.041,b=z-8.806;
  for(const s of [-1,1]){
    const u=x+s*.428;
    box('metal',u,y+1.959,(a+b)*.5,.081,.083,a-b,rail);
    for(const t of [a,b]){
      cyl('metal',u,y,t,.047,2.074,red,8);
      cyl('metal',u,y,t,.079,.133,joint,8);
    }
  }
  for(let j=0;j<11;j++)box('metal',x,y+1.955,b+.155+j*.346,.837,.041,.041,rail);
  for(const t of [a,b])for(let j=0;j<(t===a?5:6);j++)
    box('metal',x,y+.247+j*.241,t,.841,.039,.04,j%2?red:joint);
}

function terraces({box,buf,ground,solid}){
  const w=buf('parkTiles',116.99,-552),uv=[[0,0],[0,1],[1,1],[1,0]];
  // The tiled edge faces the cycle path. Carry it around both corners.
  for(const [a,b,c,d,n] of [[116.98,-562.64,116.98,-545.49,[1,0,0]],
    [105.95,-562.66,116.98,-562.66,[0,0,-1]],[116.98,-545.48,105.95,-545.48,[0,0,1]]]){
    const pt=(s,h)=>[a+(c-a)*s,h,b+(d-b)*s],m=Math.ceil(Math.hypot(c-a,d-b)/2.63);
    for(let i=0;i<m;i++){
      const s=i/m,t=(i+1)/m;
      w.quad(pt(s,y-1.786),pt(s,y-.025),pt(t,y-.025),pt(t,y-1.786),n,uv,
        [.91,.851,.785],undefined,[.54,.95,.95,.54]);
    }
  }
  box('white',116.92,y-.061,-554.07,.201,.081,17.03,'#c4b599');
  box('plain',x-.181,y-.024,-553.72,2.94,.024,14.727,'#b77a57');
  for(const u of [113.87,116.75])
    box('white',u,y-.021,-553.72,.061,.023,14.733,'#d7b48b');
  // Separate three-panel yellow boards. No inscription can be read.
  for(const [u,v,r] of [[108.04,-547.72,-.05],[113.51,-546.08,.414]]){
    for(const s of [-1,1])box('metal',u+s*.39*Math.sin(r),y-.067,v+s*.39*Math.cos(r),
      .036,1.68,.041,'#686c68',r);
    for(let j=0;j<3;j++){
      box('metal',u,y+.213+.45*j,v,.064,.453,.78,'#63594a',r);
      box('white',u,y+.237+.45*j,v,.071,.398,.717,j===0?'#d3a137':'#eeb340',r);
    }
  }
  // The two low cream cabinets behind the tiled wall are visible in
  // both south-looking and north-looking pictures.
  for(const [u,v,H]of [[107.53,-543.86,1.905],[107.64,-542.98,2.006]]){
    const g=ground(u,v);
    box('plain',u,g-.032,v,.64,H,.796,'#c5bdac');
    box('metal',u,g+H-.061,v,.696,.064,.842,'#e2d9c0');
    box('metal',u+.32,g+.907,v,.043,.841,.66,'#a49f8c');
    for(let j=0;j<4;j++)
      box('metal',u+.347,g+1.464+j*.055,v,.025,.024,.497,'#867b60');
    solid(u,v,.644,.803);
  }
}

export function northPlayFrame(W){
  // The original terrace already stops wheels along its full perimeter.
  terraces(W);
  for(let j=0;j<3;j++)tower(W,j);
  tube(W);
  climbingFrame(W);
}
