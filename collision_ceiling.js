// EVEZ representational collision diagnostic. Synthetic exhaustive truth table.
// Run: node collision_ceiling.js
// The ceiling is empirical, not a generalization guarantee.
function collisionCeiling(rows, encode) {
  const groups = new Map();
  for (const {x,y} of rows) {
    const key = JSON.stringify(encode(x));
    if (!groups.has(key)) groups.set(key, new Map());
    const counts = groups.get(key);
    counts.set(y, (counts.get(y) || 0) + 1);
  }
  const correct = [...groups.values()].reduce((s,c)=>s+Math.max(...c.values()),0);
  return {observations:rows.length, groups:groups.size, conflictingGroups:[...groups.values()].filter(c=>c.size>1).length, ceiling:correct/rows.length};
}

function run() {
  const rows = Array.from({length:16},(_,i)=>{
    const x=Array.from({length:4},(_,j)=>(i>>j)&1);
    return {x,y:x.reduce((a,b)=>a^b,0)};
  });
  const results = [
    {representation:"first three bits",...collisionCeiling(rows,x=>x.slice(0,3))},
    {representation:"Hamming weight",...collisionCeiling(rows,x=>x.reduce((a,b)=>a+b,0))},
    {representation:"all four bits",...collisionCeiling(rows,x=>x)},
    {representation:"constant",...collisionCeiling(rows,()=>0)}
  ];
  if (results[0].ceiling!==0.5 || results[0].conflictingGroups!==8 || results[1].ceiling!==1 || results[2].ceiling!==1 || results[3].ceiling!==0.5) throw Error("Benchmark invariant failed");
  return results;
}

console.log(JSON.stringify(run(),null,2));
