// Follow 579 out to the west pavement, pass the slab bench and turn
// between the two timetable frames. Leave by the same kerbside gap.
const walk=require('./check-walk.cjs');
const start=[-116,-280.4,-1.57];
const route=[start.slice(0,2),[-121.6,-279.9],[-123.35,-279.45],
  [-123.35,-289.5,true],[-123.35,-293.4],[-122.48,-293.4,true]];
walk({start,bookmark:'bike/'+start.join('/'),path:[...route.slice(1),...route.slice(0,-1).reverse()],
  min:43,max:46,limit:.16}).catch(e=>{console.error(e);process.exitCode=1});
