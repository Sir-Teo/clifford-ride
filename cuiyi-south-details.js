// A silver car cover at the Thirteenth Street exit and the bicycle
// leaning against the green screen at the entrance to Twelfth Street.
const uv=[[0,0],[1,0],[1,1],[0,1]];

export function carCover({buf,ground},{x,z,s}){
  const Q=buf('white',x,z),c=Math.cos(s),a=Math.sin(s);
  const point=(v,u,h)=>{
    const X=x+v*a+u*c,Z=z+v*c-u*a;
    return [X,ground(X,Z)+.13+h,Z];
  };
  // Sections in the local frame of parked model 2. Leave the lower
  // edges of both wheels exposed below the gathered hem.
  const sections=[[-2.24,.88,.65],[-2.09,1.17,.92],[-1.81,1.44,.997],[-1.48,1.52,1.01],
    [-1.15,1.56,1.03],[-.8,1.56,1.019],[-.51,1.57,1.04],[-.19,1.57,1.028],
    [.14,1.53,1.013],[.51,1.43,1.069],[.72,1.34,1.048],[.95,1.24,1.019],
    [1.29,1.1,1.015],[1.63,1.03,.989],[1.91,.966,.94],[2.16,.842,.769],[2.21,.68,.54]];
  // Interpolate between measured sections. Narrow pleats spread from
  // the hem towards the mirrors and the two corners of the roof.
  const cloth=sections.flatMap(([v,h,w],j)=>{
    if(!j)return [[v,h,w]];
    const [u,g,d]=sections[j-1],n=Math.ceil((v-u)/.083);
    return Array.from({length:n},(_,i)=>{
      const k=(i+1)/n;
      return [u+(v-u)*k,g+(h-g)*k,d+(w-d)*k];
    });
  });
  const hoops=cloth.map(([v,h,w],j)=>{
    const hem=.23+.094*Math.cos(4.54*v)+.018*Math.sin(j*2.37);
    const side=dir=>{
      const wave=Math.sin(j*1.09+dir*1.91),kink=.17*Math.sin(v*3.4+dir)*Math.min(1,(2.21-Math.abs(v))*3);
      const fold=.021*(wave+Math.cos(j*.851-dir*2.61));
      const P=(t,dx,y)=>point(v+t*kink,dir*dx,y);
      return [P(0,w+fold,hem),P(.01,w+fold+.024,hem+.021),
        P(.015,w+fold+.016,hem+.038),P(.27,w+fold*1.12,h*.442),
        P(.58,w+.017+fold,h*.613),P(.81,w*.982+fold*.7,h*.763),
        P(.92,w*.931+fold*.55,h*.872),P(1,w*.838+fold*.37,h-.074+.009*wave),
        P(.45,w*.644,h-.028+.005*wave),P(0,w*.449,h-.011)];
    };
    return [...side(-1),point(v,0,h),...side(1).reverse()];
  });
  for(let j=1;j<hoops.length;j++){
    const p=hoops[j-1],q=hoops[j];
    for(let k=0;k<p.length-1;k++){
      const u=p[k],v=q[k],w=p[k+1];
      const [l,m,n]=v.map((t,i)=>t-u[i]),[A,B,C]=w.map((t,i)=>t-u[i]);
      const normal=[m*C-n*B,n*A-l*C,l*B-m*A],len=Math.hypot(...normal);
      const grey=k===0||k===p.length-2?.094:.22+.017*Math.sin(j*.33+k*.52);
      Q.quad(u,v,q[k+1],w,normal.map(t=>t/len),uv,[grey,grey*1.044,grey*1.121]);
    }
  }
  for(const dir of [-1,1]){
    const row=dir<0?hoops[0]:hoops.at(-1).slice().reverse(),base=Q.nv;
    for(const p of row)Q.v(...p,a*dir,0,c*dir,0,0,.211,.226,.244);
    for(let k=1;k<row.length-1;k++)Q.tri(base,base+k,base+k+1);
  }
}

export function bicycle({ground,buf,box,solid},x=88.62,z=-305.59,yaw=0,shared=false,stepThrough=null){
  const co=Math.cos(yaw),si=Math.sin(yaw),y=ground(x,z)+(shared ? .151:0);
  const Q=buf('metal',x,z),dark=[.023,.028,.026],iron=[.447,.465,.454];
  const tint=stepThrough??(shared?[1,.66,.019]:[.026,.232,.384]);
  const p=(u,v,d)=>{
    const w=d+.124*v;
    return [x+u*co+w*si,(shared?y:ground(x+u,z))+v,z-u*si+w*co];
  };
  const frame=(u,v,d,w,h,l,c)=>box('metal',x+u*co+d*si,y+v,z-u*si+d*co,w,h,l,c,yaw);
  const normal=(a,b,c)=>[a*co+c*si,b,-a*si+c*co];
  const line=([u,v],[a,b],r,tint,d=-.018)=>{
    const len=Math.hypot(a-u,b-v),h=r*(a-u)/len,w=r*(b-v)/len;
    const face=k=>[p(u+w,v-h,k),p(a+w,b-h,k),p(a-w,b+h,k),p(u-w,v+h,k)];
    // Spokes share the double-sided metal batch.
    if(r<.005)return Q.quad(...face(d),normal(0,0,1),uv,tint);
    const front=face(d-r),back=face(d+r);
    Q.quad(front[3],front[2],front[1],front[0],normal(0,0,-1),uv,tint);
    Q.quad(...back,normal(0,0,1),uv,tint);
    Q.quad(front[0],front[1],back[1],back[0],normal(w/r,-h/r,0),uv,tint);
    Q.quad(back[3],back[2],front[2],front[3],normal(-w/r,h/r,0),uv,tint);
  };
  for(const [u,v] of [[-.563,.329],[.563,.329]]){
    // Joined tyre sections keep the tread closed. The silver rim is
    // one continuous strip seated inside the tyre, clear of the spokes.
    const n=stepThrough?16:24;
    const section=j=>{
      const t=j*2*Math.PI/n,c=Math.cos(t),s=Math.sin(t);
      const at=(r,d)=>p(u+r*c,v+r*s,d);
      return [at(.329,-.009),at(.329,.029),at(.292,.029),at(.292,-.009),
        at(.292,.01),at(.278,.01)];
    };
    const first=section(0);
    let a=first;
    for(let j=1;j<=n;j++){
      const b=j===n?first:section(j),t=(j-.5)*2*Math.PI/n,c=Math.cos(t),s=Math.sin(t);
      Q.quad(a[0],b[0],b[1],a[1],normal(c,s,0),uv,dark);
      Q.quad(a[1],b[1],b[2],a[2],normal(0,0,1),uv,dark);
      Q.quad(a[2],b[2],b[3],a[3],normal(-c,-s,0),uv,dark);
      Q.quad(a[3],b[3],b[0],a[0],normal(0,0,-1),uv,dark);
      Q.quad(a[4],b[4],b[5],a[5],normal(0,0,1),uv,iron);
      if(j%2===0)line([u,v],[u+.285*c,v+.285*s],.0035,iron,.008);
      a=b;
    }
  }
  const back=[-.563,.329],seat=[-.224,.772],crank=[-.079,.296],head=[.348,.744];
  for(const [u,v] of [[back,seat],[back,crank],[seat,crank],shared||stepThrough?[[-.145,.487],[.33,.626]]:[seat,head],[crank,head],[head,[.563,.329]]])
    line(u,v,.023,tint,-.028);
  line([-.212,.703],[-.258,.882],.018,iron);
  line([.339,.677],[.305,.978],.017,iron);
  line(crank,[.019,.164],.012,iron,-.057);
  line([-.563,.329],crank,.011,iron,-.062);
  if(stepThrough){
    frame(-.326,.246,-.064,.616,.143,.046,tint);
    frame(-.595,.676,.069,.423,.031,.153,'#bbbcb9');
    line([-.739,.676],back,.012,iron);
  }
  frame(.019,.154,-.136,.081,.026,.18,'#232824');
  frame(-.249,.872,.099,.257,.065,.145,'#222525');
  frame(.299,.969,.124,.035,.031,.513,'#a9aaa9');
  for(const sign of [-1,1])frame(.299,.968,.124+sign*.213,.042,.055,.119,'#292b2b');
  if(shared){
    frame(.557,.677,.083,.342,.018,.278,'#292c28');
    for(const sign of [-1,1]){
      const d=.083+sign*.134;
      for(let i=0;i<6;i++)frame(.395+.065*i,.676,d,.012,.208,.011,'#292c28');
      frame(.557,.873,d,.345,.015,.012,'#252a26');
      frame(.557+sign*.165,.873,.083,.012,.015,.27,'#252a26');
    }
  }
  solid(x,z,1.75,shared ? .48:.32,yaw);
}

export function courtDetails(W,s,cars){
  const {box,ground,solid}=W,twelfth=s.i===595;
  const covers=twelfth?[[91.25,-1.39],[90.45,.621],[-121.14,-.55],[-119.54,.756]]:
    [[91.84,-1.66],[92.14,.794],[-118.41,.15]];
  courtServices(W,s,covers,twelfth?[-118.7,-118.01,59.82]:[-118.4,62.92]);
  if(twelfth){
    bicycle(W);
  }else{
    cars.at(-1).silverCover='plain';
    const x=-119.53,z=-363.76,y=ground(x,z);
    for(const d of [-1,1])
      box('plain',x,y-.077,z+d*.732,.435,.483,.208,'#bdbaae');
    box('plain',x,y+.406,z,.511,.109,2.144,'#dfdbcd');
    solid(x,z,.53,2.144);
  }
}

export function courtServices({ground,box,cyl,solid},s,covers,bins,side=-1){
  for(const [x,u] of covers){
    const z=s.axis(x)+u,y=ground(x,z);
    cyl('plain',x,y+.114,z,.422,.024,'#898778',16);
    cyl('metal',x,y+.138,z,.36,.014,'#494847',16);
    for(let j=-3;j<=3;j++)
      box('metal',x,y+.152,z+j*.08,2*Math.sqrt(.093-j*j*.0064),.006,.012,'#68685e');
  }
  for(const x of bins){
    const z=s.axis(x)+side*3.31,y=ground(x,z);
    const c=x===-118.01?'#303838':x===62.92?'#356153':'#295492';
    box('white',x,y+.139,z,.574,.783,.528,c);
    box('white',x,y+.891,z,.631,.044,.584,c);
    box('white',x,y+.936,z,.648,.036,.596,c,0,.044);
    box('white',x,y+.436,z-side*.266,.127,.156,.014,'#d4d3bf');
    for(const v of [-1,1])box('metal',x+v*.224,y-.021,z+side*.146,.082,.212,.209,'#242724');
    solid(x,z,.62,.55);
  }
}
