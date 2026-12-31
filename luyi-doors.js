// 绿怡居 street entrances, based on the Jiwu views in docs/luyi-site.md.
// All offsets refer to the threshold of one clockwise wall bay.
import {tenthCourt} from './luyi-courts.js';
import {firstCourt,pairWalk} from './luyi-one.js';
import {nineCourt} from './luyi-nine.js';

export function luyiDoors(tops,{ground,box,buf}){
  const uv=[[0,0],[1,0],[1,1],[0,1]],stone='#e8e5da';
  for(const t of tops){
    const e=t.luyi?.door;
    if(!e||t.luyi.type!=='row')continue;
    const {x,z,dx,dz,nx,nz,depth,run,grade,y,low,steps}=e;
    const doorPoint=(s,h,d)=>[x+dx*s+nx*d,y+h,z+dz*s+nz*d];
    const gate=tenthCourt(t.luyi,ground)||nineCourt(t.luyi,ground)||firstCourt(t.luyi,ground);
    const k=gate?.scale||1,short=gate?.short;
    const outside=gate?.north||gate?.moved;
    const point=outside?(s,h,d)=>[gate.x+k*(dx*s+nx*(d-front)),gate.y+k*h,gate.z+k*(dz*s+nz*(d-front))]:doorPoint;
    const angle=Math.atan2(-dz,dx),n=[nx,0,nz],front=short?.56:run-.05;
    const block=(s,h,d,w,H,D,c,m='plain')=>box(m,...point(s,h,d),w*k,H*k,D*k,c,angle);
    const door=(s,h,d,w,H,D,c,m='plain')=>box(m,...doorPoint(s,h,d),w,H,D,c,angle);
    const plain=buf('plain',x,z),glass=buf('lobbyGlass',x,z);
    const pale=[.84,.82,.76],shade=[.42,.39,.34],green=[.18,.33,.31];
    for(let i=0;i<steps;i++){
      const d=short?.66-.138*i:run-.26*i,h=grade+(y-grade)*(i+1)/steps;
      door(0,low-y-.16,d/2,short?1.76:2.17,h-low+.16,d,i===steps-1?stone:'#a69c8d');
    }
    // Deep square piers to either side of a recessed glazed door.
    door(0,0,.06,1.55,2.12,.13,'#37524c','lobbyGlass');
    door(0,0,.142,.06,2.12,.055,'#302e2a','metal');
    for(const side of [-1,1])
      door(side*.11,.86,.172,.038,.45,.105,'#ac9063','metal');
    if(gate?.scale){
      pairWalk(buf('pave',x,z),gate,ground);
      if(gate.partner)continue;
    }
    for(const side of [-1,1]){
      const base=outside?-.36:low-y-.08;
      block(side*.91,base,front/2,.39,2.87-base,front,stone);
      block(side*.91,1.97,front/2,.46,.1,front+.05,'#f1eee4');
    }
    block(0,2.01,front/2,1.46,.15,front,stone);
    block(0,2.16,front/2-.08,1.46,.72,front-.16,'#d0cabb');
    block(0,2.86,front/2,2.28,.125,front+.06,'#f6f2e9');

    // Eight stone voussoirs above a fanlight. The outer ends follow
    // the ellipse, the inner ends stop at the glass.
    const arch=(j,r,d)=>point(Math.cos(j*Math.PI/8)*r,2.16+Math.sin(j*Math.PI/8)*r*.93,d);
    for(let j=0;j<8;j++)
      plain.quad(arch(j,.61,front+.012),arch(j,.73,front+.012),
        arch(j+1,.73,front+.012),arch(j+1,.61,front+.012),n,uv,pale);
    // One fanlight. Sample the upper wash of lobbyLight above the doors
    // so the night texture doesn't repeat a whole lobby in every strip.
    const pane=glass.nv;
    for(let j=0;j<=8;j++){
      const a=j*Math.PI/8;
      glass.v(...arch(j,.632,front-.055),...n,.5+.3*Math.cos(a),.85+.14*Math.sin(a),...green);
      if(j>1)glass.tri(pane,pane+j-1,pane+j);
    }

    const tile=buf('tile',x,z);
    for(const side of [-1,1]){
      const roof=[point(side*1.12,2.98,front+.05),point(0,3.59,front+.05),point(0,3.59,0),point(side*1.12,2.98,0)];
      tile.quad(...(side>0?roof.reverse():roof),[dx*side*.478,.878,dz*side*.478],
        [[0,0],[.86,0],[.86,run/1.65],[0,run/1.65]],[1,.93,.85]);
    }
    for(const [w,h,d,c] of [[1.12,.61,front,pale],[.84,.47,front+.015,shade],[.74,.42,front+.03,pale]]){
      const k=plain.nv;
      for(const [s,H] of [[-w,0],[w,0],[0,h]])
        plain.v(...point(s,2.98+H,d),...n,s/3,H/3,...c);
      plain.tri(k,k+1,k+2);
    }
    if(gate?.scale)continue;
    const pad=buf('pave',x,z),count=Math.ceil((depth-run)/1.1);
    const path=gate?.path||e.walk||Array.from({length:count+1},(_,i)=>
      [0,run-.08+(depth-run+.08)*i/count,.94]);
    const foot=([s,d,w,kerb],side)=>{
      const q=doorPoint(s+side*w,0,d);
      // Fit both corners to the running edge even on a bend.
      if(kerb)q[2]=kerb(q[0])+.1;
      q[1]=ground(q[0],q[2])+(kerb?.14:.055);
      return q;
    };
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],corners=[foot(a,1),foot(a,-1),foot(b,-1),foot(b,1)];
      pad.quad(...corners,[0,1,0],corners.map(([u,,v])=>[u*.6,v*.6]),[.8,.78,.73]);
    }
  }
}
