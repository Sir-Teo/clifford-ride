// Details of the detached rows outside 十八街. Local +u points west on
// both sides of a street. All the changes here sit inside the mapped lot.
const uv=[[0,0],[1,0],[1,1],[0,1]];

// A line of iron diamonds between full-height stanchions. The upper deck
// returns all the way to the setback. The lower one has two short returns.
export function openRailing({block,P,N,buf,lin,x,z,left,right,y,f,edge,upper,piers,returnAt=f}){
  const dark=lin('#242b2a'),cap=lin('#f4efe5'),metal=buf('metal',x,z);
  function run(u,v,du,dv,L){
    const point=(s,h,d=0)=>P(u+s*du-d*dv,y+h,v+s*dv+d*du);
    const strip=(s,h,w,H,D,c,m)=>block(u+s*du,y+h,v+s*dv,du?w:D,H,du?D:w,c,m);
    const n=Math.round(L/1.24),step=L/n;
    strip(L/2,.014,L,.123,.143,cap,'white');
    strip(L/2,.138,L,.052,.166,cap,'white');
    strip(L/2,.228,L,.037,.039,dark,'metal');
    strip(L/2,1.066,L,.054,.054,dark,'metal');
    const normal=N(-dv,0,du);
    // Narrow folded strips retain their silhouette from the side.
    function rod(s,h,t,k,width=.012){
      const l=Math.hypot(t-s,k-h),a=(k-h)/l,b=(s-t)/l;
      const A=point(s-a*width,h-b*width,.009),B=point(s+a*width,h+b*width,.009);
      const C=point(t+a*width,k+b*width,.009),D=point(t-a*width,k-b*width,.009);
      metal.quad(A,B,C,D,normal,uv,dark);
      metal.quad(B,point(s+a*width,h+b*width,-.01),point(t+a*width,k+b*width,-.01),
        C,N(du*a,b,dv*a),uv,dark);
    }
    for(let i=0;i<n;i++){
      const s=i*step,t=s+step,m=(s+t)/2;
      strip(s,.182,.041,.898,.041,dark,'metal');
      rod(s+.089,.25,s+.089,1.068);
      rod(t-.089,.25,t-.089,1.068);
      for(const c of [s+.089,t-.089]){
        rod(c,.657,m,1.063);rod(c,.657,m,.25);
      }
      rod(m,.58,m,.735,.032);
    }
    if(du)strip(L,.182,.041,.898,.041,dark,'metal');
    if(piers&&upper){
      // Leave the short diamond panels between square, capped piers.
      // The side run ends at the same corner as the first front pier.
      for(let i=du?0:2;i<n;i+=2){
        const center=i*step;
        strip(center,.182,.183,.956,.183,cap,'white');
        strip(center,1.122,.223,.078,.225,lin('#dad9cc'),'white');
        strip(center,1.201,.254,.047,.253,cap,'white');
      }
    }
  }
  const l=left+.076,r=right-.076,a=edge-.076;
  run(l,a,1,0,r-l);
  run(l,returnAt,0,1,a-returnAt);
  if(!upper)run(r,f,0,1,a-f);
}

// Thin frames on a shallow fall. The tiled version has overlapping courses,
// the glazed version has separate panels and rafters under a narrow drip.
export function terraceShade({rowPlan,y,fh,left,right,block,buf,x,z,P,N,lin}){
  const type=rowPlan.cover;
  if(type==='open')return;
  const l=left+.061,r=right-.048,w=r-l,near=.415;
  const far=({clay:2.86,white:4.58,glass:4.05})[type]+.188*(rowPlan.variant%4);
  const pitch=type==='clay'?.183:.061;
  const H=d=>y+fh-.315-pitch*(d-near);
  const normal=N(0,1,pitch).map(c=>c/Math.hypot(1,pitch));
  const frame=lin(type==='white'?'#e1e0d4':'#394645');
  const coating=type==='glass'?lin('#cfdfdb'):type==='white'?lin('#f6f2e2'):lin('#b7624a');
  const sheet=buf(type==='glass'?'solarium':'white',x,z);
  const n=type==='glass'?5:type==='clay'?11:8,step=w/n;
  const strips=type==='clay'?7:1;
  for(let i=0;i<n;i++){
    const a=l+i*step,b=a+step;
    for(let j=0;j<strips;j++){
      const d=near+j*(far-near)/strips,e=d+(far-near)/strips;
      const drop=type==='clay'?.036:0;
      const c=type==='clay'?coating.map(v=>v*(.86+((i+2*j)%5)*.067)):coating;
      sheet.quad(P(a,H(d)-drop,d),P(b,H(d)-drop,d),P(b,H(e),e),P(a,H(e),e),normal,uv,c);
    }
  }
  if(type==='clay'){
    // The front lip masks the leading edge of the next course.
    for(let j=1;j<strips;j++){
      const d=near+j*(far-near)/strips;
      sheet.quad(P(l,H(d)-.036,d),P(r,H(d)-.036,d),P(r,H(d),d),P(l,H(d),d),N(0,0,1),uv,coating);
    }
  }
  const D=far-near;
  for(let i=0;i<=n;i++){
    const u=l+i*step;
    block(u,H(near+D/2)-.059,near+D/2,.053,.102,D*Math.hypot(1,pitch),
      frame,'metal',Math.atan(pitch));
  }
  for(const u of [l+.117,r-.117]){
    const d=far-.163;
    block(u,y+.022,d,.081,H(d)-y-.091,.081,frame,'metal');
    block(u,y+.018,d,.132,.129,.132,frame,'metal');
  }
  block((l+r)/2,H(far)-.124,far-.041,w+.087,.141,.135,frame,'metal');
  block((l+r)/2,H(far)-.037,far+.027,w+.103,.047,.019,'#b5b3a7','metal');
}

// A low side entrance below the almost blind return of a few end villas.
// Place the door and projecting eave clear of the centre of the driveway.
export function gardenService({a,fh,block,P,N,x,z,lin,buf,foundation}){
  const d=-4.62;
  const trim=lin('#ede9dd'),frame=lin('#354644');
  block(-a-.042,0,d,.077,2.18,1.147,frame,'metal');
  block(-a-.087,.085,d,.021,2.03,.951,'#664e40','white');
  block(-a-.148,1.01,d+.369,.059,.291,.033,'#bc9563','metal');
  block(-a-.248,foundation,d,.491,-foundation+.018,1.363,trim,'white');
  for(const side of [-1,1]){
    block(-a-.156,0,d+.723*side,.32,2.26,.195,trim,'white');
    block(-a-.177,2.142,d+.723*side,.354,.124,.272,trim,'white');
  }
  block(-a-.218,2.182,d,.444,.086,1.92,lin('#c9c4b4'),'white');
  block(-a-.247,2.262,d,.494,.144,2.05,trim,'white');
  const color=lin('#b85f46'),roof=buf('white',x,z);
  for(let i=-5;i<=5;i++){
    const v=d+(i-.5)*.184;
    roof.quad(P(-a,2.65,v),P(-a-.544,2.402,v),P(-a-.544,2.402,v+.184),
      P(-a,2.65,v+.184),N(-.414,.91,0),uv,color);
    block(-a-.272,2.51,v,.603,.042,.066,'#a75441','white',0,Math.atan2(.248,.544));
  }
  block(-a-.078,foundation,-3.286,.078,3*fh-foundation,.085,trim,'white');
  for(const y of [fh,2*fh,3*fh-.275]){
    block(-a-.067,y-.115,-3.03,.135,.13,6.695,trim,'white');
    block(-a-.091,y-.016,-3.03,.179,.047,6.695,trim,'white');
  }
}

// A shallow curved soffit springs from the two existing entrance columns.
export function porchArch({entry,f,fh,block,P,N,buf,x,z,lin}){
  const left=-1.13+.128,right=entry-.138-.128,m=(left+right)/2;
  const near=f+1.77,back=near-.235,height=fh-.201;
  const wall=buf('white',x,z),trim=lin('#faf8ee'),shadow=lin('#c7bca7');
  const at=i=>{
    const t=i/12;
    return [left+(right-left)*t,2.275+1.57*t*(1-t)];
  };
  for(let i=0;i<12;i++){
    const [a,y]=at(i),[b,h]=at(i+1),L=Math.hypot(b-a,h-y);
    for(const v of [near,back])wall.quad(P(a,y,v),P(b,h,v),P(b,height,v),P(a,height,v),
      N(0,0,v===near?1:-1),uv,trim);
    wall.quad(P(a,y,back),P(b,h,back),P(b,h,near),P(a,y,near),
      N((h-y)/L,(a-b)/L,0),uv,shadow);
  }
  block(m,2.627,near+.018,.163,.21,.059,trim,'white');
  for(const u of [-1.13,entry-.138])
    block(u,2.22,near-.134,.31,.071,.314,trim,'white');
}
