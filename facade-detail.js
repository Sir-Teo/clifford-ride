// Drawing units are the compact sheet's 128 px bay. Full uses 256.
// Details are inside the aperture so the arched masks, shutters, transoms
// and exterior guard rails can all be painted on top. No new room IDs.
export function casement(g,x,y,w,h,n,key,scale=1){
  const rect=(X,Y,W,H,c)=>{g.fillStyle=c;g.fillRect(x+X,y+Y,W,H)};
  const wash=(X,Y,W,H,a,b,side=false)=>{
    const gradient=g.createLinearGradient(x+X,y+Y,x+X+(side?W:0),y+Y+(side?0:H));
    gradient.addColorStop(0,a);gradient.addColorStop(1,b);
    rect(X,Y,W,H,gradient);
  };
  const width=w/n;
  // A return behind the lintel and the two rubber channels around each
  // sash. Darker upper panes are visible from the lane even in the shade.
  wash(0,0,w,h*.19,'#0d161d99','#1b252a00');
  for(let i=0;i<n;i++){
    const u=i*width,seed=(i*7+key*3)%11;
    rect(u,0,width,h,seed<4?'#10212c32':seed<7?'#ded8bf16':'#19292c0b');
    rect(u,0,width,h*(scale===2?.28:.24),'#10222a31');
    wash(u,0,width*.28,h,'#0d171b97','#0d171b00',true);
    rect(u+width-1.9*scale,0,1.9*scale,h,'#171f229e');
    rect(u,0,1.1*scale,h,'#182222cc');
    rect(u+1.1*scale,0,.69*scale,h,'#e3ebdf6e');
    const latch=u+width-3.5*scale;
    if(i===key%n&&width>15*scale){
      rect(latch,h*.57,2*scale,6*scale,'#1e211fbc');
      rect(latch,h*.57,1.5*scale,4*scale,'#c1baa6b7');
    }
  }
  // Alternating lower runners on overlapping sliding leaves.
  rect(0,h-2.6*scale,w,2.6*scale,'#121d21af');
  rect(0,h-1.43*scale,w,1.03*scale,'#e5e3d6aa');
  if(n>1){
    const run=key%2?w*.5:0;
    rect(run,h-4*scale,w*.5,1.1*scale,'#c3c8c28e');
  }
}

// Drip grooves and staining at projecting ledges. The limit is the next
// storey in the sheet. The window may extend all the way to that joint.
export function sill(g,x,y,w,limit,key,scale=1){
  const h=Math.min(2*scale,limit-y);
  if(h<=0)return;
  g.fillStyle='#fffef4be';g.fillRect(x,y,w,h*.51);
  g.fillStyle='#39332793';g.fillRect(x,y+h*.51,w,h*.49);
  const fall=Math.min(limit-y-h,16*scale);
  if(fall<=0)return;
  const wash=g.createLinearGradient(0,y+h,0,y+h+fall);
  wash.addColorStop(0,'#473c2d42');wash.addColorStop(1,'#53463000');
  g.fillStyle=wash;
  for(let j=0;j<5;j++){
    const u=.024+.89*((key*13+j*29)%51)/51;
    g.fillRect(x+w*u,y+h,scale*(.7+((key+j)*7%13)*.14),fall);
  }
}

// A sealed electrical end, narrow vents, a guarded fan and a turned
// lower edge. This also supplies the distant faces of full-profile AC
// units. The close models still supply their brackets and hose runs.
export function condenserFace(g,x,y,w,h){
  g.save();
  g.translate(x,y);g.scale(w/62,h/42);
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const disk=(r,c)=>{
    g.beginPath();g.arc(22,20,r,0,Math.PI*2);g.fillStyle=c;g.fill();
  };
  const paint=g.createLinearGradient(0,0,0,42);
  paint.addColorStop(0,'#fbfcf8');paint.addColorStop(.085,'#e7eade');
  paint.addColorStop(.89,'#d1d7ce');paint.addColorStop(1,'#8c938e');
  box(0,0,62,42,paint);
  box(60,2,2,39,'#777e7b');box(43,1,1.1,40,'#969b93');
  box(45,5,10,3,'#537977');
  for(let j=0;j<6;j++){
    box(46,16+j*3,9,1.1,'#656f6e');
    box(46,17.1+j*3,9,.8,'#f2f5ee');
  }
  disk(17.6,'#a2aaa5');disk(16.5,'#2e3736');
  for(let j=0;j<4;j++){
    const a=j*Math.PI/2;
    g.beginPath();g.moveTo(22,20);g.arc(22,20,15,a,a+.94);
    g.fillStyle='#5d6866';g.fill();
  }
  for(let k=-12;k<=12;k+=4){
    const d=Math.sqrt(245-k*k);
    box(21.45+k,20-d,1.1,d*2,'#c6ccc7');
    box(22-d,19.5+k,d*2,1,'#e8ede4ab');
  }
  disk(4.2,'#a4ada9');
  box(4,39,54,1,'#f7f7ef');
  g.restore();
}

// Full-profile glass sits behind real aluminium bars. The material's
// room shader uses four cells in each direction, often only the first one.
// Keep its unit UV scale and cover the whole repeat, including folded bays.
export function paneSeal(g){
  for(let y=0;y<256;y+=64)for(let x=0;x<256;x+=64){
    g.fillStyle='#fff';g.fillRect(x,y,64,64);
    const depth=g.createLinearGradient(x,y,x,y+64);
    depth.addColorStop(0,'#040812e6');depth.addColorStop(.032,'#08121889');
    depth.addColorStop(.15,'#1c252b10');depth.addColorStop(.31,'#fff0');
    depth.addColorStop(.88,'#141d2205');depth.addColorStop(.96,'#24292725');
    depth.addColorStop(.977,'#fff2');depth.addColorStop(1,'#131912c5');
    g.fillStyle=depth;g.fillRect(x,y,64,64);
    const sides=g.createLinearGradient(x,y,x+64,y);
    sides.addColorStop(0,'#0f141ecc');sides.addColorStop(.039,'#0f171d54');
    sides.addColorStop(.145,'#161f2100');sides.addColorStop(.905,'#151a1f00');
    sides.addColorStop(.969,'#171d2034');sides.addColorStop(1,'#0c1118b7');
    g.fillStyle=sides;g.fillRect(x,y,64,64);
  }
}

// The edge of a lighted room is also hidden behind the frame. Reuse the
// existing diffuse lookup rather than sampling another mask for that edge.
export function sealedGlass(material){
  const rooms=material.onBeforeCompile;
  const prev=Object.hasOwn(material,'customProgramCacheKey')?material.customProgramCacheKey
    :Object.hasOwn(material,'onBeforeCompile')?()=>rooms.toString():null;
  material.onBeforeCompile=s=>{
    rooms(s);
    s.fragmentShader=s.fragmentShader.replace('#include <aomap_fragment>',`#include <aomap_fragment>
      vec3 filmTint=mix(vec3(.65,.83,.79),vec3(1.02,1.,.93),hue);
      totalEmissiveRadiance*=sampledDiffuseColor.g*mix(filmTint,vec3(1.),.51);
      reflectedLight.indirectSpecular*=sampledDiffuseColor.g*filmTint;
      // Avoid runs of clipped white windows as lamps come on. The
      // daytime room and the building's occupancy remain independent.
      if(emissive.r>0.){
        float transmission=.36+.54*fract(lamp+.73*hue);
        totalEmissiveRadiance*=mix(1.,transmission,min(1.,emissive.r));
      }
    `);
  };
  material.customProgramCacheKey=()=>(prev?prev.call(material)+'+':'')+'sealed-glass';
  return material;
}
