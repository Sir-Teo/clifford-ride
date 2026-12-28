// The windows above the planted walls on the west side of 八街 and
// 九街. See docs/shan-sashes.md for the two street-end photographs.
import {yuePoint} from './yue-site.js';

const trim='#e3e1d9',steel='#929997',wood='#754933',pitch=2.96;

// Attach to the outermost chord of the curved bedroom. The two
// renderers divide the same window into three and five facets.
function returnPanel(s,compact,side){
  const t=s.entry,k=t*side>0;
  if(compact){
    const i=(t===1?0:23)+(k?17:0);
    return [s.outline[i],s.outline[i+1]];
  }
  const a=s.width/2,b=s.depth/2;
  const half=Math.min(1.38,(a-s.bow-.82)/2),centre=side*(a-half-.419);
  return (k?[4,5]:[0,1]).map(j=>{
    const theta=(j/5-.5)*2.33;
    const u=half*Math.sin(theta)/Math.sin(1.165);
    const v=1.062*(Math.cos(theta)-Math.cos(1.165))/(1-Math.cos(1.165));
    return [centre+t*u,t*(b+v)];
  });
}

export function casement({block,quad},s,compact,side,floor){
  const [[x,z],[X,Z]]=returnPanel(s,compact,side);
  const len=Math.hypot(X-x,Z-z),u=(X-x)/len,v=(Z-z)/len;
  const hand=side*s.entry,span=Math.min(.558,len-.108),angle=.89*hand;
  const origin=(len-hand*span)/2;
  const h=pitch*floor+.963,height=1.418;
  // Frame and two transoms as seen through the open sash.
  const hinge=[x+u*origin+v*.064,z+v*origin-u*.064];
  const p=(r,y)=>[hinge[0]+u*r,h+y,hinge[1]+v*r];
  for(const q of [0,hand*span]){
    block(...p(q,-.395),.047,height+.443,.049,trim,'metal',Math.atan2(-v,u));
  }
  for(const y of [0,.46,.92,height])
    block(...p(hand*span/2,y-.014),span,.034,.039,y===0||y===height?trim:steel,'metal',Math.atan2(-v,u));
  const a=u*Math.cos(angle)-v*Math.sin(angle),b=v*Math.cos(angle)+u*Math.sin(angle);
  const at=(r,y)=>[hinge[0]+a*r,h+y,hinge[1]+b*r];
  const yaw=Math.atan2(-b,a);
  for(const r of [0,hand*span])block(...at(r,0),.046,height,.038,trim,'metal',yaw);
  for(const y of [0,height-.044])block(...at(hand*span/2,y),span,.044,.039,trim,'metal',yaw);
  const l=Math.min(0,hand*span),r=l+span;
  quad('yueGuard',[at(l,0),at(r,0),at(r,height),at(l,height)],'#98c2b2');
}

// Posts and fascias return to the east half of each curved balcony.
// End the canopy well short of the common stair and the private rail.
function patio({block,quad,ground,walls},s){
  const timber=s.source===5465;
  const l=1.897,r=s.bow-.192,w=r-l,m=(r+l)/2;
  const shade=timber?wood:'#466178',edge=timber?'#583426':'#31465a';
  const back=s.sill-1.422,front=s.sill+(timber?1.49:1.37),y=timber?2.084:2.39;
  const start=l-.096,stop=r+.096,end=front-.084;
  // The downhill face can expose the whole storey below the windows.
  // Carry the private terrace into the bank, including its two returns.
  const foot=[start,m,stop].flatMap(u=>[back,s.sill,end].map(v=>ground(...yuePoint(s,u,v))-s.base));
  const base=Math.min(...foot)-.32,d=end-back;
  block(m,base,end-d/2,stop-start,-base,d,'#dbd6ca');
  block(m,0,end-d/2,stop-start+.07,.063,d+.068,'#beb6a7');
  for(const u of [start,stop]){
    const v=s.sill-1.39*(u/s.bow)**2;
    walls.push([...yuePoint(s,u,v),...yuePoint(s,u,end)]);
  }
  walls.push([...yuePoint(s,start,end),...yuePoint(s,stop,end)]);
  for(const u of [l,r]){
    block(u,.063,front-.209,.106,y+.068,.114,shade);
    block(u,y,(front+back)/2,.112,.131,front-back,shade);
    block(u,.063,end-d/2,.089,.837,d,'#bfb6a5');
    block(u,.9,end-d/2,.123,.053,d,edge);
  }
  block(m,y-.088,front-.209,w+.267,.136,.132,edge);
  block(m,.063,front-.209,w,.435,.105,'#c5bba8');
  block(m,.91,front-.209,w,.052,.105,edge);
  for(let j=1;j<21;j++)block(l+j*w/21,.498,front-.209,.054,.412,.058,shade);
  if(timber){
    // The wood frame is visible past the white lattice looking west.
    for(let j=0;j<11;j++)block(l+j*w/10,y+.129,(back+front)/2,.103,.087,front-back+.16,wood);
    for(let i=0;i<4;i++)block(m,y-.161-.126*i,front-.16,w+.09,.027,.034,wood);
  }else{
    const p=(u,v)=>[u,y+.132+.159*(front-v)/(front-back),v];
    const cover=[p(l-.13,front),p(r+.13,front),p(r+.13,back),p(l-.13,back)];
    quad('white',cover,shade);
    quad('white',cover.map(([x,h,z])=>[x,h-.026,z]).reverse(),edge);
    block(m,y-.034,front,w+.274,.17,.054,shade);
    block(m,y-.049,front+.017,w+.273,.023,.05,'#a4a69b');
    for(const [u,side] of [[l-.13,-1],[r+.13,1]]){
      const ends=[p(u,front),p(u,back),[u,y,back],[u,y,front]];
      quad('white',side>0?ends.reverse():ends,edge);
    }
  }
}

export function southWindows(local,s,compact){
  // The projecting window above the blue awning is visible from the
  // street. Further openings under the trees are estimates.
  const side=s.source===5455||s.index%3===0?1:-1;
  const floor=s.source===5455?1:1+(s.index*3)%4;
  casement(local,s,compact,side,floor);
  if(s.source===5455||s.source===5465)patio(local,s);
}
