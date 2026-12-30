const checkWalk=require('./check-walk.cjs');
(async()=>{
 const {doorPoint}=await import('../haiqing-hall-plan.js');
 const start=[-712.8739171854036,162.2436513792282,2.183333883405193];
 const round=[[-712,161],[-715.7,158.4],[-718.5,154.9],[-715.7,158.4],[-712,161],start.slice(0,2)];
 const steps=[doorPoint(0,25.3),doorPoint(0,21.02),[...doorPoint(0,19.12),true],doorPoint(-.84,19.12),doorPoint(.84,19.12),doorPoint(0,19.12),doorPoint(0,25.3),start.slice(0,2)];
 const path=[...round,...steps];
 const d=path.reduce((n,[x,z],i)=>{const [a,b]=path[i-1]||start;return n+Math.hypot(x-a,z-b)},0);
 await checkWalk({start,path,min:d-.1,max:d+.1,limit:.2});
})().catch(e=>{console.error(e);process.exitCode=1});
