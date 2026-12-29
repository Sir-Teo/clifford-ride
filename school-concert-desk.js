// At 01:03–01:04 the blue desktop sits on a low wood table next to a
// dark case. Angle the screen into the clear sightline from the side door.
export function concertDesk({box,beam,panel,plane,V,buf,lin}){
  const black='#16151e',trim='#656372',wood='#99603a',pi=Math.PI;
  const gear=(x,y,z,w,h,d,c=black,a=0)=>box('metal',x,y,z,w,h,d,c,a);
  const face=(x,y,z,w,h,c,m='metal')=>panel(m,x,y,z,w,h,pi,c);
  for(const x of [6.611,7.449])for(const z of [10.185,10.875])
    box('plain',x,-.58,z,.061,.68,.061,wood);
  box('plain',7.03,-.46,10.53,.915,.035,.621,'#784731');
  box('plain',7.03,.097,10.53,.991,.047,.844,'#c48c57');
  gear(7.213,-.425,10.519,.233,.432,.509);
  for(let j=0;j<2;j++)face(7.213,-.067-.041*j,10.262,.181,.026,'#393541');
  face(7.266,-.16,10.262,.012,.012,'#87cbef','glow');

  // Desktop, task bar and top border share the room's unlit batch.
  const yaw=2.44,s=Math.sin(yaw),c=Math.cos(yaw);
  const at=(u,y,d)=>[6.913+c*u+s*d,y,10.648-s*u+c*d];
  gear(...at(0,.144,0),.239,.019,.161,trim,yaw);
  gear(...at(0,.163,0),.064,.117,.048,black,yaw);
  gear(...at(0,.274,0),.534,.331,.042,black,yaw);
  panel('glow',...at(0,.293,.022),.505,.296,yaw,'#0872dc');
  for(const [y,t,col] of [[.293,.024,'#8bd6f7'],[.582,.007,'#6fc7fb']])
    panel('glow',...at(0,y,.024),.505,t,yaw,col);
  panel('glow',...at(-.228,.296,.026),.033,.016,yaw,'#0c879b');
  gear(...at(0,.144,.314),.429,.022,.144,black,yaw);
  for(let j=0;j<4;j++){
    const d=.27+j*.029;
    gear(...at(0,.166,d),.389,.003,.017,'#494650',yaw);
  }
  const b=buf('metal'),dark=lin(black);
  for(let j=-5;j<=5;j++){
    const u=j*.032,d=Math.abs(j)<3?.34:.371;
    b.quad(at(u-.003,.17,d),at(u+.003,.17,d),at(u+.003,.17,.257),at(u-.003,.17,.257),
      [0,1,0],[[0,0],[1,0],[1,1],[0,1]],dark);
  }
  plane('plain',6.815,.146,10.207,.159,.161,'#373544');
  gear(6.815,.147,10.207,.055,.03,.09,'#181722',yaw);

  // Mute keys, short faders and interconnects draped over the edge.
  gear(7.35,.144,10.728,.262,.05,.211,'#373440');
  for(let j=0;j<5;j++){
    const x=7.254+j*.048;
    plane('metal',x,.196,10.71,.012,.109,black);
    plane('plain',x,.198,10.691+j%3*.027,.033,.018,'#d9d4c6');
    plane('glow',x,.196,10.795,.026,.024,j%2?'#c08055':'#66b9ac');
  }
  gear(7.853,-.58,10.635,.514,.668,.59,'#22212b');
  gear(7.853,.087,10.635,.526,.118,.603,black);
  face(7.853,.093,10.331,.509,.014,trim);
  for(const x of [7.68,8.026])face(x,.061,10.329,.047,.072,'#bab8a5');
  gear(7.853,.04,10.321,.168,.031,.044,'#34333f');
  const cord=(...p)=>{
    for(let i=1;i<p.length;i++)beam('metal',p[i-1],p[i],.014,.014,'#0c0b15',true);
  };
  cord(V(7.48,.168,10.674),V(7.556,.158,10.668),V(7.577,-.182,10.51),
    V(7.544,-.245,10.473),V(7.331,-.193,10.449));
  cord(V(6.915,.275,10.619),V(6.825,.156,10.644),V(6.987,.156,10.878),
    V(7.231,.156,10.876),V(7.27,.169,10.828));
}
