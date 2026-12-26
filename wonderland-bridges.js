// The east and south crossings of 祈福缤纷世界. See docs/wonderland-bridges.md.
// Intersect the actual exterior rings instead of embedding stairs and
// supports in the shopping centre. Coordinates are in local metres.
function cut(p,axis,line,outer){
  let face=null;
  for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length],other=1-axis;
    if((a[other]>line)===(b[other]>line))continue;
    const t=(line-a[other])/(b[other]-a[other]);
    const value=a[axis]+t*(b[axis]-a[axis]);
    if(face===null || outer*(value-face)>0)face=value;
  }
  return face;
}

export function bridgePlans(tops,ground){
  const mall=tops.find(t=>t.name==='祈福缤纷世界'&&t.st===3);
  if(!Number.isFinite(mall?.top))return [];
  const club=tops.find(t=>t.st===5&&t.p.some(([x,z])=>x===635.2&&z===-865.1));
  const plans=[];
  for(const east of [true,false]){
    const start=east?cut(mall.p,0,-832,1):cut(mall.p,1,353,1);
    const end=east?(club&&cut(club.p,0,-832,-1)):-584;
    if(start==null||end==null||end-start<30)continue;
    const point=(s,d)=>east?[start+s,-832+d]:[353-d,start+s];
    const length=end-start;
    // Keep the original landings level over the sloping road. The photo
    // places the east crossing farther south than the original game did.
    const y=(east?Math.max(ground(567,-853),ground(601,-853),ground(635,-853)):
      Math.max(ground(353,-632),ground(353,-608),ground(353,-584)))+5.4;
    const roof=Math.min(y+3.8,mall.top-.42);
    if(roof-y<3.1)continue;
    const piers=(east?[578,589,609,630]:[-619,-585.6]).map(v=>v-start);
    const stair=east?length-4.4:length-1.6;
    const run=13,top=y+.35,foot=ground(...point(stair,2+run))+.04;
    const risers=Math.ceil((top-foot)/.165);
    const panels=east?10:6;
    plans.push({east,point,length,y,roof,piers,stair,run,top,foot,risers,panels});
  }
  return plans;
}

const white='#f3efe5',stone='#c5b69d',steel='#869494',dark='#32454a';

export function buildWonderlandBridges(tops,{ground,box,beam,V,solid,sign,RB}){
  for(const bridge of bridgePlans(tops,ground)){
    const {east,point,length:L,y,roof,piers,stair,top,panels}=bridge;
    const angle=east?0:-Math.PI/2;
    const pt=(s,h,d)=>{
      const [x,z]=point(s,d);
      return V(x,h,z);
    };
    const block=(s,h,d,w,H,D,c,m='metal')=>{
      const [x,z]=point(s,d);
      box(m,x,h,z,w,H,D,c,angle);
    };
    // The deck meets the facade at both edges despite the slight skew of
    // the mapped walls. The enclosing portal sits outside the retail skin.
    block(L/2,y-.35,0,L+.2,.7,4.22,stone,'plain');
    block(L/2,top,0,L,.04,3.72,'#b9b2a3','plain');
    block(L/2,roof,0,L,.13,4.34,'#768987');
    for(const s of east?[0,L]:[0]){
      const inward=s===0?1:-1;
      const h=roof-top;
      block(s+inward*.21,top,0,.15,h,4.45,dark);
      for(const k of [-1,1]){
        block(s+inward*.32,top+.09,k*.94,.075,h-.24,1.78,'#8fadb4','lobbyGlass');
        block(s+inward*.37,top+.94,k*.94,.04,.08,1.78,white);
        block(s+inward*.42,top+.71,k*.15,.065,1.02,.053,stone);
        block(s+inward*.24,top,k*2.15,.56,h,.38,white,'plain');
      }
      block(s+inward*.27,roof-.19,0,.68,.36,4.72,white,'plain');
    }
    for(const s of piers){
      const [x,z]=point(s,0),base=ground(x,z)-.3;
      block(s,base,0,1.08,y-.42-base,1.32,stone,'plain');
      block(s,y-.99,0,1.34,.64,3.94,white,'plain');
      solid(x,z,1.08,1.32,angle);
    }
    // Paired white diagonals, continuous chords and a sheltered walkway.
    for(const side of [-1,1]){
      const rail=side*1.81,rim=side*2.02;
      block(L/2,y-.26,rim,L,.47,.22,white);
      block(L/2,roof-.27,rim,L,.38,.25,white);
      block(L/2,roof-.08,rim*1.07,L,.055,.055,'#c45e50');
      const runs=side<0?[[0,L]]:[[0,stair-1.4],[stair+1.4,L]];
      for(const [a,b] of runs){
        const n=Math.ceil((b-a)/2);
        for(let i=0;i<=n;i++)block(a+(b-a)*i/n,top,rail,.054,1.21,.07,steel);
        for(const h of [.36,.77,1.18])block((a+b)/2,top+h,rail,b-a,.066,.07,steel);
        if(b-a<1)continue;
        const count=Math.max(1,Math.round((b-a)/(L/panels)));
        for(let i=0;i<2*count;i++){
          const x=a+(b-a)*i/(2*count),u=a+(b-a)*(i+1)/(2*count);
          for(const off of [-.14,.14])
            beam('metal',pt(x,i%2?roof-.19:y+.05,rim+off),pt(u,i%2?y+.05:roof-.19,rim+off),.16,.29,white);
        }
      }
    }
    for(let j=0;j<=panels;j++)block(L*j/panels,roof-.19,0,.18,.19,4.1,white);
    if(east){
      // Letter colours repeat along the two faces. Avoid an opaque billboard.
      const middle=L*.5;
      for(let k=-3;k<=3;k++)block(middle+k*4.4,roof,0,.09,1.72,.13,dark);
      for(const h of [.36,1.37])block(middle,roof+h,0,29,.07,.13,dark);
      for(const side of [-1,1]){
        const [x,z]=point(middle,.12*side);
        sign('CLIFFORD WONDERLAND',x,roof+1.24,z,side>0?0:Math.PI,30,2.6,
          {fg:RB,fill:.98,glow:1.52,day:.55,weight:900});
      }
    }else{
      // Close the far end, leaving the side exit to the stairs.
      for(const h of [.36,.77,1.18])block(L,top+h,0,.07,.066,3.7,steel);
      for(const d of [-1.81,0,1.81])block(L,top,d,.09,roof-top,.09,steel);
    }
    stairs(bridge,block,pt,beam,solid,ground,angle);
  }
}

function stairs({point,stair:s,top,foot,risers,run},block,pt,beam,solid,ground,angle){
  const rise=(top-foot)/risers,tread=(run-3)/risers;
  let d=2;
  // Three runs with two flat intermediate landings. Match the far kerb
  // height and leave a gap in the long rails at the head of the stair.
  for(let flight=0;flight<3;flight++){
    const a=Math.round(flight*risers/3),b=Math.round((flight+1)*risers/3);
    const y=top-a*rise,h=top-b*rise,end=d+(b-a)*tread;
    for(let j=1;j<=b-a;j++)
      block(s,y-j*rise-.23,d+(j-.5)*tread,2.56,.23,tread+.005,white,'plain');
    for(const side of [-1,1]){
      const u=s+side*1.25;
      beam('plain',pt(u,y-.20,d),pt(u,h-.20,end),.22,.37,stone);
      for(const offset of [.48,1.02])
        beam('metal',pt(u,y+offset,d),pt(u,h+offset,end),.055,.067,steel);
      for(let j=0;j<=4;j++)block(u,y+(h-y)*j/4-.2,d+(end-d)*j/4,.06,1.25,.06,steel);
    }
    if(flight===2)break;
    block(s,h-.32,end+.75,2.7,.32,1.5,stone,'plain');
    const [x,z]=point(s,end+.75),base=ground(x,z)-.3;
    block(s,base,end+.75,.7,h-.3-base,.74,stone,'plain');
    for(const side of [-1,1])for(const offset of [.48,1.02])
      block(s+side*1.25,h+offset,end+.75,.055,.067,1.5,steel);
    d=end+1.5;
  }
  const [x,z]=point(s,2+run/2);
  solid(x,z,2.7,run,angle);
}

// Keep the road surface and moving traffic intact. Remove scenery inside
// the stairs and the supports, plus tall objects intersecting a span.
export function clearBridgeApproaches(tops,items,ground){
  const plans=bridgePlans(tops,ground);
  let write=0;
  for(const item of items){
    const {x,z,k}=item;
    if(plans.some(({east,point,length,piers,stair,run})=>{
      const [a,b]=point(0,0),s=east?x-a:z-b,d=east?z-b:a-x;
      if(s<0||s>length+2)return false;
      const margin=k===4?2.5:k===0||k===1?1.9:.7;
      return (Math.abs(s-stair)<1.35+margin&&d>2-margin&&d<2+run+margin)||
        (Math.abs(d)<.75+margin&&piers.some(t=>Math.abs(t-s)<.6+margin))||
        ((k===0||k===1||k===3)&&Math.abs(d)<2.25+margin);
    }))continue;
    items[write++]=item;
  }
  items.length=write;
}
