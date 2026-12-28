// Behind the two casts in Photo 4. Distances are in the same south/west
// frame as parkWalk. The far sides of the rocks are inferred.
const uv=[[0,0],[1,0],[1,1],[0,1]];
const tau=2*Math.PI;

export function parkBackdrop({floor,buf,lin,rng,walls}){
  const random=rng(319);
  const [x,,z]=floor(7,0,0);
  const metal=buf('walkIron',x,z),stone=buf('walkPlaster',x,z);
  // A pair of red circular frames on green feet. At the resolution of the
  // source only the light and dark areas of the motif can be distinguished.
  function marker(d,u,angle){
    const [x,y,z]=floor(d,u,0),c=Math.cos(angle),s=Math.sin(angle);
    const pt=(a,h,l=0)=>[x-c*a+s*l,y+h,z-s*a-c*l];
    const n=[s,0,-c];
    const tint=lin('#b34a3b');
    for(const a of [-.13,.13]){
      for(let i=0;i<8;i++){
        const p=(j,h)=>pt(a+.024*Math.cos(tau*j/8),h,.024*Math.sin(tau*j/8));
        const t=tau*(i+.5)/8;
        metal.quad(p(i,0),p(i+1,0),p(i+1,1.12),p(i,1.12),
          [-Math.cos(t+angle),0,-Math.sin(t+angle)],uv,lin('#30645b'));
      }
    }
    const disc=(j,r,b)=>pt(r*Math.cos(tau*j/32),1.18+r*Math.sin(tau*j/32),b);
    for(let j=0;j<32;j++){
      for(const side of [-1,1]){
        const b=side*.05;
        const normal=n.map(a=>a*side);
        metal.quad(disc(j,.32,b),disc(j+1,.32,b),disc(j+1,.28,b),disc(j,.28,b),
          normal,uv,lin('#a6352b'));
        metal.quad(disc(j,.28,b),disc(j+1,.28,b),disc(j+1,0,b),disc(j,0,b),normal,uv,tint);
      }
      const t=(j+.5)*tau/32;
      metal.quad(disc(j,.32,.05),disc(j,.32,-.05),disc(j+1,.32,-.05),disc(j+1,.32,.05),
        [-c*Math.cos(t),Math.sin(t),-s*Math.cos(t)],uv,lin('#773631'));
    }
    // Worn paint within the rim. Do not add legible text to the markers.
    let paint=.052;
    for(const [a,h,w,r,color] of [
      [0,0,.17,.105,'#ddd1af'],[-.076,.057,.079,.079,'#565346'],
      [-.09,.127,.023,.074,'#c2b9a7'],[-.035,.128,.02,.086,'#ded7bb'],
      [.062,-.014,.067,.058,'#984333'],[-.09,-.127,.069,.02,'#b8b39e'],
      [.085,-.127,.061,.022,'#baafa0']]){
      paint+=.002;
      for(let i=0;i<12;i++){
        const p=j=>pt(a+w*Math.cos(j*tau/12),1.18+h+r*Math.sin(j*tau/12),paint);
        const centre=pt(a,1.18+h,paint);
        metal.quad(centre,p(i),p(i+1),centre,n,uv,lin(color));
      }
    }
    const b=pt(-.29,0),e=pt(.29,0);
    walls.push([b[0],b[2],e[0],e[2]]);
  }
  marker(9.36,1.61,-.45);
  marker(9.41,-3.12,1.06);

  // Model the grey crag in broken, tapering courses. Each slab has its
  // own lean, raised seams, dark foot and sun-bleached upper ledge.
  function crag(d,u,depth,width,height){
    const [x,y,z]=floor(d,u,0);
    const rings=[],sides=17;
    const ridge=Array.from({length:sides},()=>.83+.25*random());
    for(const [j,r] of [1,1.04,.89,.91,.78,.75,.66,.23,0].entries()){
      const t=[-.1,.09,.25,.45,.58,.77,.92,.98,1][j];
      rings.push(ridge.map((v,i)=>{
        const a=tau*i/sides+.09*Math.sin(j+i);
        const f=r*v*(.87+.24*random());
        return [x-width*(f*Math.cos(a)+.14*t),y+height*(t+.09*r*(random()-.5)),
          z+depth*(f*Math.sin(a)+.2*t)];
      }));
    }
    for(let i=0;i<sides;i++){
      const k=(i+1)%sides,a=tau*(i+.5)/sides;
      const b=rings[0][i],e=rings[0][k];
      walls.push([b[0],b[2],e[0],e[2]]);
      for(let j=1;j<rings.length;j++){
        const tone=j<2?'#4b4e39':['#756e63','#776d63','#726f6c','#635d55','#847b6c'][i%5];
        const light=.46+.039*j+.44*random(),v=j>6?.88:.02+.46*random();
        const h=Math.sqrt(1-v*v);
        stone.quad(rings[j-1][i],rings[j-1][k],rings[j][k],rings[j][i],
          [-h*Math.cos(a),v,h*Math.sin(a)],uv,lin(tone),undefined,
          [light*.74,light,light*1.1,light*.84]);
      }
    }
  }
  crag(10.82,3.54,1.41,1.34,2.71);
  crag(10.18,1.97,1.18,.91,2.15);
  crag(10.94,4.93,1.09,.93,1.36);
  crag(9.67,2.98,.81,.48,1.69);
  // Diamond mesh on the retaining wall behind the rabbit.
  for(let j=0;j<=5;j++){
    const d=-1.2+j*2.02;
    const p=(a,h)=>floor(d+a,-6.38,h);
    metal.quad(p(-.027,1.39),p(.027,1.39),p(.027,2.37),p(-.027,2.37),
      [-1,0,0],uv,lin('#45584c'));
    if(j===5)break;
    metal.quad(p(0,2.35),p(2.02,2.35),p(2.02,2.38),p(0,2.38),[-1,0,0],uv,lin('#677365'));
    for(let k=-6;k<=13;k++)for(const dir of [-1,1]){
      const lower=Math.max(0,-k),upper=Math.min(6,13-k);
      if(lower>=upper)continue;
      const q=(a,h)=>p((k+a)*2.02/13,1.44+.15*(dir>0?a:6-a)+h);
      metal.quad(q(lower,0),q(upper,0),q(upper,.013),q(lower,.013),[-1,0,0],uv,lin('#67786c'));
    }
  }
}
