// Leave 湖景二十六街 on the shop side of the poster. Walk up to
// the terminal, along the top landing past the doors and displays,
// then down the southern treads towards 湖景二十五街. Retrace the steps.
const checkWalk=require('./check-walk.cjs');
const start=[-71.5,110.56,Math.PI];
const out=[
  [-71.5,117],[-71.5,121.28,true],[-68.92,121.28,true],
  [-68.92,127.69,true],[-68.92,135.75],
  [-71.5,135.75,true],[-71.5,142.55],[-71.5,147.18,true,['Hujing 25th Street']]
];
checkWalk({start,bookmark:'bike/'+start.join('/'),
  path:[...out,...out.slice(0,-1).reverse(),[...start.slice(0,2),false,['Hujing 26th Street']]],
  min:83.4,max:83.8,limit:.13}).catch(e=>{console.error(e);process.exitCode=1});
