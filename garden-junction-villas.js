// The last two houses facing south at the mouth of 十八街. In the street
// footage the corner house has two open steel shades. Its neighbour has
// enclosed the top terrace, retaining the ironwork outside the glass.
// Coordinates are local to each house, +u west and +v towards the street.

export function junctionTerraces({style,block,lin,P,N,buf,x,z,fh,a,b,k,f,foundation,glassUV,seed}){
  const corner=style===5;
  const stone=lin('#f1eee2'),cap=lin('#fffbf2'),shadow=lin('#b4aea0');
  const iron=lin('#302c2b'),frame=lin(corner?'#545759':'#4e5256');
  const metal=(u,h,v,w,H,d,c=frame)=>block(u,h,v,w,H,d,c,'metal');
  const paint=(u,h,v,w,H,d,c=stone)=>block(u,h,v,w,H,d,c,'white');
  const left=-a+.24,right=a-1.49,step=-.56,front=b+(corner?1.57:1.12);
  const upper=2*fh;
  function pier(u,y,v){
    block(u,y+.024,v,.366,1.129,.366);
    paint(u,y+1.153,v,.396,.046,.396,shadow);
    paint(u,y+1.199,v,.46,.105,.46,cap);
  }

  // Both decks have a shallow painted plinth. The corner rail is made
  // of inset squares with crossed bars. The next house has close pickets.
  function rail(u,y,v,du,dv,panels){
    const L=du||dv,side=!!dv;
    const part=(s,h,w,H,d,c=iron)=>metal(u+(side?0:s),y+h,v+(side?s:0),side?d:w,H,side?w:d,c);
    paint(u+du/2,y+.014,v+dv/2,side?.123:L,.141,side?L:.123);
    for(const h of [.166,.949,1.086])part(L/2,h,L,h>1?.048:.029,.042);
    const n=panels??Math.max(1,Math.round(L/1.04)),span=L/n;
    for(let i=0;i<=n;i++)part(span*i,.179,.046,.908,.046);
    for(let i=0;i<n;i++){
      const mid=(i+.5)*span;
      if(!corner){
        const count=Math.ceil(span/.152);
        for(let j=1;j<count;j++)part(span*(i+j/count),.188,.025,.766,.024);
        continue;
      }
      const half=Math.min(.317,span*.32);
      for(const s of [-1,1]){
        part(mid+s*half,.193,.026,.753,.029);
        part(mid,.556+s*half-.012,half*2,.024,.029);
        const angle=s*Math.PI/4;
        const h=y+.556-.013;
        if(side)block(u,h,v+mid,.022,.026,half*Math.SQRT2*2,iron,'metal',angle);
        else block(u+mid,h,v,half*Math.SQRT2*2,.026,.022,iron,'metal',0,angle);
      }
    }
  }

  // A pair of staggered bays makes up the lower overhang. The projecting
  // sheets share a perimeter channel, cross beams and narrower glazing bars.
  function shade(l,r,back,edge,H,n,rows,bearing){
    const w=r-l,d=edge-back,u=(l+r)/2,v=(back+edge)/2;
    const sheet=buf('white',x,z);
    for(let i=0;i<n;i++){
      const A=l+i*w/n,B=A+w/n;
      const c=lin(i%2?'#d8d3cb':'#e4dfd4');
      sheet.quad(P(A,H,back),P(B,H,back),P(B,H,edge),P(A,H,edge),
        N(0,1,0),[[0,0],[1,0],[1,1],[0,1]],c,undefined,[.57,.61,.97,.94]);
      // The sheet seams catch the light between the darker cross beams.
      // A slender second rebate runs just inside each broad sash.
      if(i){
        metal(A,H-.083,v,.058,.106,d);
        metal(A-.056,H-.061,v,.018,.063,d,lin('#999289'));
      }
      for(let j=0;j<rows;j++){
        const t=back+(j+.5)*(bearing-back)/rows;
        metal(A+.5*w/n,H-.055,t,w/n,.063,.031,lin('#8e877f'));
      }
    }
    // Rest the last transverse beam on the posts. Only the sheet and
    // the lip cantilever beyond it.
    for(let j=0;j<=rows;j++)metal(u,H-.151,back+j*(bearing-back)/rows,w,.144,.127);
    for(const U of [l,r])metal(U,H-.166,v,.087,.201,d+.081);
    metal(u,H-.168,edge+.056,w+.108,.195,.055);
    metal(u,H-.071,edge+.087,w+.113,.033,.023,lin('#b2a99e'));
    metal(u,H-.168,edge+.09,w+.1,.032,.027,iron);
    for(const U of [l,r])metal(U,H-.054,v,.107,.032,d+.132,lin('#aaa69e'));
  }
  const post=(u,y,v,H)=>{
    metal(u,y+1.302,v,.121,H-y-1.36,.121);
    metal(u,y+1.301,v,.157,.098,.157,iron);
    metal(u,H-.195,v,.173,.08,.157,iron);
  };

  // Enlarge the lower balcony over the existing porch columns. The
  // deeper east section of the corner house carries a second row of beams.
  const inset=corner?.352:0;
  const E=front-inset;
  const deck=(l,r,start,end)=>block((l+r)/2,fh-.214,(start+end)/2,r-l,.238,end-start);
  deck(left-.18,k,f,b);
  deck(left-.18,right+.18,b,E+.18);
  if(inset)deck(left-.18,step+.18,E+.18,front+.18);
  const piers=[[left,front],[step,front],[right,E]];
  for(const [u,v] of piers){
    block(u,foundation,v,.289,fh-.21-foundation,.289);
    paint(u,fh-.387,v,.349,.18,.349);
    paint(u,foundation,v,.349,.166-foundation,.349);
    pier(u,fh,v);
  }
  rail(left,fh,front,step-left,0,3);
  rail(step,fh,E,right-step,0,3);
  rail(left,fh,f,0,front-f);
  rail(right,fh,b,0,E-b);
  if(corner)metal(step,fh+.178,front-inset/2,.042,.936,inset);
  const edge=b-.295;

  if(corner){
    // The leading edge is below the landing. This leaves the crossed
    // bars of the next railing visible from the road.
    const H=upper-.578,limit=front+.31;
    shade(left-.33,step+.149,f+.023,limit,H,4,5,front);
    shade(step+.229,right+.32,b+.016,limit-inset,H,5,2,E);
    for(const [u,v] of piers)post(u,fh,v,H);

    // Behind the upper rail the steel roof stops at the corner post.
    // A narrow uncovered return continues to the recessed sliding doors.
    const end=-2.075,top=3*fh-.316;
    shade(end-.167,k,.471,edge+.241,top,3,5,edge-.162);
    for(const u of [left,end])pier(u,upper,edge-.162);
    rail(left,upper,edge-.162,end-left,0,2);
    rail(end,upper,edge-.162,k-end,0,2);
    rail(left,upper,.4,0,edge-.562);
    post(end,upper,edge-.162,top);
    metal(end,upper+.027,.509,.117,top-upper-.057,.117);

    // The broad front opening is framed by a deep three-step cornice.
    const c=(k+a)/2,w=a-k;
    for(const [h,d,H,C] of [[8.728,.161,.124,cap],[8.852,.138,.32,stone],
      [9.172,.232,.064,shadow],[9.236,.263,.19,cap],[9.426,.547,.247,cap]]){
      paint(c,h,b+d/2,w+2*d,H,d,C);
      for(const s of [-1,1])paint(c+s*(w+d)/2,h,b-.63,d,H,1.26,C);
    }
    // Drip mouldings above and below the large centre blind.
    paint(c,upper+.461,b+.038,w-.89,.068,.149,shadow);
    paint(c,upper+.52,b+.043,w-.91,.064,.173,cap);
    paint(c,upper+2.413,b+.026,w-1.04,.078,.117,shadow);
    return;
  }

  // Tall charcoal enclosure. Keep the mullions recessed behind the
  // outer balustrade and use a continuous pane around each side.
  const top=3*fh-.347,z0=edge-.08,u0=left-.036,sill=upper+.383;
  const glass=buf('dquPane',x,z),tint=[.217,.281,.271];
  const pane=(u,v,du,dv,folds,id)=>{
    const L=du||dv,side=!!dv,n=folds.length;
    const at=(s,h)=>P(u+(side?0:s),h,v+(side?s:0));
    const put=(s,h,w,H,d)=>metal(u+(side?0:s),h,v+(side?s:0),side?d:w,H,side?w:d);
    block(u+du/2,upper+.02,v+dv/2,side?.164:L,sill-upper-.02,side?L:.164);
    glass.quad(at(0,sill),at(L,sill),at(L,top),at(0,top),
      side?N(-1,0,0):N(0,0,1),glassUV,tint,id);
    for(const h of [sill,sill+.775,top-.396,top-.101])put(L/2,h,L,.097,.094);
    for(let i=0;i<=n;i++)put(i*L/n,sill,.103,top-sill,.109);
    for(let i=0;i<n;i++){
      for(const t of [.101,.899])put((i+t)*L/n,sill+.853,.032,top-sill-1.196,.081);
      // The tall panes show pale blue vertical folds. Vary how far
      // they draw across each opening, leaving exposed glass on one side.
      const drape=buf('white',x,z);
      const fold=(j,h)=>{
        const p=(i+.112+j*.064)*L/n,d=j%2?.029:.014;
        return P(u+(side?-d:p),h,v+(side?p:d));
      };
      for(let j=0;j<folds[i];j++){
        drape.quad(fold(j,sill+.864),fold(j+1,sill+.864),fold(j+1,top-.433),fold(j,top-.433),
          side?N(-1,0,0):N(0,0,1),[[0,0],[1,0],[1,1],[0,1]],
          lin(['#536b6e','#799091','#53666b','#708583'][j%4]),undefined,[.92,1,.85,.78]);
      }
    }
  };
  pane(u0+.119,z0,k-u0-.119,0,[9,3,10],seed);
  pane(u0,.4,0,z0-.559,[8,0,11],seed+1);
  metal(u0+.04,sill,z0-.074,.241,top-sill,.222);
  paint((k+u0)/2,top,(z0+.4)/2,k-u0+.48,.109,z0-.09,shadow);
  metal((k+u0)/2,top-.024,z0+.156,k-u0+.51,.126,.095);
  metal(u0-.23,top-.026,(z0+.4)/2,.087,.126,z0-.086);
  paint((k+left)/2,upper-.234,edge+.08,k-left+.4,.26,.39);
  paint(left-.164,upper-.231,(edge+.358)/2,.367,.254,edge-.42);
  pier(left-.116,upper,edge+.093);
  rail(left-.116,upper,edge+.093,k-left+.116,0);
  rail(left-.166,upper,.4,0,edge-.307);
  for(const u of [left+.698,k-.7]){
    metal(u,upper-.222,edge+.297,.169,.21,.091);
    paint(u,upper-.196,edge+.351,.108,.158,.024,cap);
  }

  // A ribbed red lantern hangs outside the lower rail. The cord passes
  // over the top bar and the tassel clears the front edge of the slab.
  const c=step+.612,v=front+.396,y=fh+.635;
  const lantern=buf('white',x,z),gold=lin('#d4aa70');
  const rings=[[-.325,.118],[-.236,.266],[-.112,.343],[0,.368],[.157,.319],[.251,.238],[.325,.09]];
  const stripes=[[0,'#913b37'],[.45,'#782c2b'],[.901,'#d4aa70']];
  const loop=(i,[h,r])=>{
    const t=Math.PI*i/5;
    return P(c+Math.cos(t)*r,y+h,v+Math.sin(t)*r);
  };
  for(let i=0;i<10;i++)for(let j=0;j<stripes.length;j++){
    const s=i+stripes[j][0],e=i+(stripes[j+1]?.[0]??1);
    const angle=(s+e)*Math.PI/10;
    for(let h=1;h<rings.length;h++){
      const p=rings[h-1],q=rings[h],slope=Math.atan2(p[1]-q[1],q[0]-p[0]);
      lantern.quad(loop(s,p),loop(e,p),loop(e,q),loop(s,q),
        N(Math.cos(angle)*Math.cos(slope),Math.sin(slope),Math.sin(angle)*Math.cos(slope)),
        [[0,0],[1,0],[1,1],[0,1]],lin(stripes[j][1]));
    }
  }
  metal(c,y+.319,v,.178,.063,.177,gold);
  metal(c,y-.374,v,.206,.058,.205,gold);
  metal(c,y-.658,v,.056,.289,.056,lin('#a5392a'));
  metal(c,y+.372,v,.023,.119,.022,iron);
  metal(c,y+.476,v-.2,.026,.026,.426,iron);
}
