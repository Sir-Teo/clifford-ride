// Paired vehicle heads, hooded LED faces and the low blue parking signs
// in the January 2021 and December 2022 images of 福华路.
import {MeshStandardMaterial} from './lib/three.module.min.js';

export const masts=[
  // pole, facing yaw, controlled axis, distance along bracket
  [588.32,-914.24,Math.PI/2,0,[4.48,7.92]],
  [624.86,-892.66,-Math.PI/2,0,[4.14,7.31]],
  [609.59,-916.24,0,1,[-2.76,.48,8.32,11.35]],
  [588.47,-892.44,Math.PI,1,[3.1,6.21]]
];

// The four south-facing heads above the island have pale edging. Keep
// that metal separate from the three switchable lenses on each head.
function reflectors(W,x,z,at,offsets){
  // A light return on the matte border keeps it readable from the
  // junction after dark without making it change with the signal phase.
  const b=W.buf('white',x,z),tint=[1.67,1.68,1.56];
  for(const u of offsets){
    const corners=(w,h)=>[[-w,-h],[w,-h],[w,h],[-w,h]].map(([a,d])=>
      b.v(...at(a-u,6.206+d,.427),0,0,1,0,0,...tint));
    const out=corners(.265,.698),inside=corners(.23,.66);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      b.tri(out[i],out[j],inside[j],inside[j],inside[i],out[i]);
    }
  }
}

// View past the P sign, Baidu 26 January 2021. The small post stands
// entirely inside the raised island, which already has a closed wall.
export function restriction({ground,cyl,box,buf,lin,sign},x=608.97,z=-916.14,corner=false){
  const y=ground(x,z)+(corner?.079:.347);
  cyl('metal',x,y-.08,z,.037,2.23,'#a4a99f',8);
  box('metal',x,y+1.243,z+.053,.79,.397,.041,'#afb4ae');
  const back=buf('metal',x,z),tint=lin('#a5a8a2');
  const k=back.v(x,y+2.059,z+.064,0,0,-1,0,0,...tint);
  for(let i=0;i<20;i++){
    const a=i*Math.PI/10;
    back.v(x+.397*Math.cos(a),y+2.059+.397*Math.sin(a),z+.064,0,0,-1,0,0,...tint);
    back.tri(k,k+1+(i+1)%20,k+1+i);
  }
  sign('',x,y+1.849,z+.079,0,.8,1.22,{glow:.16,streetPlate:true,pixelsPerMetre:148,draw(g,w,h){
    g.scale(w/80,h/122);
    g.fillStyle='#c32732';g.beginPath();g.arc(40,40,40,0,Math.PI*2);g.fill();
    g.fillStyle='#244a9a';g.beginPath();g.arc(40,40,32,0,Math.PI*2);g.fill();
    g.save();g.translate(40,40);g.rotate(Math.PI/4);
    g.fillStyle='#c32732';g.fillRect(-35,-4,70,8);g.fillRect(-4,-35,8,70);g.restore();
    g.fillStyle='#f5f4e8';g.fillRect(0,82,80,40);
    g.fillStyle='#244577';g.fillRect(2,84,76,36);
    g.fillStyle='#faf7e8';g.font=corner?'bold 15px sans-serif':'bold 18px sans-serif';g.fillText('全路段',40,96);
    // The lower line is partly hidden by the parking board.
    if(corner)g.fillText('禁止停车',40,112,73);
    else for(let i=0;i<4;i++)g.fillRect(11+15*i,110,11,2.7);
  }});
}

export function junctionSignals(W,controller){
  const {mats,box,ground,cyl,solid,sign}=W;
  const charcoal='#202526',grey='#646969',light='#b4b7ae';
  const colors={red:0xf50100,amber:0xff7600,green:0x00c05a};
  for(const axis of [0,1])for(const [color,tone] of Object.entries(colors)){
    const mat=new MeshStandardMaterial({color:0x06070c,roughness:.37,emissive:tone});
    controller.signals.push({axis,color,mat});
    mats['fuhua'+axis+color]=mat;
  }
  for(const [x,z,yaw,axis,offsets] of masts){
    const y=ground(x,z)+.194,s=Math.sin(yaw),c=Math.cos(yaw);
    const pole=axis?grey:charcoal,length=offsets.at(-1)+.68;
    const at=(u,h,v)=>[x+c*u+s*v,y+h,z-s*u+c*v];
    const b=(u,h,v,w,H,d,tint=charcoal)=>box('metal',...at(u,h,v),w,H,d,tint,yaw);
    cyl('plain',x,y-.31,z,.384,.524,'#93918b',10);
    cyl('metal',x,y+.17,z,.264,.342,pole,10,.19);
    cyl('metal',x,y+.51,z,.167,6.82,pole,12,.108);
    for(const h of [.51,5.84,6.21,6.78,7.23])cyl('metal',x,y+h,z,.185,.064,grey,12);
    b(-length/2,6.27,0,length,.185,.172,pole);
    b(-length/2,6.553,0,length,.083,.084,pole);
    for(let i=1;i<=length;i+=1.5)b(-i,6.31,0,.058,.29,.061,pole);
    const arrows=axis===1&&yaw===0;
    if(arrows){
      reflectors(W,x,z,at,offsets);
      restriction(W);
      b(1.74,6.27,0,3.48,.185,.172,pole);
      b(1.74,6.553,0,3.48,.083,.084,pole);
    }
    solid(x,z,.5,.5);
    for(const u of offsets){
      for(const dx of [-.137,.137])b(-u+dx,6.02,.114,.054,.58,.09,grey);
      b(-u,5.512,.28,.521,1.387,.169);
      for(let i=0;i<3;i++){
        const h=6.665-i*.462;
        b(-u,h-.213,.383,.452,.436,.069,'#121719');
        // Short angled visor plates project towards the approaching lane.
        b(-u,h+.157,.529,.41,.042,.271);
        for(const side of [-1,1])b(-u+side*.184,h+.028,.519,.036,.143,.206);
        const lens=W.buf('fuhua'+axis+['red','amber','green'][i],x,z);
        if(arrows){
          // The northbound boom has a pair of through arrows with
          // left and right arrows outside. Share all existing phases.
          const dir=u>10?1:u<0?-1:0;
          const P=(a,b)=>dir?at(-u-dir*b,h+dir*a,.425):at(-u+a,h+b,.425);
          const rect=(l,r,q,t,a=0)=>{
            lens.quad(P(l,q),P(r,q+a),P(r,t+a),P(l,t),[0,0,1],
              [[0,0],[1,0],[1,1],[0,1]],[1,1,1]);
          };
          rect(-.036,.036,-.159,.135);
          rect(-.147,0,-.053,.041,.13);
          rect(0,.147,.077,.171,-.13);
          continue;
        }
        const point=a=>at(-u+.155*Math.cos(a),h+.155*Math.sin(a),.425);
        const n=[s,0,c],centre=lens.nv;
        lens.v(...at(-u,h,.425),...n,.5,.5,1,1,1);
        for(let j=0;j<16;j++)lens.v(...point(j*Math.PI/8),...n,0,0,1,1,1);
        for(let j=0;j<16;j++)lens.tri(centre,centre+1+j,centre+1+(j+1)%16);
      }
    }
    // The street-side control cabinets sit on pads clear of the yard.
    if(!axis){
      b(.76,-.167,0,.77,.376,.56,'#626567');
      b(.76,.2,0,.645,1.213,.472,'#9ea59f');
      b(.76,1.414,0,.711,.063,.518,light);
      for(let j=0;j<6;j++)b(.76,.31+j*.04,.246,.408,.013,.024,grey);
      solid(x+c*.76,z-s*.76,.67,.46,yaw);
    }
  }
  for(const [x,z,yaw,text] of [
    [610.88,-917.37,0,['P  →','地下停车场','PARKING']],
    [611.77,-891.94,Math.PI,['祈福俱乐部','CLIFFORD CLUB','↑']]
  ]){
    const y=ground(x,z);
    cyl('metal',x,y+.11,z,.057,2.634,grey,9);
    box('metal',x,y+1.07,z,1.154,1.795,.087,light,yaw);
    sign(text,x,y+1.974,z+Math.cos(yaw)*.054,yaw,1.116,1.752,
      {bg:'#1f5390',fg:'#fffaf2',fill:.72,glow:.54,day:.12});
    solid(x,z,.19,.19);
  }
  controller.update(0);
}
