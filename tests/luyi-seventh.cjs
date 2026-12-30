// From the slab bench beside the tree roots to the Seventh Street shelter.
// Turn in between the passengers, clear of the notice case and seating.
const walk=require('./check-walk.cjs');
const start=[-122.12,-108.25,0];
const route=[start.slice(0,2),[-122.65,-106.4],[-123.34,-103.1],
  [-123.34,-100.38,true],[-122.82,-100.38,true]];
walk({start,bookmark:'bike/'+start.join('/'),path:[...route.slice(1),...route.slice(0,-1).reverse()],
  min:16,max:18,limit:.16}).catch(e=>{console.error(e);process.exitCode=1});
