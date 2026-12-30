// Hold the steering through the stop, then set the next angle before
// moving off. Positive ticks drive forward and negative ticks reverse.
const leg=(ticks,steer)=>[[12,0,steer],[Math.abs(ticks),ticks<0?-.59375:.2,steer],[12,0,steer]];
const check=require('./aisle-fixture.cjs')('deep garden',[
  // 青怡六街. Use the paved strip beside the drums to reach the bend.
  [78,-260.7,-257.6,[...leg(52,.5),...leg(44,0)]],
  [78,-249.2,-257.6,[...leg(36,1),...leg(76,-1),...leg(16,0)]],
  [78,-246.1,-257.6,[...leg(30,.5),...leg(26,1),...leg(70,0),...leg(36,-.5),...leg(8,1)]],
  [78,-239.9,-257.6,[...leg(-40,-1),...leg(-92,0),...leg(24,1),...leg(36,-.5)]],
  [78,-236.8,-257.6,[...leg(36,.5),...leg(24,1),...leg(115,0),...leg(34,-.5),...leg(4,1)]],
  [78,-233.7,-257.6,[...leg(32,.5),...leg(26,1),...leg(135,0),...leg(38,-.5),...leg(8,1)]],
  [78,-230.6,-257.6,[...leg(32,.5),...leg(26,1),...leg(150,0),...leg(34,-.5),...leg(4,1)]],
  [78,-221.9,-257.6,[...leg(-40,1),...leg(230,0),...leg(56,-.5),...leg(16,1)]],
  [78,-218.8,-257.6,[...leg(38,.5),...leg(24,1),...leg(205,0),...leg(42,-.5),...leg(10,1)]],
  [78,-215.7,-257.6,[...leg(30,.5),...leg(28,1),...leg(220,0),...leg(44,-.5),...leg(10,1)]],
  [78,-209.5,-257.6,[...leg(-40,1),...leg(280,0),...leg(54,-.5),...leg(18,1)]],
  [78,-206.4,-257.6,[...leg(38,.5),...leg(24,1),...leg(270,0),...leg(42,-.5),...leg(10,1)]],
  [78,-174.5,-257.9,[...leg(18,0),...leg(36,1),...leg(115,0)]],
  [78,-170.9,-257.9,[...leg(-10,0),...leg(65,-.5),...leg(70,1)]],
  // Villa returns on the west side of 福怡路. Stay inside the fence.
  [1097,-505.8,555.4,[...leg(34,.5),...leg(36,-.5),...leg(105,0),...leg(100,.5),...leg(12,-1)]],
  [1097,-505.8,564.2,[...leg(-18,.5),...leg(30,-.5),...leg(24,1),...leg(-145,0),...leg(-50,-1),...leg(-10,1)]],
  [1097,-505.8,571.8,[...leg(22,1),...leg(54,-.5),...leg(64,.5),...leg(22,1)]],
  [1097,-505.8,578.9,[...leg(-26,0),...leg(-110,-.5),...leg(16,-1)]],
  [1098,-506.2,688.3,[...leg(90,0),...leg(38,-.5),...leg(26,1),...leg(42,-1)]],
  [1104,-505.9,731.6,[...leg(-116,.5),...leg(4,-1)]],
  // The rear space between two E区 blocks has its own northern exit.
  // Turn before reaching the planted edge. Recenter between corrections.
  [676,375.25,156.4,[[-62,0],[-12,-1],[9,1],[-12,-1],[-9,-1],[62,1],[38,1]]
    .flatMap(([n,s])=>[[Math.abs(n),n>0 ? .2 : -.59375,s],[12,0,s],[5,0,0]])]
]);
module.exports=check;
if(require.main===module)require('./drive-fixture.cjs')('bike/-254/-244/0',[check],true,21);
