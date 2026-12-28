// The three pairs east of the clipped hedge on 绿怡十六街.
// Baidu 3 May 2017. Floor colours and exact joints estimated.
// See docs/cuiyi-sixteen-terraces.md.
const uv=[[0,0],[1,0],[1,1],[0,1]],up=[0,1,0];
const umber=[.062,.052,.048],bronze=[.164,.133,.081],linen=[.755,.695,.62];

// Keep the measured jog back to the window wall. The two piers beside
// the door already provide clearance in the straight front boundary.
export function eastPatio(W,wing,lo,mid,from,to,z,a,b){
  const {buf,box,walls}=W;
  const n=wing[0]==='n'?1:-1,side=wing[1]==='w'?-1:1;
  const y=lo-.117,front=mid-n*.147;
  const join=side>0?Math.min(a[0],b[0]):Math.max(a[0],b[0]);
  const Q=buf('white',from,z),M=buf('metal',from,z);
  const stone=[[.192,.172,.147],[.469,.247,.162],[.111,.097,.083],[.306,.173,.108],[.578,.504,.41]];
  const mosaic=n>0&&side===1;
  // Flagstones and broken ceramic set into contrasting mortar. Stop at
  // the private side of the fence, even where the street falls away.
  function paving(first,last,wall){
    const l=Math.min(first,last),r=Math.max(first,last);
    const width=r-l,d=Math.abs(front-wall);
    box('plain',(l+r)/2,y-.967,(front+wall)/2,width,.967,d,mosaic?'#e4d4be':'#a59677');
    const cols=Math.ceil(width/(mosaic?.516:.689)),rows=Math.ceil(d/.548);
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const p=(u,v)=>[l+(i+u)*width/cols,y+.007,wall+n*(j+v)*d/rows];
      const point=(u,v)=>{
        const k=i+u,h=j+v;
        return p(u+(k===0||k===cols?0:.24*Math.cos(k*52+h*18)),
          v+(h===0||h===rows?0:.22*Math.sin(k*19+h*32)));
      };
      const seed=13*i+7*j;
      if(mosaic){
        const quad=[point(0,0),point(0,1),point(1,1),point(1,0)];
        const center=p(.5,.5);
        const inset=quad.map(q=>q.map((v,k)=>v+.077*(center[k]-v)));
        Q.quad(...(n>0?inset:inset.reverse()),up,uv,stone[seed%stone.length]);
      }else{
        const quad=[p(0,0),p(0,.976),p(.981,.976),p(.981,0)];
        Q.quad(...(n>0?quad:quad.reverse()),up,uv,n<0?stone[4]:seed%5?linen:[.641,.562,.483]);
      }
    }
  }
  paving(from,join,z);
  paving(join,to,a[1]);
  for(const [x,w] of [[from,z],[to,a[1]]]){
    walls.push([x,mid,x,w]);
    box('plain',x,y-.957,(w+front)/2,.071,1.048,Math.abs(w-front),'#d6ccb2');
    for(const h of [.112,.79,.955])box('metal',x,y+h,(w+front)/2,.024,.032,Math.abs(w-front),'#302c26');
    const bars=Math.ceil(Math.abs(w-front)/.179);
    for(let j=0;j<=bars;j++)
      box('metal',x,y+.112,front+(w-front)*j/bars,.015,.843,.015,'#302c26');
  }
  // The overlapping steel leaves are immediately outside the inner
  // sliding doors. The grills belong to the private room by the stair.
  const back=z+n*.164,centre=from+side*2.49;
  if(wing==='nw44'||wing==='nw43'){
    const P=(u,h)=>[centre+u,y+h,back];
    for(let j=0;j<20;j++){
      const u=-1.48+j*.15;
      M.quad(P(u,.015),P(u+.021,.015),P(u+.021,2.688),P(u,2.688),[0,0,n],uv,umber);
      if(j===19)continue;
      for(const h of [.417,1.876])for(const s of [-1,1]){
        const a=h+(s>0?0:.406),b=a+.406*s;
        M.quad(P(u,a),P(u+.16,b),P(u+.16,b+.047),P(u,a+.047),[0,0,n],uv,bronze);
      }
    }
    box('metal',centre,y+2.61,back,3.17,.133,.098,'#594832');
  }

  const pot=(x,v,h,c,j)=>{
    const z=front-n*v;
    W.cyl('plain',x,y,z,.112,h,c,8,.174);
    W.cyl('plain',x,y+h-.03,z,.184,.042,c,8);
    W.cyl('plain',x,y+h+.008,z,.163,.014,'#564730',8);
    for(let k=0;k<7;k++){
      const a=2.39*(k+j),c=Math.cos(a),s=Math.sin(a),H=.2+.085*((k+j)%5),w=.174+.01*k;
      const p=(u,l,v)=>[x+u*c-v*s,y+h+l,z+u*s+v*c];
      Q.quad(p(.05,0,0),p(.09,H*.72,.083),p(w,H,0),p(.09,H*.72,-.083),
        [-c*.86,.51,-s*.86],uv,k%3?[.074,.192,.062]:[.206,.318,.096]);
      if(wing==='ne43')Q.quad(p(w,H,.038),p(w,H-.073,0),p(w,H,-.038),p(w,H+.073,0),
        [c,0,s],uv,k%2?[.597,.148,.286]:[.743,.232,.311]);
    }
  };
  if(wing==='ne43'||wing==='ne44'){
    for(const [j,u] of [2.51,4.56,5.13,6.86,7.67,9.47,10.34].entries())
      pot(from+u,.34+.119*(j%3),.218+.059*(j%3),['#8e5345','#dbccac','#735c4a'][j%3],j);
    if(wing==='ne44'){
      // One pale inset tile in the otherwise broken mosaic.
      const x=from+1.365,point=(u,v,h)=>[x+.473+u,y+h,front-.566+v];
      for(const [v,h,c] of [[.381,.013,umber],[.336,.018,linen]]){
        Q.quad(point(-v,-v,h),point(-v,v,h),point(v,v,h),point(v,-v,h),up,uv,c);
      }
      for(let k=0;k<8;k++){
        const pt=(a,r)=>point(r*Math.cos(a*Math.PI/4),r*Math.sin(a*Math.PI/4),.021);
        Q.quad(pt(k,.037),pt(k-.453,.152),pt(k,.303),pt(k+.453,.152),up,uv,bronze);
      }
      // Folding drying stand and clothes beside the stair to 5.
      const C=buf('cloth',from,z);
      box('metal',x,y+1.213,front-.526,1.719,.041,.043,'#65564a');
      for(const side of [-1,1])for(const sign of [-1,1]){
        const X=x+side*.637;
        const p=(u,h)=>[X+u,y+h,front-.526+sign*.292*(1-h/.611)];
        M.quad(p(-.019,.016),p(.019,.016),p(.019,1.235),p(-.019,1.235),[0,.431,sign*.902],uv,bronze);
      }
      for(let j=0;j<7;j++){
        const u=x-.72+.204*j,t=(j%4)/4;
        const p=(l,h)=>[u+l,y+h,front-.49-j%3*.031];
        C.quad(p(-.153,1.561),p(.153,1.624),p(.153,2.382),p(-.153,2.382),[0,0,1],
          [[t+.004,.01],[t+.246,.01],[t+.246,.99],[t+.004,.99]],j%3?linen:[.054,.126,.243]);
      }
      box('metal',x,y+2.381,front-.519,1.792,.023,.027,'#403832');
      for(const u of [-.829,.829])box('metal',x+u,y+2.385,front-.521,.026,.667,.025,'#625748');
    }
  }
  if(wing==='nw43'){
    for(const [j,u] of [.906,1.648,2.743].entries())
      pot(from-u,.381,j===1?.283:.123,'#63523b',j);
  }
  if(wing==='nw44'){
    // The left half at 7 has two pale towels draped over the first rail.
    for(const [u,w,h,c] of [[2.109,.917,.476,[.577,.357,.468]],[3.194,.51,.755,linen]]){
      const p=(x,v,d)=>[from-u+x,y+v,z+d];
      Q.quad(p(0,4.245-h,1.338),p(w,4.245-h,1.338),p(w,4.245,1.294),p(0,4.245,1.294),[0,.077,1],uv,c);
      Q.quad(p(0,4.245,1.294),p(w,4.245,1.294),p(w,4.245,.882),p(0,4.245,.882),up,uv,c);
    }
  }
}

// Small private garden between the stair at X -16.7 and the ivy walk.
// In the view from the west a line of pots separates pebbles from tile.
export function pebbleGarden(W,lo,mid,from,to,z){
  const {buf,box,cyl,walls}=W;
  const Q=buf('white',from,z),y=lo-.153,v=mid-.192;
  const x=(from+to)/2,w=to-from;
  box('plain',x,y-.871,(z+v)/2,w,.871,v-z,'#c8b18a');
  for(const a of [from,to]){
    box('plain',a,y-.853,(z+mid)/2,.084,.959,mid-z,'#d6cabc');
    walls.push([a,mid,a,z]);
  }
  const left=from+3.54,right=to-1.458,depth=.913;
  box('plain',(left+right)/2,y,z+.75,right-left,.022,depth,'#827564');
  const shade=[[.675,.653,.589],[.437,.399,.335],[.393,.401,.375],[.736,.664,.581]];
  const count=29;
  for(let i=0;i<count;i++)for(let j=0;j<6;j++){
    const r=i+7*j,K=r*5.11;
    const x=left+(right-left)*(i+.5+.205*Math.sin(K))/count;
    const w=z+.75+depth*((j+.5+.265*Math.cos(1.64*K))/6-.5);
    const pt=k=>[x+.074*Math.cos(K+k*Math.PI/2),y+.043+.005*Math.cos(k+K),w+.081*Math.sin(K+k*Math.PI/2)];
    Q.quad(pt(0),pt(3),pt(2),pt(1),up,uv,shade[r%4]);
  }
  for(const [j,u] of [left+.6,left+1.3,right-.612].entries()){
    const h=y+.124+.034*j;
    cyl('plain',u,y+.02,z+.816,.122,h-y,'#885842',8,.172);
    cyl('plain',u,h,z+.816,.187,.046,'#71513a',8);
    for(let i=0;i<7;i++){
      const a=i*2.34+j,c=Math.cos(a),s=Math.sin(a);
      const p=(d,H,t)=>[u+d*c-t*s,h+H,z+.816+d*s+t*c];
      Q.quad(p(.04,0,0),p(.147,.201,.092),p(.296,.302+.092*(i%4),0),
        p(.147,.201,-.092),[-.851*c,.526,-.851*s],uv,i%2?[.125,.209,.055]:[.063,.199,.096]);
    }
  }
}
