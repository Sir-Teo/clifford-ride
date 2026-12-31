// The shop terrace opposite 9–10座, from the May 2017 street views.
// shopPoint measures east along the row, so screen-right is decreasing u.
import {shopPoint,shopRoof,shopWidth as L,yaw,depth} from './yihu-shops-plan.js';
import {shopCourt} from './yihu-shops-court.js';

const cream='#eeeae0',black='#272323',rim='#75584a',brass='#b19a61';
const uv=[[0,0],[1,0],[1,1],[0,1]];
const piers=[0,4.35,8.57,13.22,17.61,22.15,26.03,29.65,L];
const N=[Math.sin(yaw),0,Math.cos(yaw)];
// The photos show a framed food poster. Draw the large shapes and omit
// the unreadable menu, prices and phone number.
function board(g,w,h){
  g.scale(w/120,h/230);
  for(const [y,c] of [[17,'#c13721'],[35,'#c88b39'],[186,'#b53825'],[203,'#e3ac5c']]){
    g.fillStyle=c;g.fillRect(13,y,94,10);
  }
  g.fillStyle='#d58c3b';g.beginPath();g.arc(64,113,52,0,Math.PI*2);g.fill();
  g.fillStyle='#efbf66';g.beginPath();g.arc(64,113,47,0,Math.PI*2);g.fill();
  for(let i=0;i<22;i++){
    const a=i*2.4,d=Math.sqrt(i)*9;
    g.fillStyle=i%3?'#a23722':'#59632a';g.beginPath();
    g.arc(64+d*Math.sin(a),113+d*Math.cos(a),i%3?6:3,0,Math.PI*2);g.fill();
  }
}
function star(g,w,h){
  g.scale(w,h);
  g.fillStyle='#cd2316';g.font='900 .64px sans-serif';
  g.fillText('A',.5,.42);
  g.beginPath();
  for(let i=0;i<10;i++){
    const t=i*Math.PI/5,d=i%2?.031:.08;
    g.lineTo(.5+d*.57*Math.sin(t),.436-d*Math.cos(t));
  }
  g.fillStyle='#faf3df';g.fill();
  g.font='bold .148px sans-serif';g.fillStyle=w<h*1.15?'#e0edf3':'#518bc0';
  g.fillText('MEGA PIE',.5,.822);
}
function wine(g,w,h){
  g.scale(w/400,h/200);
  g.fillStyle='#cfac50';g.font='bold 40px Georgia,serif';
  g.fillText('TERREL',200,59);
  g.fillRect(114,83,172,1.7);
  g.font='36px sans-serif';g.fillText('德诺酒庄',200,118);
  for(let j=-3;j<=3;j++){
    const x=200+j*14,y=18+Math.abs(j)*2;
    g.beginPath();g.ellipse(x,y,6,12,-.15,0,2*Math.PI);g.fill();
    g.fillRect(x-1,y+9,2,7);
  }
  g.fillStyle='#d3c9af';g.textAlign='left';
  g.font='16px sans-serif';g.fillText('品牌体验馆',84,161);
  g.font='13px Georgia,serif';g.fillText('Wine Bar And Bistro',84,181);
}
function row(W,compact){
  const roof=shopRoof(W.ground),top=roof.top,wall=roof.lo;
  W.tops.push(roof);
  for(const [i,p] of roof.p.entries())W.walls.push([...p,...roof.p[(i+1)%4]]);
  const at=(u,y,v)=>{const [x,z]=shopPoint(u,v);return [x,y,z]};
  // All tiled parts of this row share one cell. The standard 3 m box
  // repeat would stretch an eight-tile sheet to 375 mm per tile.
  const tile=W.buf('schoolTile',562,927),start=tile.nv;
  const part=(u,y,v,w,h,d,col=cream,m='schoolTile')=>W.box(m,...at(u,y,v),w,h,d,col,yaw);
  const trim=(u,y,v,w,h,d,col=black)=>part(u,y,v,w,h,d,col,'metal');
  const label=(text,u,y,v,w,h,o)=>W.sign(text,...at(u,y,v),yaw,w,h,{pixelsPerMetre:compact?68:119,...o});
  // Crossed strips for the thin rooftop uprights. Keep the horizontal
  // rails solid and the gaps between the bars open to the sky.
  const bars=W.buf('metal',562,927),dark=W.lin(black);
  const side=[-N[2],0,N[0]];
  function upright(u){
    const p=(j,k,h)=>at(u+j*.013,top+h,-.19+k*.013);
    bars.quad(p(-1,0,0),p(-1,0,.861),p(1,0,.861),p(1,0,0),N,uv,dark);
    bars.quad(p(0,-1,0),p(0,1,0),p(0,1,.861),p(0,-1,.861),side,uv,dark);
  }
  // Recess the shop windows behind the plaster returns. Continuous level
  // cornice, with a raised centre over the two rectangular clerestories.
  part(L/2,wall,-depth/2-.133,L,top-wall-.32,depth-.266);
  part(L/2,top-.35,-depth/2,L,.084,depth,'#867c69','plain');
  part(L/2,top-.294,-depth+.105,L,.303,.21);
  for(const u of [.103,L-.103])part(u,top-.32,-depth/2,.206,.32,depth-.34);
  for(const [l,r,high] of [[0,8.57,0],[8.57,13.22,.26],[13.22,22.15,.74],[22.15,26.03,.26],[26.03,L,0]]){
    const u=(l+r)/2,w=r-l;
    part(u,top-1.06,-.107,w,1.06+high,.558);
    part(u,top+high-.096,-.12,w+.066,.11,.748);
    part(u,top+high-.192,.164,w,.084,.138,'#d4cdbf');
    if(high>.5)continue;
    if(high>0){part(u,top-.622,.205,w,.101,.14);continue}
    for(let i=0;i<=Math.ceil(w/.153);i++)upright(l+i*w/Math.ceil(w/.153));
    for(const v of [.19,.812])trim(u,top+v,-.19,w,.044,.038);
  }
  const B=W.buf('plain',562,927);
  // Small painted flowers and paired trees on the two piers flanking
  // the rectangular high windows. Keep the motifs below the lamps.
  function garden(u,trees){
    const y=W.ground(...shopPoint(u,0))+.294;
    function stroke(a,h,w,H,c,d=.21){
      const p=(x,z)=>at(u+x,y+z,d);
      B.quad(p(a+w,h),p(a-w,h),p(a-w,h+H),p(a+w,h+H),N,uv,W.lin(c));
    }
    const count=trees?2:4;
    for(let i=0;i<count;i++){
      const a=.384*((i+.5)/count-.5),h=1.21+[.04,.26,.18,.39][i];
      stroke(a,.814,.012,h-.814,trees?'#866638':'#538645');
      if(trees){
        stroke(a,h-.055,.086,.112,'#558661',.214);
        stroke(a,h-.085,.052,.03,'#558661',.214);
        stroke(a,h+.057,.052,.039,'#558661',.214);
        stroke(a,h-.039,.063,.08,'#a5c49a',.218);
      }else{
        for(let j=0;j<5;j++){
          const t=j*Math.PI*.4;
          stroke(a+.034*Math.sin(t),h+.034*Math.cos(t)-.018,.018,.036,
            i===2?'#db9435':'#bf6268',.214);
        }
        stroke(a,h-.016,.016,.032,'#edc66b',.218);
      }
    }
  }
  garden(piers[3],false);garden(piers[5],true);
  for(const [i,u] of piers.entries()){
    const v=i===0?.204:i===8?L-.204:u;
    part(v,wall,-.129,.436,top-wall,.646);
    part(v,top-3.82,.18,.451,.071,.083,'#c6bfb2');
    // A thin dark band below the lantern cap separates the upper light.
    const x=top-3.08;
    trim(v,x-.366,.26,.092,.72,.146);
    trim(v,x-.242,.361,.199,.059,.206);
    part(v,x-.183,.361,.166,.38,.16,'#f8d89d','shoreLens');
    for(const s of [-1,1])trim(v+s*.08,x-.18,.447,.024,.384,.024);
    trim(v,x+.098,.446,.174,.021,.024);
    trim(v,x+.199,.36,.218,.061,.217);
    for(const [h,r,R] of [[.257,.141,.03],[-.396,.03,.135]])
      W.cyl('metal',...at(v,x+h,.366),r,.155,black,4,R);
    if([2,6,7,8].includes(i))label(String(i+33-Number(i>2)),v,x+.774,.211,.31,.223,{fg:'#5e411d',serif:true,glow:.1});
    if(!i)continue;
    const l=piers[i-1]+(i===1?.422:.214),r=u-(i===8?.422:.214),mid=(l+r)/2,w=r-l;
    const y=W.ground(...shopPoint(mid,0))+.294,head=top-2.91;
    const colour=i===7?'#cac6b9':i<=2?'#362725':'#2a3131';
    part(mid,wall,-.095,w,y-wall,.498,'#796456','plain');
    part(mid,y,-.152,w,head-y,.148,'#24221f','plain');
    // The dark mullions and waist rails are in front of the reflections.
    const facade=i===7?'#889389':i===8?'#595c53':i<=2?'#57595a':'#466260';
    for(let j=0;j<4;j++){
      const v=l+w*(j+.5)/4;
      // Each dark pane sits behind its frame and shares the metal batch.
      // A diagonal wash across the bay catches the brighter upper sky.
      const p=(a,h)=>at(v+a,h,-.0475),half=w/8-.022;
      bars.quad(p(half,y),p(-half,y),p(-half,head-.026),p(half,head-.026),N,
        uv,W.lin(facade),undefined,[.47,.47,.94+.14*j,1.08+.14*j]);
      trim(l+w*j/4,y,.001,.043,head-y,.064,colour);
      if(i===4||i===5){
        // Light leaves and flower decals at staggered heights.
        const x=1.1+.37*Math.cos(j*5+i);
        for(let k=0;k<5;k++){
          const t=k*2*Math.PI/5;
          const p=(a,b)=>at(v+.063*Math.sin(t)+a,y+x+.063*Math.cos(t)+b,-.028);
          B.quad(p(.033,0),p(0,-.034),p(-.033,0),p(0,.034),N,uv,W.lin('#e1ddc9'));
        }
      }
    }
    for(const h of [y,head-.064])trim(mid,h,0,w,.067,.072,colour);
    if(i===2||i===3||i===7||i===8){
      for(const s of [-1,1]){
        const handle=mid+s*.098;
        trim(handle,y+.917,.046,.036,.468,.043,brass);
        for(const h of [.943,1.333])trim(handle,y+h,-.01,.026,.026,.08,brass);
      }
      part(mid,y-.069,.222,w*.598,.051,.712,i===3?'#851d14':'#433a33','plain');
    }else trim(mid,y+.421,0,w,.032,.047,colour);
    if(i===3||i===6){
      // Tile spandrel over a segmental arch. Two straight shoulders frame
      // the curved insert. Use the same parametric edge for both colours.
      const base=head+.392,R=w*.269;
      part(mid,head,-.108,w,1.928,.101,'#42332d','plain');
      for(let j=-1;j<=1;j++)trim(mid+j*w*.24,head,-.044,.036,.968,.042,rim);
      trim(mid,base-.026,-.037,w,.04,.039,rim);
      // One flat span per shoulder. Carry the ceramic grid across
      // the arch and close the dark underside back to the transom.
      const p=(t,dy,v=.116)=>at(mid-t,base+dy,v);
      const n=compact?10:18,t=j=>j<0?-w/2:j>n?w/2:R*(2*j/n-1);
      const f=t=>.498*Math.max(0,1-(t/R)**2);
      const white=W.lin(cream),wood=W.lin(rim),H=top-1.06-base;
      for(let j=-1;j<=n;j++){
        const a=t(j),b=t(j+1),A=f(a),D=f(b),slope=(D-A)/(b-a);
        tile.quad(p(a,A),p(b,D),p(b,H),p(a,H),N,
          [[a/3,A/3],[b/3,D/3],[b/3,H/3],[a/3,H/3]],white);
        const bevel=.052/.174,d=Math.hypot(1,slope,bevel);
        B.quad(p(a,A-.052,-.058),p(b,D-.052,-.058),p(b,D),p(a,A),
          [(slope*N[2]+bevel*N[0])/d,-1/d,(bevel*N[2]-slope*N[0])/d],uv,wood);
      }
      if(i===6)trim(mid,head-.145,.045,w*.753,.051,.016,'#b82d1e');
    }else if(i===4||i===5){
      part(mid,head,-.079,w,.582,.334);
      part(mid,head+.581,-.141,w,1.46,.122,'#503432','plain');
      for(let j=1;j<5;j++)trim(l+w*j/5,head+.575,-.043,.034,1.444,.089,rim);
      trim(mid,head+1.19,-.061,w,.04,.088,rim);
    }else{
      part(mid,head,-.048,w,1.984,.351,i===7?cream:i===8?'#26242a':'#493334',i===7?'schoolTile':'plain');
      if(i===7){
        label('Knowing Café',mid,head+.559,.169,w*.89,.434,{serif:true,fg:'#352720',glow:.34});
        trim(mid,head+.352,.167,w*.79,.029,.047,'#352720');
      }
      if(i===8){
        label('',mid,head+.937,.16,w,1.836,{bg:'#26242a',draw:star});
        trim(mid-w*.36,y+.087,.057,.874,1.969,.112,'#c2b9a3');
        label('',mid-w*.36,y+1.067,.129,.799,1.89,{bg:'#392727',draw:board});
        // Circular projecting blade between the café and its neighbour.
        trim(l-.201,head+.668,.483,.106,.061,.667);
        const [x,z]=shopPoint(l-.201,.812);
        const point=(r,j,d)=>at(l-.201+d,head+.405+r*Math.sin(j*Math.PI/10),.812+r*Math.cos(j*Math.PI/10));
        // Pale metal housing around two blue faces. Share the ring
        // vertices within each face and keep the A and small caption.
        for(const s of [-1,1]){
          const n=[-s*N[2],0,s*N[0]],c=W.lin('#22589a');
          const centre=B.v(x+n[0]*.081,head+.405,z+n[2]*.081,...n,0,0,...c);
          for(let j=0;j<20;j++){
            B.v(...point(.346,j,.081*s),...n,0,0,...c);
            const a=centre+1+j,b=centre+1+(j+1)%20;
            if(s<0)B.tri(centre,b,a);
            else B.tri(centre,a,b);
          }
          W.sign('',x+.086*n[0],head+.405,z+.086*n[2],yaw-s*Math.PI/2,.484,.455,
            {draw:star,pixelsPerMetre:88});
        }
        for(let j=0;j<20;j++){
          const a=(j+.5)*Math.PI/10,k=Math.cos(a);
          const end=(i,s)=>point(.346,i,.081*s);
          W.buf('metal',x,z).quad(end(j,1),end(j,-1),end(j+1,-1),end(j+1,1),
            [k*N[0],Math.sin(a),k*N[2]],uv,W.lin('#c2bfb4'));
        }
      }
      if(i===2){
        // The dark panel closes the slats at the rear. The cornice
        // overlaps their tops. Keep the front, returns and bottom edge.
        const slat=W.lin('#2d2626'),left=side.map(t=>-t),down=[0,-1,0];
        for(let k=0;k<38;k++){
          const u=l+.06+k*(w-.12)/37;
          const p=(s,d,h)=>at(u+s*.0155,head+h,d);
          const a=p(1,.166,0),b=p(-1,.166,0),c=p(-1,.122,0),d=p(1,.122,0);
          const A=p(1,.166,1.86),B=p(-1,.166,1.86),C=p(-1,.122,1.86),D=p(1,.122,1.86);
          bars.quad(a,b,B,A,N,uv,slat);
          bars.quad(b,c,C,B,left,uv,slat);
          bars.quad(d,a,A,D,side,uv,slat);
          bars.quad(d,c,b,a,down,uv,slat);
        }
        label('',mid,head+.994,.191,w*.974,1.876,{draw:wine});
      }
      if(i===1)for(let j=-1;j<=1;j++){
        const v=mid+j*.838;
        part(v,head+.38,.173,.68,1.224,.048,['#c09d66','#d6c6af','#904438'][j+1],'plain');
        trim(v,head+.54,.222,.183,.622,.038);
        trim(v,head+1.16,.222,.081,.257,.04);
        trim(v,head+.679,.246,.158,.235,.025,'#c3a873');
      }
    }
  }
  if(tile.U)for(let j=start*2;j<tile.nv*2;j++)tile.U[j]*=6;
}
export function yihuShops(W,compact){
  row(W,compact);
  return shopCourt(W,compact);
}
