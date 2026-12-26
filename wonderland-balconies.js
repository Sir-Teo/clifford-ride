// Recessed single and paired balconies on the school side of 祈福缤纷汇.
// Dimensions are in the local coordinates of the footprint edge. The rear
// glass and the full-height separating piers belong to wonderland-skyline.
export const separatorWidth=.76;

export function balconyFloors({plane,cap,cheek,uv,q,m,guard,rail,fabric,lin,rng},
    {l,h,projection,count,base,fh,floors,seed}){
  const fascia=lin('#d0d3d5'),soffit=lin('#848a92'),deck=lin('#e5e4dc');
  const iron=lin('#555960'),silver=lin('#b4b6b6'),smoke=[.58,.44,.47];
  const linen=['#c9c3b6','#dedfdf','#62647b','#b89a95','#78919a','#908879'].map(lin);
  const shades=['#777c81','#aca699','#7f8986','#575868','#b0afb2'].map(lin);
  const w=(h-l)/count;
  const pick=(a,r)=>a[Math.floor(a.length*r())];
  for(let j=1;j<floors;j++){
    const y=base+fh*j;
    // The charcoal band crosses a recessed pier, leaving each of
    // the two overhanging slab edges visible from below.
    if(count===2)plane(m,l+w-separatorWidth/2,l+w+separatorWidth/2,
      y+.33,y+1.06,.91,iron);
    for(let side=0;side<count;side++){
      const x=l+side*w;
      const left=x+(side?separatorWidth/2:0);
      const right=x+w-(side<count-1?separatorWidth/2:0);
      // The railing has a low, smoked skirt. Keeping the pickets open
      // above it leaves the dark gap between the slab and the reveal.
      plane(q,left,right,y-.15,y+.13,projection,fascia);
      cap(left,right,y-.15,.04,projection,soffit,true);
      cap(left,right,y+.13,.04,projection,deck);
      plane(guard,left,right,y+.13,y+.53,projection-.10,smoke,uv(2,1));
      plane(rail,left,right,y+.53,y+1.16,projection-.10,iron,uv(2,1));
      plane(m,left,right,y+1.16,y+1.265,projection-.10,iron);
      if(count===2){
        const end=side?left:right;
        cheek(end,y-.15,y+.13,.72,projection,side===1,fascia);
        cheek(end,y+.13,y+1.265,.72,projection-.10,side===1,iron,m);
      }
      // Each flat has its own stream. Changing a detail behind one
      // railing cannot move blinds or lights elsewhere on the street.
      const r=rng(seed+2*j+side);
      if(r()<.57){
        const n=r()<.41?2:1;
        const offset=r()<.5?0:4-n;
        plane(q,Math.max(left,x+w*offset/4+.08),Math.min(right,x+w*(offset+n)/4-.08),
          y+.58+r()*.94,y+2.78,.41,pick(shades,r));
      }
      if(r()<.34){
        const n=1+Math.floor(r()*3),span=.63*n;
        const start=left+.14+(right-left-.28-span)*r(),rod=y+2.18+r()*.27;
        // The cloth atlas has four columns and only one row. The top of each
        // silhouette is eight texels below the edge of its 128px cell.
        plane(m,left,right,rod,rod+.068,.65,silver);
        for(let item=0;item<n;item++){
          const col=Math.floor(r()*4),u=start+.63*item;
          const height=[.79,1.04,.92,.96][col]*(.84+r()*.20);
          plane(fabric,u,u+.61,rod-height,rod,.65,pick(linen,r),
            uv(.246,.932,.25*col+.002,.005));
        }
      }
    }
  }
}
