const assert=require('node:assert/strict');
require('./drive-fixture.cjs')('bike/859/36/0',[async(p,q)=>{
 const log=await p.evaluate(()=>{
  const {driving,by,nearRoad,veh,access,blocked,clearFoot,surf,thingH}=ride;
  for(const f of veh)f.x=null;
  access.leave=()=>{};
  const out=[];
  for(const t of by[4].a){
    const {x,z,s}=t;
    if(x<863||x>1345||Math.abs(z+5)>5&&Math.abs(z-36)>5)continue;
    // Try turning straight out first, then pre-position in tight parallel bays.
    for(const [aimOffset,lead,back] of [[1.12,3.2,0],[.45,4,0],[.8,2.3,0],[1.6,3,0],[1,4,9],[1,3,11],[.7,3,13]]){
      const sn=Math.sin(s),cs=Math.cos(s),player={x,z,h:Math.PI-s,dist:0,y:surf(x,z)};
      const door=[[1.6,0],[-1.6,0],[0,3.1],[0,-3.1],[1.48,1],[-1.48,1]].find(([side,along])=>{
        const X=x+cs*side+sn*along,Z=z-sn*side+cs*along;
        if(!clearFoot(X,Z,.3)||blocked(X,Z))return false;
        Object.assign(player,{x:X,z:Z,h:Math.atan2(x-X,Z-z),y:surf(X,Z)});
        return driving.nearby(player)?.parked===t;
      });
      const road=nearRoad(x,z);
      const ok=!!door&&driving.enter(player,player,0);
      if(!ok)throw Error("door "+x);
      const mid=X=>road.r.i===708?-5.4:road.r.i===258?-4.4-(X-857.8)/312:X<1169.7?36.5-(X-857.9)/312:35.5-(X-1169.7)/385;
      const side=Math.sign(z-mid(x)),parallel=x>1175&&z>0;
      const dir=parallel?1:Math.sign(-cs*side),east=dir*Math.sign(sn);
      let fail=false;
      for(let i=0;i<Math.abs(back)+10&&back;i++){
        const brake=i>=Math.abs(back);
        driving.move(player,.05,{gas:brake?0:-dir,steer:Math.sign(back)*side*east*dir,brake,wet:0},0);
        if(!brake&&driving.car.brake){fail=true;break}
      }
      for(let i=0;!fail&&i<175;i++){
        const {x:X,z:Z,h,v}=player;
        const aim=east*dir*Math.PI/2+east*Math.atan((mid(X)-side*aimOffset-Z)/lead);
        const steer=dir*Math.max(-1,Math.min(1,Math.atan2(Math.sin(aim-h),Math.cos(aim-h))*3));
        const brake=(X-x)*east>10;
        driving.move(player,.05,{gas:brake||Math.abs(v)>2.9?0:dir,steer,brake,wet:0},0);
        if(!brake&&driving.car.brake){fail=true;break}
        if(brake&&!player.v)break;
      }
      fail=fail||Math.abs(player.x-x)<10||!!player.v||player.on.e>-.5;
      out.push({x,z,s,back,lead,aimOffset,dir,east,dx:+(player.x-x).toFixed(2),dz:+(player.z-z).toFixed(2),fail,e:player.on.e});

      if(ok){driving.park();t.taken=false;ride.indexCar(thingH,t)}
      if(!fail)break;
    }
  }
  ride.render();
  if(ride.R.getContext().getError())throw Error('GL error');
  return [...new Map(out.map(t=>[t.x+','+t.z,t])).values()];
 });
 assert.equal(log.length,100);
 assert.deepEqual(log.filter(t=>t.fail),[]);
 console.log(q,log.length,'cars driven 10 m,',log.filter(t=>t.back).length,'pre-positioned');
}],false)
