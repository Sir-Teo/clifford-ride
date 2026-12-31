// Service windows on the ten directly photographed ends facing 福宁路.
// Distances below are fractions of the wall from its street frontage,
// not from the start of a clockwise survey edge. In the first pair on
// the west a narrow bathroom light adjoins a broader condenser stack.
const stacks={
  1185:[['short',.29,0],['stack',.518,0]],
  1189:[['short',.29,0],['stack',.518,0]],
  1176:[['short',.29,0],['stack',.518,3]],
  1173:[['short',.29,0],['stack',.518,2]],
  1168:[['short',.29,1],['stack',.518,1]],
  1165:[['short',.29,0],['stack',.518,0]],
  1238:[['stack',.35,2],['slit',.559,0]],
  1240:[['stack',.35,5],['slit',.559,0]],
  S09:[['stack',.211,3],['stack',.506,1],['wide',.803,0]],
  S11:[['stack',.211,1],['stack',.506,0],['wide',.803,0]]
};
export function nurseryVents({estimate,members,door},L,base,{face,shelf,wash,condenser,metal,glass,lo,point,n,plaster}){
  const id=estimate||members[0],row=stacks[id];
  if(!row)return null;
  const soil=[.362,.329,.268],wall=[.778,.769,.734],frame=[.083,.078,.073];
  const fromFront=u=>L*(door.nz*n[0]<0?1-u:u);
  for(const [type,u,occupied] of row){
    const s=fromFront(u),small=type==='short',broad=type==='wide',slit=type==='slit';
    const w=broad?1.456:slit?.379:.787;
    for(let k=0;k<3;k++){
      const y=base+3.1*k+.94+(small?.573:0),h=small?.61:broad?1.598:1.49;
      wash(s-.16,s+.24,Math.max(lo+.1,y-1.284),s-.41,s+.44,y+.03,.004,wall,soil);
      const l=s-w/2,r=s+w/2,c=id===1240?[.69,.69,.674]:frame;
      face(metal,l,r,y,y+h,.023,c);
      face(glass,l+.036,r-.036,y+.039,y+h-.04,.035,[.047,.052,.046]);
      face(metal,l,r,y+h*.665,y+h*.665+.037,.054,c);
      if(!slit)face(metal,s-.019,s+.019,y,y+h,.051,c);
      if(!slit&&!broad){
        shelf(s,y+h-.448,1.105,.084,.49);
        shelf(s,y+h+.384,1.112,.087,.49);
        if(occupied&(1<<k))condenser(s,y+h-.448);
      }else shelf(s,y+h+.074,w+.18,.07,.143);
    }
  }
  // Separate outdoor compressor on the kindergarten side. The other one
  // in the first image sits between ports beyond the advertising board.
  if(id===1168||id===1185||id===1189){
    const s=fromFront(id===1168?.706:.4);
    shelf(s,base+1.986,.932,.069,.445);
    condenser(s,base+1.986);
  }
  if(id===1185){
    // Abstract colours only. The notice in the 2017 frame has changed.
    const s=fromFront(.108),y=base+.281;
    face(metal,s-.79,s+.79,y,y+1.965,.05,frame);
    face(plaster,s-.702,s+.702,y+.061,y+1.92,.055,[.465,.039,.129]);
    for(const [v,w,c] of [[1.47,.46,[.136,.354,.303]],[1.242,.421,[.929,.586,.128]],
      [.798,.606,[.15,.315,.405]],[.481,.492,[.803,.47,.03]],[.215,.598,[.806,.635,.337]]])
      face(metal,s-w,s+w,y+v,y+v+.156,.065,c);
  }
  const pipe=fromFront(.879);
  return {pipe,turn:fromFront(.945)};
}

const strips=[
  [1162.5,98.8,109.3,113.1,123.56,1],[1162.5,139.4,149.8,153.4,162.78,1],
  [1179.3,98,108.6,112.4,122.87,-1],[1182.3,139.18,149.7,153.4,163.95,-1],
  [1182.6,180.17,190.6,194.3,204.79,-1]
];
export function nurseryEnds({D,box,ground,buf,walls}){
  if(!D.dquCourts?.nursery||!D.dquSouth||!D.yuxian)return;
  for(const [x,start,a,b,end,sign] of strips){
    const z=(a+b)/2,lo=Math.min(ground(x,a),ground(x,b))-.22,h=ground(x,z)+2.933;
    box('plain',x-.093*sign,lo,z,.194,h-lo,b-a+.032,'#e3e1d6');
    box('plain',x-.093*sign,h,z,.236,.084,b-a+.042,'#aea99d');
    walls.push([x,a,x,b]);
    // A low clipped bed lies behind the two-metre sidewalk, even where
    // the west ends sit much closer to the pavement than their neighbours.
    const bed=buf('hedge',x,z),wide=x<1163?1.452:x<1180?1.592:start>180?4.86:2.569;
    // A clipped shoulder catches light on the street side. Mirror the
    // winding as well as the normals on the east side of 福宁路.
    const steps=Math.ceil((end-start)/1.08);
    const panel=(a,b,c,d,n,span=.52,tint=[.39,.52,.278])=>{
      bed.quad(...(sign>0?[a,b,c,d]:[b,a,d,c]),n,[[0,0],[1,0],[1,span],[0,span]],tint);
    };
    let prev;
    for(let i=0;i<=steps;i++){
      const Z=start+(end-start)*i/steps,h=.346+.038*Math.cos(i*1.531);
      const pt=(r,y)=>{
        const X=x+sign*r;
        return [X,ground(X,Z)+y,Z];
      };
      const a=pt(.123,h),b=pt(wide-.16,h+.041),c=pt(wide,h-.098);
      const d=pt(wide,-.13),e=pt(.123,-.13);
      if(prev){
        const [A,B,C,D,E]=prev;
        panel(A,a,b,B,[0,1,0],wide*.81,[.57,.678,.406]);
        panel(B,b,c,C,[sign*.656,.755,0],.2,[.48,.6,.33]);
        panel(d,D,C,c,[sign,0,0]);
        panel(E,e,a,A,[-sign,0,0]);
      }
      if(!i||i===steps){
        const n=[0,0,i?1:-1],f=pt(wide-.16,-.13);
        if(i){panel(e,f,b,a,n);panel(f,d,c,b,n,.19)}
        else {panel(f,e,a,b,n);panel(d,f,b,c,n,.19)}
      }
      prev=[a,b,c,d,e];
    }
  }
}
