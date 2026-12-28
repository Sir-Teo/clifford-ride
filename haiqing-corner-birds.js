// Two different silhouettes on the raised part of the garden wall.
// The white stone figures and shallow bowl are visible from either
// side of the bend. No moving water is visible in the photographs.
import {hupanEnv} from './hupan-kit.js';

const cream='#d6cbb7',light='#e6ddcf',shade='#aea494',rim='#baaf9b';
const tau=2*Math.PI;

function bird({quad,block},u,y,raised){
  block(u,y,.079,.422,.061,.497,rim);
  const h=y+.068;
  // Sweep an elliptical section along each contour in the side view.
  // Body and neck are one surface. The two wings have narrow tips.
  const loft=(offset,line,s,colour)=>{
    const section=(j,i)=>{
      const [d,b,w,r,o=0]=line[j],a=i*tau/12;
      const [D,B]=line[Math.min(j+1,line.length-1)], [E,C]=line[Math.max(j-1,0)];
      const k=r*Math.cos(a)/Math.hypot(D-E,B-C);
      return [u+offset+s*o+w*Math.sin(a),h+b+k*(D-E),.07+d-k*(B-C)];
    };
    for(let j=1;j<line.length;j++)for(let i=0;i<12;i++){
      const q=[section(j-1,i),section(j,i),section(j,i+1),section(j-1,i+1)];
      quad('white',q,colour);
    }
  };
  const body=[[-.31,.158,.009,.008],[-.182,.127,.111,.079],
    [-.059,.128,.162,.136],[.043,.128,.159,.138],[.126,.131,.116,.116]];
  const neck=raised?[[.177,.192,.071,.067],[.171,.294,.052,.048],[.148,.383,.046,.039],
    [.149,.449,.051,.05],[.19,.48,.076,.073],[.247,.459,.049,.041],[.308,.427,.006,.005]]:
    [[.193,.177,.074,.07],[.253,.189,.056,.052],[.32,.156,.041,.041],
      [.352,.107,.046,.041],[.37,.054,.066,.071],[.405,.003,.047,.04],[.471,-.028,.006,.004]];
  loft(0,[...body,...neck],0,cream);
  for(const k of [-1,1]){
    const wing=raised?[[-.268,.527,.009,.005,.13],[-.207,.423,.039,.078,.09],
      [-.151,.304,.045,.136,.056],[-.076,.226,.047,.15,.026],[.047,.166,.043,.087],[.097,.159,.015,.019]]:
      [[-.277,.211,.006,.004],[-.095,.17,.04,.067],[.024,.161,.048,.075],[.09,.13,.017,.014]];
    loft(.126*k,wing,k,light);
  }
}

function bowl({quad},x,v,y){
  const ring=(j,h,r)=>[x+r*Math.sin(j*tau/24),y+h,v+r*Math.cos(j*tau/24)];
  const section=[[-.35,.516],[.255,.516],[.284,.563],[.339,.563],[.354,.246],
    [.465,.246],[.511,.328],[.595,.469],[.638,.569],[.68,.595],[.708,.586],
    [.707,.493],[.681,.474],[.566,.352],[.544,0]];
  for(let i=0;i<24;i++)for(let j=1;j<section.length;j++){
    const [h,r]=section[j-1],[H,R]=section[j];
    quad('white',[ring(i,h,r),ring(i+1,h,r),ring(i+1,H,R),ring(i,H,R)],
      j===1?stone(i):j<5?shade:j<9?rim:j<12?light:'#82796b');
  }
  function stone(i){return ['#bbafa2','#b4ada4','#c0b9ad','#cdc2b0'][i%4]}
}

// Three step-through frames facing the palm clump. Draw the rims and
// spokes in the shared metal batch to keep the small fittings cheap.
function cycles({ground,quad,block,walls},x){
  for(let j=0;j<3;j++){
    const v=-(318.34+j*.676),colour=['#536a71','#554648','#95555c'][j];
    const p=(u,h,d=0)=>[-u,ground(x+u,-v)+.155+h,v+319+d+.089*h];
    const line=([u,a],[U,b],r,c,d=.014)=>{
      const k=r/Math.hypot(U-u,b-a),i=(U-u)*k,t=(b-a)*k;
      const face=o=>[p(u+t,a-i,o),p(U+t,b-i,o),p(U-t,b+i,o),p(u-t,a+i,o)];
      const front=face(d+r),back=face(d-r);
      quad('metal',back,c);quad('metal',front.slice().reverse(),c);
      if(r<.006)return;
      quad('metal',[back[0],front[0],front[1],back[1]],c);
      quad('metal',[back[2],front[2],front[3],back[3]],c);
    };
    const dark='#2f3030',steel='#bcbcb8',a=[-.528,.326],b=[.528,.326];
    for(const [u,y] of [a,b]){
      const ring=(i,r)=>[u+r*Math.cos(i*tau/20),y+r*Math.sin(i*tau/20)];
      for(let i=0;i<20;i++){
        line(ring(i,.309),ring(i+1,.309),.019,dark);
        line(ring(i,.284),ring(i+1,.284),.009,steel);
        if(i%2===0)line([u,y],ring(i,.285),.003,steel);
      }
    }
    const seat=[-.227,.76],crank=[-.068,.291],head=[.366,.746];
    for(const [l,r] of [[a,seat],[seat,crank],[crank,a],[crank,head],[head,b]])
      line(l,r,.022,colour,.036);
    line([-.208,.694],[-.272,.88],.019,steel);
    line([.343,.674],[.295,1.013],.019,steel);
    line(a,crank,.016,dark,.059);
    block(...p(-.253,.863),.223,.055,.143,dark,'metal');
    block(...p(.295,.977),.043,.041,.516,dark,'metal');
    for(const d of [-.132,.132]){
      line([.371,.663],[.671,.663],.012,steel,d);
      line([.344,.861],[.704,.861],.013,steel,d);
      for(let i=0;i<7;i++)line([.37+.05*i,.66],[.347+.059*i,.861],.007,steel,d);
    }
    for(const d of [.65,.872])block(...p(.683,d),.025,.019,.277,steel,'metal');
    walls.push([x-.816,-v,x+.816,-v]);
  }
}

export function cornerBirds(env){
  const x=-630.83,z=319.03;
  const local=hupanEnv(env,{x,z,fx:0,fz:-1,base:env.ground(x,z)+.155});
  const {block,quad}=local;
  for(const [u,h,w] of [[0,.968,1.842],[1.848,.646,1.854]]){
    block(u,-.34,0,w,h+.34,1.147,'#bab6aa','pave');
    block(u,h-.046,0,w+.066,.113,1.244,cream,'white');
    // Light split-face stone and a thin joint below each cap.
    for(let l=0;l<3;l++)block(u+(l-1)*w/3,h+.065,0,w/3-.013,.016,1.241,light);
    for(let j=0;j<6;j++){
      const a=u-w/2+j*w/6,b=a+w/6;
      const p=(i,v)=>[i,h*v-.064,.576];
      const t=.243+.129*Math.sin(j*3),T=.51+.118*Math.cos(j*2);
      quad('white',[p(a,0),p(b-.009,0),p(b-.013,T),p(a,t)],[shade,rim,cream][j%3]);
      quad('white',[p(a,t+.02),p(b-.013,T+.02),p(b-.009,1),p(a+.002,1)],[rim,cream,shade][j%3]);
    }
  }
  for(const a of [[-.95,-.62,2.805,-.62],[2.805,-.62,2.805,.62],[2.805,.62,-.95,.62],[-.95,.62,-.95,-.62]])
    env.walls.push([x-a[0],z-a[1],x-a[2],z-a[3]]);
  bird(local,-.381,1.048,false);bird(local,.344,1.048,true);
  const v=1.694,u=-.713;
  bowl(local,u,v,env.ground(x-u,z-v)-env.ground(x,z));
  for(let i=0;i<8;i++){
    const p=j=>[x-u+.554*Math.sin(j*tau/8),z-v+.554*Math.cos(j*tau/8)];
    env.walls.push([...p(i),...p(i+1)]);
  }
  cycles(hupanEnv(env,{x:-621.83,z:319,fx:0,fz:-1,base:0}),-621.83);
}
