import {CylinderGeometry,MeshStandardMaterial,SphereGeometry} from './lib/three.module.min.js';

// Looking east, the sign is on the left. Two children's machines stand
// under the other window and the locker bank is farther down the street.
export function martFurniture(e,{X,y,Z,block,print}){
  const {ground,solid,put,at,cyl,lin,buf,ball}=e;
  const steel='#25292b',brass='#786045',chalk='#cfc8b3';
  // Sign face projects perpendicular to the shop and can be read from
  // either direction. Only lettering legible in the panorama is used.
  const U=.22,V=.71,H=2.45;
  block(U,2.924,.5,.037,.042,1.037,steel,'metal');
  block(U,2.847,V,.037,.117,.044,steel,'metal');
  put('metal',new CylinderGeometry(.505,.505,.089,36),at(X-V,y+H,Z+U,0,Math.PI/2),chalk);
  const r=buf('martFront',X,Z),white=lin('#f8efda');
  for(const hand of [-1,1]){
    const start=r.v(X-V,y+H,Z+U+hand*.046,0,0,hand,160/1024,1-683/1024,...white);
    for(let i=0;i<36;i++){
      const a=i*Math.PI/18;
      const x=Math.cos(a),h=Math.sin(a);
      r.v(X-V+x*.502,y+H+h*.502,Z+U+hand*.046,0,0,hand,
        (160+hand*x*151)/1024,1-(683-h*151)/1024,...white);
    }
    for(let i=0;i<36;i++){
      const a=start+1+i,b=start+1+(i+1)%36;
      if(hand>0)r.tri(start,a,b);else r.tri(start,b,a);
    }
  }
  // Cluster of four lower frosted globes with a fifth above the centre.
  if(!e.mats.martPearl){
    const glass=e.mats.martPearl=new MeshStandardMaterial({vertexColors:true,
      roughness:.39,emissive:0xffe0ab,emissiveIntensity:0});
    e.night.push([glass,2.4]);
  }
  const lx=X-2.34,lz=Z+4.27,base=ground(lx,lz)+.24;
  cyl('metal',lx,base-.12,lz,.063,2.95,steel,12,.047);
  cyl('metal',lx,base-.055,lz,.125,.204,brass);
  for(let i=0;i<5;i++){
    const a=i*Math.PI/2-.19,off=i===4?0:.51,dh=base+(i===4?2.96:2.47);
    const x=lx+off*Math.sin(a),z=lz+off*Math.cos(a);
    if(i<4)e.box('metal',(x+lx)/2,dh-.34,(z+lz)/2,.035,.041,off,steel,a);
    cyl('metal',x,dh-.332,z,.036,.13,steel);
    cyl('metal',x,dh-.205,z,.068,.071,steel,12,.104);
    ball('martPearl',x,dh,z,.179,'#dddcd8');
  }
  solid(lx,lz,.143,.143);
  // Dark wall lantern over the notices. Carry the case on the arm,
  // with a projecting cap and the two front edges framing the glass.
  const post=Z+3.34;
  block(3.34,2.025,.125,.072,.055,.28,steel,'metal');
  cyl('metal',X-.215,y+2.07,post,.048,.062,steel,6,.119);
  cyl('metal',X-.215,y+2.132,post,.104,.192,'#72624c',6,.114);
  cyl('metal',X-.215,y+2.324,post,.151,.098,steel,6,.027);
  for(const side of [-1,1])block(3.34+side*.053,2.13,.31,.014,.196,.021,steel,'metal');
  // The edge of the wall north of the door is broken by a walk into
  // the garden. Leave clearance between that walk and the entrance.
  block(-4.39,-1,1.25,5.27,1.54,.26,'#b9b5a3','plain');
  block(-4.39,.54,1.25,5.31,.066,.32,'#bdb7a7');
  for(let j=0;j<4;j++)print(-7.025+1.3175*j,-.403,1.384,1.3175,0,.943,
    [604,526,152,109],'#c2bfab');
  solid(X-1.25,Z-4.39,.26,5.27);
  // Wheelie bin beside the passage. The old base was buried in the kerb.
  block(-2.32,-.105,1.617,.48,.495,.443,'#245077');
  for(const u of [-2.52,-2.12])
    put('white',new CylinderGeometry(.087,.087,.061,8),at(X-1.55,y-.117,Z+u,0,Math.PI/2),steel);
  block(-2.32,.095,1.841,.083,.063,.008,'#9ebbbb');
  block(-2.32,.39,1.62,.5,.053,.478,'#35649b');
  block(-2.32,.23,1.841,.29,.084,.032,'#101c21');
  solid(X-1.617,Z-2.32,.44,.49);
  // Ten columns of doors interrupted by a recessed self-service panel.
  const u0=10.23,w=.411,v=2.312;
  const h=ground(X-v,Z+u0)+.335-y;
  block(u0+5*w,h-.25,v-.277,10*w,.25,.71,'#938b7d');
  block(u0+5*w,h,v-.301,10*w,1.948,.56,'#893216');
  block(u0+5*w,h+1.947,v-.281,10*w+.078,.084,.675,'#ca531a');
  solid(X-v+.3,Z+u0+5*w,.635,10*w);
  for(let j=0;j<10;j++){
    const u=u0+w*(j+.5);
    if(j===2){
      block(u,h,v,w-.014,1.951,.065,'#b54618');
      print(u-.19,h+1.54,v+.046,.38,0,.295,[338,724,241,166],'#fff6e2');
      block(u,h+1.06,v+.042,.322,.315,.012,'#682d1f');
      block(u,h+1.085,v+.051,.278,.256,.013,'#1d282d');
      block(u,h+.984,v+.082,.33,.041,.124,'#c4713f');
      for(const side of [-1,1])block(u+side*.077,h+.794,v+.048,.129,.071,.012,steel);
      block(u,h+1.917,v+.116,.43,.04,.215,'#b44919');
    }else{
      const ys=[0,.28,.561,.73,.86,.99,1.12,1.25,1.38,1.514,1.948];
      for(let i=1;i<ys.length;i++)
        block(u,h+ys[i-1]+.008,v,w-.016,ys[i]-ys[i-1]-.016,.06,
          ['#c2581f','#bf4b1c','#cb541d'][(j+i)%3]);
    }
  }
  for(const u of [u0+.068,u0+10*w-.068]){
    block(u,h+1.855,v+.065,.094,.08,.098,steel,'metal');
    block(u,h+1.913,v+.08,.132,.065,.131,chalk);
  }
  const ellipse=new SphereGeometry(1,12,8);
  function oval(u,k,v,w,b,d,c){
    put('white',ellipse,at(X-v,y+k,Z+u,0,0,0,[d/2,b/2,w/2]),c);
  }
  const red='#ba2520',gold='#edb92c',green='#71a932',blue='#3372ab',milk='#ede9d0';
  for(const [u,c] of [[5.16,red],[6.35,green]]){
    block(u,.008,.87,1.013,.105,.662,steel,'metal');
    oval(u,.162,.87,1.098,.209,.772,c);
    block(u,.219,.87,.166,.22,.233,steel,'metal');
  }
  // Little locomotive with a cylindrical boiler and spoked yellow wheel.
  oval(5.15,.435,.913,1.01,.365,.748,red);
  oval(5.075,.629,1.05,.665,.527,.557,gold);
  cyl('white',X-1.113,y+.836,Z+5.075,.092,.196,red,12,.121);
  cyl('white',X-1.113,y+1.029,Z+5.075,.159,.056,gold);
  oval(5.15,.669,.64,.681,.138,.409,green);
  oval(5.15,.829,.485,.646,.447,.132,red);
  for(const [u,c] of [[5.512,gold],[4.788,gold]]){
    oval(u,.462,1.189,.406,.402,.117,c);
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3;
      oval(u+.134*Math.cos(a),.462+.134*Math.sin(a),1.234,.078,.078,.046,green);
    }
  }
  // The white machine has a high blue back, red fender and yellow visor.
  oval(6.35,.447,.889,1.118,.49,.707,milk);
  oval(6.62,.712,.794,.565,.854,.533,blue);
  oval(6.62,1.049,.819,.532,.354,.505,milk);
  oval(6.62,.992,1.018,.445,.21,.119,steel);
  oval(6.62,.894,1.031,.56,.104,.261,gold);
  oval(6.168,.694,.682,.438,.125,.446,red);
  oval(6.007,.543,1.179,.19,.158,.093,blue);
  oval(6.71,.39,1.158,.354,.359,.11,steel);
  oval(6.71,.39,1.209,.188,.189,.08,milk);
}
