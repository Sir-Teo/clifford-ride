// Four square piers, joined in pairs. The panel seams and warm globes
// share the stone and light batches under the twin sails.
function pier({box,buf,ground,mats},x,z,base){
  const cream='#ecdbb1',side=.348;
  box('plain',x,ground(x,z)-.06,z,.909,base-ground(x,z)+.06,.909,cream);
  box('plain',x,base-.036,z,.929,.063,.929,'#e3d0a3');
  box('plain',x,base,z,.696,3.214,.696,cream);
  box('plain',x,base+3.17,z,.766,.136,.766,'#d6c69e');
  box('plain',x,base+3.298,z,.897,.224,.897,cream);
  const stone=buf(mats.lakeStone?'lakeStone':'plain',x,z);
  for(const [u,v] of [[0,1],[1,0],[0,-1],[-1,0]]){
    const row=(l,r,b,t,d,c)=>{
      const p=(a,h)=>[x+u*d+v*a,base+h,z+v*d-u*a];
      stone.quad(p(l,b),p(r,b),p(r,t),p(l,t),[u,0,v],
        [[0,0],[r-l,0],[r-l,t-b],[0,t-b]],c);
    };
    row(-.181,.181,.191,2.523,side+.003,[.173,.129,.085]);
    for(let i=0;i<8;i++){
      const h=.207+.285*i,l=.346+.066*Math.sin(x+z*.7+i*3.4+v*2);
      row(-.171,.171,h,h+.277,side+.006,[l,l*.804,l*.64]);
    }
  }
}

function lamp({cyl,box,mats},x,y,z,dx,dz,warm){
  const metal='#34322c',U=x+dx*.644,V=z+dz*.644;
  const light=mats.lakeDownlight?'lakeDownlight':'white',tone=warm?'#f3dca1':'#f1eee3';
  box('metal',x+.374*dx,y-.349,z+.374*dz,.135,.21,.135,metal);
  box('metal',x+.54*dx,y-.269,z+.54*dz,dx?.265:.044,.044,dz?.265:.044,metal);
  cyl('metal',U,y-.267,V,.04,.142,metal,6);
  cyl(light,U,y-.152,V,.062,.14,tone,8,.151);
  cyl(light,U,y-.012,V,.151,.148,tone,8,.072);
  cyl('metal',U,y-.028,V,.157,.032,metal,8);
  cyl('metal',U,y+.136,V,.079,.027,metal,8,.047);
}

export function sailGate(site,floor){
  const {box,solid}=site;
  for(const side of [-1,1]){
    const x=384+side*3.33,a=859.09,b=862.09;
    const base=floor(x,b)+1.075;
    for(const z of [a,b])pier(site,x,z,base);
    box('plain',x,base-1.425,(a+b)/2,.454,1.409,b-a,'#e6d3a8');
    solid(x,(a+b)/2,.929,b-a+.909);
    lamp(site,x,base+2.979,b,0,1,side>0);
    if(side>0)lamp(site,x,base+2.979,b,1,0,false);
  }

  // Both wheeled bins stand outside the eastern pair, facing the road.
  for(const [i,z] of [862.439,863.237].entries()){
    const x=388.19,y=floor(x,z),blue=i?'#345b92':'#214a88';
    box('plain',x,y+.036,z,.544,.811,.565,blue);
    box('metal',x,y+.823,z,.614,.077,.669,blue);
    box('plain',x,y+.898,z,.521,.021,.496,blue);
    box('metal',x,y+.846,z+.338,.376,.03,.036,'#223053');
    for(const s of [-1,1])box('metal',x+s*.217,y-.021,z-.229,.071,.154,.15,'#2d3135');
    solid(x,z,.567,.599);
  }
}
