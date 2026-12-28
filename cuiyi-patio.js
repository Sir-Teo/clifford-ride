// The shared corner pier, tied-back curtain and green return on the
// south side of Twelfth Street. See docs/cuiyi-flanks.md.
const uv=[[0,0],[1,0],[1,1],[0,1]],up=[0,1,0];
export function twelfthPatio({tops,buf,box,lin,ground,solid}){
  const t=tops.find(({p,cuiyi})=>cuiyi?.roadIndex===579&&cuiyi.courtEdge===7&&
    p.slice(5,9).join()==='91.4,-302.2,84.3,-302.2,84.3,-303.6,72,-303.6');
  if(!t)return;
  const edge=91.19,left=85.44,front=-305.07,wall=-302.2;
  const y=t.lo-.06,h=y+2.695,steel='#474942',width=edge-left,depth=wall-front;
  const mid=(edge+left)/2,z=(front+wall)/2;
  const Q=buf('white',edge,z),M=buf('metal',edge,z);
  // The gate builder supplies the green street screens and three square
  // piers. Make an east return against that last pier, open above the rail.
  box('plain',mid,y-.54,z,width,.531,depth,'#c5bda6');
  const finish=lin('#419859');
  for(let j=0;j<13;j++)for(let k=0;k<6;k++){
    const x=left+j*width/13,a=front+k*depth/6,X=x+width/13-.009,b=a+depth/6-.009;
    Q.quad([x,y,a],[x,y,b],[X,y,b],[X,y,a],up,uv,finish);
  }
  const Y=ground(edge,front)+1.55;
  const iron='#242924';
  box('plain',edge,y-.13,z,.173,.346,depth,'#c5bdac');
  for(let j=1;j<23;j++)
    box('metal',edge,y+.21,front+j*depth/23,.018,Y-y-.21,.018,iron);
  box('plain',edge,Y-.082,z,.15,.099,depth,'#e4dcc7');
  for(const x of [left,mid,edge]){
    const base=ground(x,front)+1.625;
    box('metal',x,base,front,.046,h-base,.046,steel);
    box('metal',x,base,front,.096,.03,.096,iron);
    box('metal',x,h-.088,front+.031,.066,.088,.094,iron);
  }
  // Thin, nearly flat shaded roof, tucked below the first upper sill.
  box('metal',mid,h-.062,front,width+.139,.109,.096,'#674937');
  box('metal',mid,h-.022,wall-.044,width+.139,.14,.085,steel);
  const v=(x,f,r=0)=>[x,h+.04+.069*f+r,front-.066+(depth+.066)*f];
  for(let j=0;j<=8;j++){
    const x=left+j*width/8;
    box('metal',x,h+.027,z-.032,.047,.048,depth+.073,steel,0,-.0235);
    if(j===8)break;
    const b=x+width/8;
    M.quad(v(x,0),v(x,1),v(b,1),v(b,0),up,uv,[.098,.135,.115]);
    M.quad(v(x,0,-.027),v(b,0,-.027),v(b,0),v(x,0),[0,0,-1],uv,[.213,.18,.127]);
  }
  // Pleats gather towards the steel corner stay. The free tails stop
  // short of the paving. Both fabric panels remain behind the railing.
  for(const side of [0,1]){
    const paint=side?lin('#7f5686'):lin('#946e91');
    const pt=(q,b)=>{
      const [a,w,drop,A]=[[0,.39,.041,.043],[.056,.224,.48,.024],[.093,.101,1.078,.011],
        [.092,.111,1.16,.009],[.081,.185,1.826,.017],[.08,.243,2.337,.029]][b];
      const r=a+w*q,f=Math.cos(q*Math.PI*10)*A;
      return [edge-.171-(side?f:r),h-drop,front+.191+(side?r:f)];
    };
    for(let k=0;k<20;k++)for(let b=0;b<5;b++){
      const a=k/20,r=a+.05,strap=b===2;
      const normal=side?[.78,0,k%4<2?.625:-.625]:[k%4<2?.625:-.625,0,-.78];
      Q.quad(pt(a,b),pt(r,b),pt(r,b+1),pt(a,b+1),normal,uv,
        strap?[.43,.354,.24]:paint,undefined,k%4<2?[1,.85,.85,1]:[.64,.78,.78,.64]);
    }
  }
  solid(mid,z,width,depth);
}
