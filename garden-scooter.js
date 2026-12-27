// The front wheel and lower fairing fill the right edge of the last
// frames. Match the two different scooter bodies' existing axle centres.
export function scooterWheel({buf,ground,lin,compact},{x,z,s}){
  const metal=buf('metal',x,z),rubber=buf('white',x,z),base=ground(x,z)+.13;
  const c=Math.cos(s),d=Math.sin(s),axis=compact?.62:.662,radius=compact?.235:.214;
  const point=(u,h,v)=>[x+c*u+d*v,base+h,z-d*u+c*v];
  const normal=(u,h,v)=>[c*u+d*v,h,-d*u+c*v];
  const uv=[[0,0],[1,0],[1,1],[0,1]],ink=lin('#242831'),alloy=lin('#a9a691');
  // Coaxial rings of the drilled front rotor and concentric rim.
  const wheel=(u,r,a)=>point(u,radius+r*Math.cos(a),axis+r*Math.sin(a));
  function band(buffer,u,r,R,n,colour,cut=0){
    for(let j=0;j<n;j++){
      const a=j*2*Math.PI/n,b=(j+1)*2*Math.PI/n;
      const k=cut&&j%cut===0?ink:colour;
      buffer.quad(wheel(u,r,a),wheel(u,R,a),wheel(u,R,b),wheel(u,r,b),normal(1,0,0),uv,k);
    }
  }
  band(metal,.067,.014,.038,24,alloy);
  band(metal,.065,.036,.076,36,ink);
  band(metal,.066,.048,.078,36,alloy,3);
  band(metal,.066,.078,.088,36,alloy);
  band(metal,.066,.088,.096,54,alloy,3);
  band(metal,.065,.096,.107,36,alloy);
  band(metal,.048,.125,.135,32,lin('#74726a'));
  band(rubber,.045,.136,.15,40,lin('#47464a'));
  if(!compact)return;

  // The fallback scooter has a plain mudguard and an untrimmed apron.
  // Wrap the front guard around the tread and carry the fork down to
  // the axle, keeping the hat, the mirrors and the handlebar clear.
  for(const k of [-1,1]){
    for(let j=0;j<16;j++){
      const a=j*.12-.83,b=a+.12;
      const p=t=>wheel(k*.075,.239,t);
      const q=t=>wheel(k*.053,.265,t);
      const t=(a+b)/2;
      metal.quad(p(a),p(b),q(b),q(a),normal(k*.78,.62*Math.cos(t),.62*Math.sin(t)),uv,lin('#507178'));
      metal.quad(q(a),q(b),wheel(0,.278,b),wheel(0,.278,a),
        normal(k*.235,.972*Math.cos(t),.972*Math.sin(t)),uv,lin('#48737b'));
    }
    const side=(u,h,v)=>point(k*u,h,v);
    for(const [a,b,col] of [[.235,.36,alloy],[.36,.54,ink]]){
      const at=h=>.62-.24*(h-.235);
      metal.quad(side(.072,a,at(a)-.022),side(.073,b,at(b)-.022),
        side(.073,b,at(b)+.022),side(.072,a,at(a)+.022),normal(k,0,0),uv,col);
    }
    const apron=[[.163,.28,.245],[.174,.425,.311],[.211,.591,.347],
      [.207,.747,.304],[.153,.839,.295],[.116,.906,.298]];
    for(let j=1;j<apron.length;j++){
      const p=(i,t)=>{
        const [u,h,v]=apron[i];
        return side(u-t*.036,h,v+t*.146);
      };
      metal.quad(p(j-1,0),p(j,0),p(j,1),p(j-1,1),normal(k*.971,0,.235),uv,lin('#44525a'));
      metal.quad(p(j-1,.068),p(j,.068),p(j,.18),p(j-1,.18),
        normal(k*.971,0,.235),uv,j===3?lin('#a53138'):lin('#788384'));
    }
  }
}

// The small two-wheelers facing the balcony are partly screened by
// vegetation. Keep the rear carrier and its clasp inside the parked
// scooter silhouette. Neither the pale plate nor the box carries text.
export function carrier({box,ground},{x,z,s}){
  const c=Math.cos(s),d=Math.sin(s),base=ground(x,z)+.13;
  const block=(u,h,v,w,t,l,col)=>box('metal',x+c*u+d*v,base+h,z-d*u+c*v,w,t,l,col,s);
  for(const sign of [-1,1]){
    block(sign*.12,.57,-.6,.027,.236,.024,'#595b56');
    block(sign*.113,.55,.416,.033,.114,.034,'#5a5e5d');
  }
  block(0,.767,-.604,.344,.035,.334,'#43443f');
  block(0,.802,-.604,.383,.252,.363,'#1e2023');
  block(0,1.012,-.604,.393,.027,.371,'#555651');
  block(0,1.041,-.604,.389,.043,.367,'#26282a');
  block(0,.974,-.792,.062,.072,.015,'#8e9192');
  block(0,.58,.621,.206,.092,.018,'#e4e4dc');
}
