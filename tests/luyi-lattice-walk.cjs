// Stay on the park side past the lamp, bin and balance bike. Enter
// between the striped posts and the blue sign, returning to the north.
require('./check-walk.cjs')({
  start:[105.44,-145,0],bookmark:'bike/105.44/-145/0',
  path:[[106.06,-147.2],[106.06,-149.7],[105.44,-151.5],
    [105.44,-163.75,true],[109.3,-163.75],[109.3,-165.9],
    [115,-165.9,true],[109.3,-165.9],[109.3,-163.75],
    [105.44,-163.75],[105.44,-175,true]],min:53,max:55,limit:.16
});
