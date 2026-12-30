// Sweep both sides of 绿怡东路 and 绿怡南路 past the six twin entrances and parking strip with the game's walking and conversation rigs.
// Walker 3 follows the pavement past zebras without joining a crossing.
// The rider stays across the road so the only motion is the walker’s own.
const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/93.36/-341/3.14',[async(p,q)=>{
  const checks=await p.evaluate(async()=>{
    const {roads,at}=await import('./world.js');
    const {life,blocked,clearFoot,R,render}=ride;
    const {positionOnPath}=await import('./campus-life.js');
    const visitors=life.estate.filter(o=>['martLink','qianse','palmWalk','funingArcade','northPool','breezeTree','convention'].includes(o.path.area));
    if(visitors.length!==8)throw Error('Missing garden visitors');
    for(const {path} of visitors)for(let t=0;t<2*path.half/path.speed;t+=.05){
      const {x,z,h}=positionOnPath(path,t,{});
      for(const d of [-path.dodge,0,path.dodge]){
        const X=x+d*Math.cos(h),Z=z-d*Math.sin(h);
        if(blocked(X,Z)||!clearFoot(X,Z,.32))throw Error('Garden clearance '+[X,Z]);
      }
    }
    const boarding=life.estate.filter(o=>o.path.area==='breezeStop');
    if(boarding.length!==2||boarding.some(({path:{x,z}})=>blocked(x,z)||!clearFoot(x,z,.32)))throw Error('Breeze stop');
    const pair=life.estate.filter(o=>o.path.area==='palmTalk');
    if(pair.length!==2||pair.some(({path:{x,z}})=>blocked(x,z)||!clearFoot(x,z,.32)))throw Error('Palm garden pair');
    const play=life.estate.filter(o=>o.path.area==="sandPlay");
    if(play.length!==3||play.some(({path:{x,z}})=>blocked(x,z)||!clearFoot(x,z,.32)))throw Error("Playground group "+JSON.stringify(play.map(({path:{x,z}})=>[x,z,blocked(x,z),clearFoot(x,z,.32)])));
    const people=life.people.splice(0),results=[];
    // Stop before the estate edge on Twenty-fifth Street.
    const terraces=[...Array.from({length:16},(_,k)=>482+k),68,90,77,78,92,...Array.from({length:14},(_,k)=>586+k),16,650,...Array.from({length:18},(_,k)=>654+k),651,...Array.from({length:10},(_,k)=>673+k),447,574,479,573,617,618,21,619,253,498,481,585,652,653,14,119,120,5,620,621,461,174,251,703,259,261,702,701,700,699,258,709,684,263,686,685,683,10,706,707,708].map(i=>{
      const r=roads[i],end=i===683?144:i===78?115:r.len-5;
      return [r,Math.floor((end-5)/.07),end];
    });
    const avenues=[7,8,17,18,568,192,6,457,458,722,723,724,333,437,439,243,245,1049,11,67,268,282,459,569,705,622,647].map(i=>{
      const r=roads[i],end=r.len-5;
      return [r,Math.floor((end-5)/.1),end,.1];
    });
    for(const [r,steps,end,step=.07] of [...avenues,...terraces,
      // Only the north stem has two walks. Restart at the split to
      // exercise incoming walkers from both directions on each section.
      [roads[85],2309,235.9,.1],[roads[85],Math.floor((roads[85].len-241)/.1),roads[85].len-5,.1],
      [roads[332],669,71.9,.1],[roads[332],Math.floor((roads[332].len-77)/.1),roads[332].len-5,.1],
      // West loop, past 月明轩, 迎风阁 and the hilltop checkpoint.
      [roads[20],27880,1957],[roads[580],9640,681],[roads[4],20000,1406],[roads[687],6400,453],[roads[48],9600,694],
      [roads[692],3090,222],[roads[689],3370,241],[roads[693],4740,337],[roads[672],2480,179],
      [roads[694],2520,182],[roads[695],2520,189],[roads[696],2520,182],[roads[697],2520,182],
      // Outer curves travel farther than the centreline. Use 1.4 m/s.
      [roads[474],12042,849],[roads[567],8585,619],
      [roads[649],16120,1706,.1],[roads[224],16340,1640,.1],
      [roads[9],13454,956.98],[roads[230],1185,82.99],[roads[230],12613,965.94],
      [roads[688],4328,303],[roads[688],282,322.8],
      [roads[698],12600,895],[roads[690],2770,199],[roads[691],3270,234]])
    for(const side of r.i===687?[-1]:[-1,1])for(const dir of [1,-1])for(const chat of [false,true]){
      // On the divided roads test both incoming sides. Both must join
      // the outer pavement. Keep the rider across from that pavement.
      const outer=r.i===474||r.i===649||r.i===224||r.i===688&&end>303||r.i===230&&end<83||[120,7,8,17,18,568,722,724,333,11,282].includes(r.i)||r.i===332&&end>=72||r.i===85&&end<236;
      const shared=r.i===486||r.i===493||r.i===619||r.i===587||r.i===597||r.i===658?1:r.i===16||r.i===650||r.i>=654&&r.i<=671||r.i===495||r.i===21||r.i>=586&&r.i<=599?-1:0;
      const observer=outer?1:shared||side;
      const group=chat?people.slice(0,2):[people[3]];
      life.people.splice(0,life.people.length,...group);
      const start=end-(dir===1?steps*step:0);
      for(const o of group)Object.assign(o,{r,d:start,dir,side,x:null,sp:0,v:0,plan:null,cross:null});
      let samples=0,misses=[];
      for(let i=0;i<=steps;i++){
        const d=start+dir*i*step;
        // Advance the station directly so random turns cannot leave this road.
        for(const o of group){o.d=d;if(chat)o.x=null}
        const [x,z,u,v]=at(r,d);
        life.update(.05,x+v*observer*4,z-u*observer*4,true,99,null);
        for(const o of group){
          if(o.r!==r||shared&&o.side!==shared||outer&&o.side!==1||!Number.isFinite(o.x+o.z))throw Error("Route "+[r.i,d,dir,side,chat]);
          if(blocked(o.x,o.z)||!clearFoot(o.x,o.z,.32))misses.push([o.x,o.z]);
          samples++;
        }
      }
      if(Math.abs(group[0].d-start-dir*steps*step)>.1)throw Error('Incomplete walk '+[dir,chat,group[0].d,group[0].x,group[0].z,group[0].cross,group[0].dir]);
      results.push({road:r.i,side,dir,chat,samples,misses:misses.length,first:misses[0],last:misses.at(-1)});
    }
    render();
    if(R.getContext().getError())throw Error('WebGL');
    return results;
  });
  console.log(q,checks.reduce((n,r)=>n+r.samples,0),"samples on",new Set(checks.map(r=>r.road)).size,"roads");
  for(const r of checks)assert.equal(r.misses,0,JSON.stringify(r));
}],false);
