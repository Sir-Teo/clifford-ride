// The two islands under the north gate of 学院路 and the lanes beside them.
// Plan read from ground projections of 09004800011705030929547629B and
// …930003149B (3 May 2017), with the 2022 circles for the tree and banner.
// The painted centre line runs at x 240.3, against the west kerb of the
// booth island. See docs/street-view-school.md.
import {clippedHedge} from './street-hedge.js';
import {looseStrip,tones} from './loose-planting.js';
import {schoolVerge} from './college-road.js';

export const gate={
  booth:242.8,wide:1.74,long:1.47,kiosk:236.35,banner:[240.3,231.9],
  island:[240.25,244.95],from:-523.6,to:-505.8,tree:[241.15,-521.9]
};
// [z, west edge, east edge] of the booth island, north to south. Brick
// paving as far as −513.7, then the planted bed.
const plan=[[-523.6,241.9,242.7],[-523.3,241.1,243.5],[-522.6,240.5,244.3],[-521.6,240.27,244.85],[-520.5,240.25,244.95],
  [-513.7,240.25,244.95],[-511.5,240.26,244.75],[-509.2,240.3,244.25],[-507.4,240.42,243.65],[-506.4,240.75,243.1],[-505.9,241.35,242.5]];
const small=[[-520.3,236.2,236.5],[-520,235.95,236.75],[-513.2,235.95,236.75],[-512.9,236.2,236.5]];

export function gateIsland(W){
  if(!schoolVerge(W.roads))return;
  const {ground,buf,lin,cyl,box,solid,beam,V,walls}=W,up=[0,1,0];
  const amber=lin('#dca33a'),coal=lin('#34353a'),brick=lin('#a89a86'),road=.15,top=.3;
  const p=(x,z,h)=>[x,ground(x,z)+h,z];
  function kerbs(rows,striped){
    for(let i=1;i<rows.length;i++){
      const [a,l,r]=rows[i-1],[b,L,R]=rows[i],n=Math.max(1,Math.round((b-a)/.5));
      for(let k=0;k<n;k++){
        const t=k/n,T=(k+1)/n,z=a+(b-a)*t,Z=a+(b-a)*T;
        for(const [u,v,s] of [[l,L,-1],[r,R,1]]){
          const x=u+(v-u)*t,X=u+(v-u)*T,len=Math.hypot(X-x,Z-z),N=[s*(Z-z)/len,0,-s*(X-x)/len];
          const B=buf('kerb',x,z),c=striped(z,s)?(Math.round(z*2)%2?amber:coal):lin('#a9a597');
          const q=[p(x,z,road-.03),p(x,z,top),p(X,Z,top),p(X,Z,road-.03)],uv=[[0,0],[0,.14],[len,.14],[len,0]];
          B.quad(...(s>0?q.reverse():q),N,s>0?uv.reverse():uv,c);
          const inx=-s*.16,t2=[p(x,z,top),p(x+inx,z,top),p(X+inx,Z,top),p(X,Z,top)];
          B.quad(...(s>0?t2:t2.reverse()),up,[[0,0],[.16,0],[.16,len],[0,len]],c);
          walls.push([x,z,X,Z]);
        }
      }
    }
  }
  function floor(rows,a,b){
    const B=buf('westPaver',rows[0][1],a);
    for(let i=1;i<rows.length;i++){
      const [z,l,r]=rows[i-1],[Z,L,R]=rows[i];
      if(z<a-.01||Z>b+.01)continue;
      const n=Math.max(1,Math.round((Z-z)/2));
      for(let k=0;k<n;k++){
        const f=(u,v,t)=>u+(v-u)*t,t=k/n,T=(k+1)/n,q=[[f(l,L,t)+.12,f(z,Z,t)],[f(l,L,T)+.12,f(z,Z,T)],[f(r,R,T)-.12,f(z,Z,T)],[f(r,R,t)-.12,f(z,Z,t)]];
        B.quad(...q.map(([x,v])=>p(x,v,top-.006)),up,q.map(([x,v])=>[x*1.38,v*1.38]),brick);
      }
    }
  }
  kerbs(plan,(z,s)=>z>-513.8||z<-520.6);kerbs(small,()=>true);
  floor(plan,-523.6,-513.7);floor(small,-520.3,-512.9);
  // Lime border clipped to the kerb, filled level with dark red shrubs.
  const at=(j,z)=>{
    let i=1;while(i<plan.length-1&&plan[i][0]<z)i++;
    const a=plan[i-1],b=plan[i];return a[j]+(b[j]-a[j])*Math.max(0,Math.min(1,(z-a[0])/(b[0]-a[0])));
  };
  const lime=[.43,.6,.13],wine=[.3,.09,.14];
  clippedHedge(W,z=>at(1,z)+.44,-513.6,-506.1,.62,.6,lime,.2);
  clippedHedge(W,z=>at(2,z)-.44,-513.6,-506.1,.62,.6,lime,.2);
  for(const [u,w] of [[.3,1.5],[.7,1.5]])
    clippedHedge(W,z=>{const l=at(1,z)+.6,r=at(2,z)-.6;return l+(r-l)*u},-513.6,-506.9,w,.55,wine,.2);
  clippedHedge(W,()=>241.9,-506.8,-506.05,1.3,.58,lime,.2);
  for(const j of [1,2]){
    const s=j>1?1:-1;
    looseStrip(W,t=>{const z=-513.5+t,x=at(j,z)-s*.2;return [x,ground(x,z)+.5,z]},7.3,[s,0],{h:.3,w:.36,tone:[.4,.55,.12],seed:520+j});
  }
  // Loose dark red shoots over the clipped fill.
  for(const u of [.2,.4,.6,.8]){
    const mid=z=>{const l=at(1,z)+.6,r=at(2,z)-.6;return l+(r-l)*u};
    looseStrip(W,t=>{const z=-513.4+t,x=mid(z);return [x,ground(x,z)+.6,z]},6.3,[u<.5?-1:1,0],{h:.26,w:.5,tone:[.17,.06,.085],seed:530+Math.round(u*10)});
  }
  // The straight arrow in the west lane, level with the one beside it.
  const paint=buf('paint',234.6,-527),h=W.roadY(5)+.016,spot=(x,z)=>[x,ground(x,z)+h,z],white=[1,1,1];
  const face=(...q)=>paint.quad(...q.map(a=>spot(...a)),up,[[0,0],[0,1],[1,1],[1,0]],white);
  for(let i=0;i<3;i++)face([234.49,-529.1+.57*i],[234.49,-528.53+.57*i],[234.71,-528.53+.57*i],[234.71,-529.1+.57*i]);
  face([234.2,-527.4],[234.59,-526.3],[234.61,-526.3],[235,-527.4]);
  solid(242.1,-510,3.2,6.6);
  // Low planting round the small evergreen at the north tip.
  clippedHedge(W,()=>241.9,-523.1,-520.9,2.3,.5,[.34,.47,.16],.2);
  // White plate-reading cameras on thin posts, aimed at the two lanes.
  for(const [x,z,turn] of [[236.35,-512.95,.25],[244.5,-514,-.3],[236.35,-520.1,Math.PI-.25]]){
    const y=ground(x,z)+.28;
    cyl('metal',x,y,z,.035,1.4,'#63676a',8);
    box('metal',x,y+1.38,z,.1,.05,.1,'#63676a');
    box('white',x,y+1.43,z+.05,.14,.14,.56,'#ecebe4',turn);
    box('metal',x,y+1.57,z+.05,.17,.015,.62,'#d3d4ce',turn);
    solid(x,z,.14,.14);
  }
  // Beside the west column: a banded post and a cast block, then the
  // painted stretch of the villa kerb under the canopy.
  {
    const h=ground(232.9,-513.5)+.15,g=ground(233.2,-514.3)+.15;
    for(let i=0;i<5;i++)cyl('metal',232.9,h+i*.12,-513.5,.055,.12,i%2?'#26282b':'#d8a62c',7);
    for(const [y,w,c] of [[0,.44,'#33353a'],[.14,.42,'#d8a62c'],[.25,.34,'#33353a'],[.35,.32,'#d8a62c']])box('plain',233.2,g+y,-514.3,w,y===0?.14:.11,w,c);
    solid(232.9,-513.5,.14,.14);solid(233.2,-514.3,.44,.44);
    for(let i=0;i<3;i++)box('kerb',232.73,ground(232.73,-517)+.13,-516.9-1.9*i,.16,.11,1.8,'#d3a031');
  }
  // Yellow height boards on the two south columns.
  for(const x of [236.35,241])box('metal',x,ground(x,-513.84)+1.7,-513.83,.24,.72,.02,'#d8c04a');
  // Concrete lanes on the school side, flush with the carriageway.
  const C=buf('lane',248,-516),tone=lin('#b9b4a6'),lip=z=>240.4-.4*(z+590.3)/194.5+5.36;
  for(let z=-529;z<-504;z+=2.5)for(let k=0;k<2;k++){
    const Z=Math.min(-504,z+2.5),x=v=>k?248:lip(v),X=v=>k?250.3:248,t=tone.map(v=>v*(.97+.05*Math.sin(z*2.3+k)));
    C.quad(p(x(z),z,.147),p(x(Z),Z,.147),p(X(Z),Z,.147),p(X(z),z,.147),up,[[x(z),z],[x(Z),Z],[X(Z),Z],[X(z),z]].map(([a,b])=>[a*.175,b*.175]),t);
  }
  // Blue board on two feet for cars without a card. Its second line is too
  // small to read and is drawn as a bar.
  {
    const x=248.45,z=-504.7,y=ground(x,z)+.15,yaw=-.834,c=Math.cos(yaw),n=Math.sin(yaw);
    for(const s of [-1,1]){
      const X=x+c*s*.27,Z=z-n*s*.27;
      box('metal',X,y,Z,.03,.99,.03,'#dcdcd4');beam('metal',V(X-n*.16,y+.02,Z-c*.16),V(X+n*.16,y+.02,Z+c*.16),.04,.04,'#c9c6bb');
    }
    W.sign('',x+n*.02,y+.77,z+c*.02,yaw,.52,.45,{streetPlate:true,pixelsPerMetre:170,glow:.05,draw(g,w,h){
      g.fillStyle='#1f62b0';g.fillRect(0,0,w,h);g.fillStyle='#eef2f2';g.font='bold '+h*.22+'px "Noto Sans CJK SC",sans-serif';
      g.textAlign='center';g.textBaseline='middle';g.fillText('临时登记车辆',w/2,h*.22);g.fillRect(w*.08,h*.42,w*.84,h*.11);
      g.fillRect(w*.3,h*.72,w*.58,h*.09);g.beginPath();g.moveTo(w*.12,h*.765);g.lineTo(w*.34,h*.63);g.lineTo(w*.34,h*.9);g.fill();
    }});
    solid(x,z,.46,.46);
  }
  // A rope of cones leads from the board to the gate lanes, two stand alone.
  // All stand up to 4 m east of their real place, clear of the
  // bus path, and 6 m north, short of the bed.
  let prev;
  for(const [x,z] of [[248.6,-505.8],[248.6,-508.3],[248.7,-510.9],[249.2,-513.4]]){
    const y=ground(x,z)+.15;
    box('kerb',x,y-.02,z,.36,.05,.36,'#26282c');
    for(let i=0;i<5;i++)cyl('kerb',x,y+.03+i*.13,z,.13-.022*i,.13,i%2?'#e6e5dc':'#232b3c',8);
    solid(x,z,.3,.3);
    if(prev&&z>-511)beam('plain',V(...prev),V(x,y+.56,z),.03,.03,'#c95a50');
    prev=[x,y+.56,z];
  }
}
