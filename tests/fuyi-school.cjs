// Follow the two-colour sidewalk from the bus stop to the bicycle court,
// try the crossing approach at the closed gate and return past both spurs.
const checkWalk=require('./check-walk.cjs');
const start=[-494.8135,76.689,3.138847];
const path=[[-498.79,76.7],[-498.79,70],[-520.51,70],[-582,70],[-622,70],
  [-649.5,70,true],[-649.5,69],[-649.5,84.4],[-649.5,72],[-698,72,true],[-698,84.57],[-698,72],
  [-622,72],[-525,72],[-520.51,72],[-520.51,76.6],[-520.51,70],
  [-504.85,70],[-504.85,76.6],[-504.85,70],[-498.79,70],[-498.79,76.7],start];
checkWalk({start,path,min:497,max:500,limit:.1}).catch(err=>{console.error(err);process.exitCode=1});
