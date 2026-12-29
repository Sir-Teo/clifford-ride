// The blue card liner from the March 2025 exhibition, with paper decks,
// painted waves and a row of little trees on the foredeck.
export function cruiseProject({buf,lin,box,cyl,panel}){
  const X=-12.2,Y=.832,Z=-5.76,white='#faf8f3',blue='#164ec9',gold='#ffca3e',red='#ea252c';
  const sides=[-1,1],b=buf('plain'),uv=[[0,0],[1,0],[1,1],[0,1]];
  const p=(x,y,z)=>[X+x,Y+y,Z+z];
  const block=(x,y,z,w,h,d,c=white)=>box('plain',...p(x,y,z),w,h,d,c);
  const disc=(x,y,z,r,h,c,t=r,n=6)=>cyl('plain',...p(x,y,z),r,h,c,n,t,0);
  const quad=(a,e,f,g,n,c,shade)=>b.quad(a,e,f,g,n,uv,lin(c),undefined,shade);
  const up=[0,1,0];
  // Fold the two long sheets into a narrow bow. The top and white
  // exposed edge follow the same outline as the blue sides.
  const shape=[[-1.67,.262],[-1.48,.323],[.91,.323],[1.23,.276],[1.486,.19],[1.64,.07],[1.67,.011]];
  for(let i=1;i<shape.length;i++){
    const [x,w]=shape[i-1],[u,d]=shape[i],l=Math.hypot(w-d,u-x);
    quad(p(x,.39,w),p(x,.39,-w),p(u,.39,-d),p(u,.39,d),up,white);
    for(const s of sides){
      const face=(y,h,c)=>quad(p(x,y,s*w),p(u,y,s*d),p(u,h,s*d),p(x,h,s*w),
        [(w-d)/l,0,s*(u-x)/l],c,[.64,.64,1,1]);
      face(0,.372,blue);face(.372,.39,white);
    }
  }
  for(const [x,w] of [shape[0],shape.at(-1)])panel('plain',...p(x,0,0),w*2,.39,Math.sign(x)*Math.PI/2,blue);
  // Each tapered ribbon is a brush stroke on the exposed side panel.
  function stroke(c,z,points,side=.323){
    const edge=([x,y,r],s)=>p(x,y+s*r,-side-z+Math.max(0,x-.91)*(.047/.32));
    for(let i=1;i<points.length;i++){
      const a=points[i-1],d=points[i];
      quad(edge(a,-1),edge(d,-1),edge(d,1),edge(a,1),[0,0,-1],c);
    }
  }
  stroke(gold,.002,[[-1.44,.266,.013],[-1.32,.16,.038],[-1.09,.193,.028],[-.84,.117,.032],
    [-.62,.135,.038],[-.32,.221,.036],[-.06,.18,.043],[.25,.086,.048],[.53,.18,.027],[.69,.158,.004]]);
  stroke('#31bada',.004,[[-1.32,.28,.005],[-1.23,.201,.022],[-1.14,.23,.022],[-.93,.18,.028],
    [-.7,.257,.013],[-.78,.304,.004]]);
  stroke('#15a5c5',.006,[[-.93,.102,.004],[-.66,.173,.027],[-.51,.264,.021],[-.21,.245,.041],
    [.05,.216,.051],[.25,.129,.019],[.34,.137,.003]]);
  for(let i=0;i<3;i++){
    const x=-.17+i*.09;
    stroke('#5acfe0',.008,[[x-.08,.229,.017],[x,.326-i*.024,.005]]);
  }
  stroke('#68cdf1',.003,[[.61,.08,.005],[.742,.106,.024],[.82,.206,.038],[.91,.259,.037],
    [1.028,.25,.025],[1.066,.207,.025],[1.011,.164,.026],[.96,.194,.006]]);
  stroke('#41abd7',.006,[[.78,.125,.004],[.9,.174,.021],[.941,.286,.03],[.999,.32,.007]]);
  // Successively smaller cardboard boxes, hand-cut dark window slots.
  function cabins(x,y,w,h,d,count){
    block(x,y,0,w,h,d,'#e6dfec');
    block(x,y+h,0,w+.061,.017,d+.055);
    for(const s of sides){
      for(let j=0;j<count;j++){
        const u=x+w*((j+.5)/count-.5),v=y+h*.31,t=w*.29/count;
        const a=(k,l)=>p(u+t*k,v+l*h*.422+(j%3-1)*k*.002,s*(d*.5+.003));
        quad(a(-1,0),a(1,0),a(1,1),a(-1,1),[0,0,s],'#777696',[.076,.12,j%3?.26:.56,.08]);
      }
      for(let j=-1;j<=1;j++)panel('plain',...p(x+s*(w*.5+.003),y+.31*h,j*d*.292),
        d*.181,h*.422,s*Math.PI/2,'#45404f');
    }
    // Pink and green marker flourishes wrap between the cutouts.
    if(count>5)for(const s of sides){
      const a=x+w*(Math.round(count*(.5+.275*s))/count-.5);
      stroke(s>0?'#dd849c':'#63b897',.002,[[a-.071,y+.026,.005],[a-.013,y+.035,.012],
        [a+.013,y+.099,.016],[a-.023,y+.121,.009],[a-.064,y+.104,.004]],d/2);
    }
  }
  block(-.24,.39,0,2.647,.092,.614);
  block(-.24,.482,0,2.682,.021,.637,'#ded7cf');
  cabins(-.257,.503,2.163,.148,.504,13);
  cabins(-.218,.668,2.081,.146,.496,12);
  cabins(-.341,.831,1.787,.134,.437,11);
  cabins(-.197,.982,.878,.098,.36,5);
  // Small planters line the open bow and the rail stands above them.
  for(const s of sides){
    for(const [x,d] of [[1.168,.174],[1.309,.14],[1.453,.082]]){
      disc(x,.39,s*d,.034,.064,'#c6863d',.044,5);
      disc(x,.454,s*d,.045,.068,'#0da85d',.032,5);
      disc(x,.522,s*d,.032,.044,'#2acc74',0,5);
    }
  }
  for(const [x,y,d] of [[.829,.503,.289],[.581,.831,.238]]){
    block(x+.237,y+.065,0,.011,.012,2*d);
    for(const s of sides){
      block(x+.118,y+.065,s*d,.248,.012,.011);
      for(const u of [.008,.237])block(x+u,y,s*d,.013,.091,.013);
    }
  }
  // Red and white vent, round blue fitting and the small waving flag.
  block(-.26,1.097,0,.43,.091,.201);
  block(-.176,1.097,0,.082,.107,.209,red);
  block(-.26,1.19,0,.467,.016,.24);
  disc(-.36,1.206,0,.049,.046,'#374481',.083,8);
  disc(-.36,1.252,0,.083,.074,'#94aade',.052,8);
  disc(-.36,1.326,0,.052,.021,white,0,8);
  disc(-.569,1.097,0,.008,.49,white);
  block(-.569,1.587,0,.02,.019,.02,gold);
  // Sample the same folds for the five yellow paper stars on each face.
  const flag=(u,v,s)=>{
    const j=Math.floor(u*5),t=u*5-j;
    const fold=k=>(1-t)*Math.sin(k*j)+t*Math.sin(k*(j+1));
    return p(-.569-.354*u,1.583-.228*v-.042*u+.023*fold(1.2),.035*fold(1.4)+s*.002);
  };
  for(const s of sides){
    for(let j=0;j<5;j++){
      const u=.2*j,t=.2+u;
      quad(flag(u,0,s),flag(t,0,s),flag(t,1,s),flag(u,1,s),[0,0,s],red);
    }
    for(const [x,y,r] of [[5,5,3],[10,2,1],[12,4,1],[12,7,1],[10,9,1]]){
      const start=r===3?-Math.PI/2:Math.atan2(5-y,5-x);
      const dot=(u,v)=>b.v(...flag(u/30,v/20,2*s),0,0,s,0,0,...lin('#ffdf59'));
      const k=dot(x,y);
      for(let i=0;i<10;i++){
        const a=start+i*Math.PI/5,t=i%2?r*.39:r;
        dot(x+t*Math.cos(a),y+t*Math.sin(a));
        b.tri(k,k+1+i,k+1+(i+1)%10);
      }
    }
  }
}
