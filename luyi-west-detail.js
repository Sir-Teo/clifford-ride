// Looking west from 绿怡东路. Each group rests on its own coping,
// including the three planters under the Sixth Street awning.
export function westDetail(W,{x,y,z,side,length,d},fifth){
  const {box,cyl,buf}=W,leaves=buf('white',x,z);
  // A higher clipped shrub breaks the line of the lower verge.
  const hedge=buf('hedge',x,z);
  const edge=[[-.66,-.2],[-.544,-.318],[.212,-.318],[.331,-.2],[.331,.2],[.212,.318],[-.544,.318],[-.66,.2]];
  // The clipped shoulder rolls up to a lighter, smaller crown.
  const ring=(i,h,k)=>[x+edge[i][0]*k,y+h,z+.47*side+edge[i][1]*k];
  const face=(q,n,c)=>hedge.quad(...q,n,q.map(([a,b,d])=>
    n[1]===1?[1.4*a,1.4*d]:[1.4*(n[2]*a-n[0]*d),1.4*b]),c);
  for(let i=0;i<8;i++){
    const j=(i+1)%8,a=i*Math.PI/4-3*Math.PI/4,n=Math.cos(a),m=Math.sin(a);
    face([ring(i,-1.223,.94),ring(i,-.631,1),ring(j,-.631,1),ring(j,-1.223,.94)],
      [n,0,m],[.57,.78,.41]);
    face([ring(i,-.631,1),ring(i,-.54,.79),ring(j,-.54,.79),ring(j,-.631,1)],
      [.8*n,.6,.8*m],[.79,.91,.48]);
  }
  for(let i=1;i<7;i+=2)
    face([0,i+2,i+1,i].map(j=>ring(j,-.54,.79)),[0,1,0],[.87,.98,.52]);
  if(side<0){
    // Dense growth spills over the south pier opposite the yellow hatch.
    for(let i=0;i<6;i++)
      box('hedge',x-.26-i*.373,y-.49,z+.216,.742,.868+.19*Math.sin(i*1.64),.726,
        [.32+.027*i,.53+.013*i,.26],i*.739,.192);
    return;
  }

  function pot(u,v,r,h,color,tall=false,trail=false){
    cyl('plain',u,y,v,.73*r,h,color,7,r);
    cyl('plain',u,y+h-.042,v,r+.014,.042,color,7);
    const b=y+h;
    // Tapered leaves. Use a single two-sided face per folded blade.
    for(let i=0;i<11;i++){
      const a=trail&&i<5?(i-2)*.48:i*2.4+u+v,c=Math.cos(a),s=Math.sin(a),w=.028+.023*(i%3);
      const t=i/11,R=r*(2.04-1.54*t),H=r*(1.12+2.36*t);
      const tip=trail&&i<5?-.417-.091*(i%2):H;
      leaves.quad([u,b,v],[u+R*c*.5-w*s,b+H*.67,v+R*s*.5+w*c],
        [u+R*c,b+tip,v+R*s],[u+R*c*.5+w*s,b+H*.67,v+R*s*.5-w*c],
        [-.8*c,.6,-.8*s],[[0,0],[0,1],[1,1],[1,0]],[.137+.029*(i%4),.29+.108*(i%3),.088+.064*(i%4)]);
    }
    if(tall){
      cyl('plain',u,b,v,.027,.542,'#52452c',5,.013);
      for(let j=0;j<5;j++){
        const a=j*2.4;
        box('hedge',u+.165*Math.sin(a),b+.168+.059*j,v+.16*Math.cos(a),.354,.28,.294,
          [.411,.623+.019*j,.29],a,.617);
      }
    }
  }
  if(fifth){
    for(let j=1;j<=5;j++)pot(x-.438*j,z,.158,.151,'#c88e37',j===5);
    pot(x,z,.194,.274,'#835231');
    pot(x,z-.565,.178,.164,'#dce3e1');
    cyl('plain',x,y+.106,z-.565,.175,.026,'#365382',7);
    pot(x,z-1.074,.149,.157,'#bd8336');
  }else{
    pot(x,z-.319,.205,.288,'#252327',true);
    pot(x,z-.765,.159,.263,'#dfd8c7');
    pot(x,z-1.134,.141,.231,'#37312c',false,true);
    // The masonry ends before the bay window. A two-tone screen
    // closes the gap, keeping the existing collision line continuous.
    const screen=buf('plain',x,z);
    const stripe=(p,q,a,b,c,e,color)=>{
      const panel=[[x+.152,a,p],[x+.152,b,q],[x+.152,c,q],[x+.152,e,p]];
      screen.quad(...panel,[1,0,0],panel.map(([,Y,Z])=>[Z*.34,Y*.34]),W.lin(color));
    };
    const arc=i=>y-.842+.129*Math.sin(i*Math.PI/4);
    for(let i=0;i<4;i++){
      const width=(d-length)/4,p=z-length-i*width,q=p-width;
      stripe(p,q,y-1.922,y-1.922,arc(i+1),arc(i),'#946d37');
      stripe(p,q,arc(i),arc(i+1),y-.234,y-.234,'#789594');
    }
    box('plain',x+.088,y-.234,z-(length+d)*.5,.151,.285,d-length,'#d3cfc1');
  }
}
