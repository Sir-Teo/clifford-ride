// Occasional paired loungers on the eastern decks. These are illustrative
// furnishings. Use the same world-space crown widths as the planting pass.
const spread=[4.35,3.05,.86];

function spaceForSet(site,plants){
  const {pitch,z,back,outer,pool}=site;
  const [a,c,b,d]=pool.bounds;
  const across=pool.type==='z';
  // Leave the view from the house to the water completely open. For a
  // transverse pool, use the far bank. Elsewhere try the long sides.
  let best=null,score=.12;
  const trees=plants.filter(t=>t.x>back&&t.x<outer&&Math.abs(t.z-z)<pitch/2+5);
  for(const dir of across?[0]:[1,-1]){
    for(const offset of [2.08,2.41,2.74]){
      for(let i=0;i<=24;i++){
        const along=i/24;
        const X=across?b+offset:a+2+(b-a-4)*along;
        const Z=across?c+1.61+(d-c-3.22)*along:dir>0?Math.max(z,d)+offset:Math.min(z,c)-offset;
        // Reserve the full plan of the umbrella even when only the smaller
        // pieces are used. Keep clear of the steps and the end walls.
        const radius=1.21;
        let gap=Math.min(X-back-4.1,outer-X-.38,pitch/2-Math.abs(Z-z)-.38,
          across?Math.abs(Z-z)-1.58:Infinity)-radius;
        if(gap<=score)continue;
        for(const t of trees){
          const dx=Math.max(0,Math.abs(t.x-X)-radius),dz=Math.max(0,Math.abs(t.z-Z)-radius);
          gap=Math.min(gap,Math.hypot(dx,dz)-spread[t.k]*t.s);
          if(gap<=score)break;
        }
        if(gap>score){
          score=gap;
          best={u:z-Z,v:site.x-X,dir};
        }
      }
    }
  }
  return best;
}

export function hupanFurniture({block,quad,rng},site,plants){
  if(site.front!==-1||!site.pool||site.index===7)return;
  const random=rng(site.seed+7307);
  if(random()>(site.pitch>17?.8:.65))return;
  const where=spaceForSet(site,plants);
  if(!where)return;
  const {u,v,dir}=where,shade=random()<.56;
  // Local s runs between chairs and positive t points at the pool.
  const P=(s,h,t)=>[u+(dir?t*dir:s),site.deck+h,v+(dir?-s*dir:t)];
  const piece=(s,h,t,w,H,d,color,material='white')=>
    block(...P(s,h,t),dir?d:w,H,dir?w:d,color,material);
  const pick=a=>a[Math.floor(random()*a.length)];
  const timber=pick(['#654631','#865f41','#574438']),steel='#454c4e';
  const fabric=pick(['#ede2c8','#dedbcf','#faf3de']),accent=pick(['#5f8989','#a76649','#536e82','#75856b']);

  function lounge(s){
    const pivot=-.283,angle=.41+random()*.32,sn=Math.sin(angle),cs=Math.cos(angle);
    // Low hardwood frame and the tilting cushion above its hinge.
    for(const side of [-1,1]){
      piece(s+side*.327,.204,0,.059,.096,1.964,timber);
      for(const t of [-.768,.768])piece(s+side*.31,0,t,.076,.222,.093,timber);
    }
    piece(s,.296,.342,.708,.114,1.25,fabric);
    const back=(x,t,h)=>P(s+x,.299+sn*t+cs*h,pivot-cs*t+sn*h);
    function pad(w,a,b,h,H,color){
      const ends=[a,b].map(t=>[back(-w,t,h),back(w,t,h),back(w,t,H),back(-w,t,H)]);
      quad('white',ends[0],color);
      quad('white',ends[1].slice().reverse(),color);
      // The headrest underside sits inside the back cushion.
      for(let i=h?1:0;i<4;i++){
        const j=(i+1)%4;
        quad('white',[ends[0][i],ends[1][i],ends[1][j],ends[0][j]],color);
      }
    }
    pad(.353,0,.728,0,.114,fabric);
    pad(.287,.506,.68,.112,.173,accent);
    for(const side of [-1,1]){
      const x=side*.302;
      quad('metal',[back(x,.557,0),back(x,.609,0),P(s+x,.267,-.686),P(s+x,.267,-.628)],steel);
    }
    if(random()<.55){
      // Carry both woven stripes over the outside rail in a single skin.
      const out=Math.sign(s),bands=[.476,.505,.523,.738,.756,.792];
      const row=(x,h)=>bands.map(t=>P(s+out*x,h,t));
      let a=row(-.346,.418);
      for(const b of [row(.35,.418),row(.373,.4),row(.385,.2)]){
        for(let i=1;i<b.length;i++){
          const face=[a[i-1],a[i],b[i],b[i-1]];
          quad('white',out<0?face.reverse():face,i%2?accent:fabric);
        }
        a=b;
      }
    }
  }
  lounge(-.693);
  lounge(.693);

  // A low slatted table leaves the passage to each lounger clear.
  for(const side of [-1,1])piece(side*.182,0,0,.055,.394,.379,timber);
  piece(0,.382,0,.486,.041,.493,steel,'metal');
  for(let i=-2;i<=2;i++)piece(i*.099,.422,0,.091,.024,.504,timber);
  if(!shade)return;
  piece(0,0,0,.302,.056,.302,steel,'metal');
  piece(0,.054,0,.047,2.507,.047,timber);
  piece(0,2.552,0,.089,.078,.089,timber);

  // Two pitches meet at each radial seam. A contrasting band wraps the
  // hem, with a short valance and metal ribs visible from the house.
  const sections=10,phase=random()*.63;
  const spoke=(i,r,h)=>{
    const a=phase+2*Math.PI*i/sections;
    return P(Math.cos(a)*r,h,Math.sin(a)*r);
  };
  for(let i=0;i<sections;i++){
    const band=(r,h,R,H,c)=>quad('white',[spoke(i,r,h),spoke(i+1,r,h),
      spoke(i+1,R,H),spoke(i,R,H)],c);
    band(.019,2.556,.541,2.315,fabric);
    band(.541,2.315,1.049,2.163,fabric);
    band(1.049,2.163,1.176,2.125,accent);
    band(1.176,2.125,1.176,2.036,fabric);
    quad('metal',[spoke(i,.017,2.31),spoke(i,1.153,2.115),
      spoke(i,1.153,2.094),spoke(i,.017,2.276)],timber);
  }
}
