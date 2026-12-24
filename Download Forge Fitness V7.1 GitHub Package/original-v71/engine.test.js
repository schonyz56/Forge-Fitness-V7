const assert=require('node:assert/strict');const fs=require('node:fs');const engine=require('./engine.js');const lib=JSON.parse(fs.readFileSync(__dirname+'/movement-model.json')).movements;
assert.equal(lib.length,178);assert.equal(engine.roundLoad(108),105);assert.equal(engine.roundLoad(110),110);assert.equal(engine.roundLoad(108,2.5),107.5);
let p={objective:'mixed conditioning',format:'AMRAP',minutes:20,skillTier:5,equipment:[...new Set(lib.flatMap(x=>x.equipment))]};
for(let i=1;i<=100;i++){let w=engine.generate(lib,p,i);assert.equal(w.status,'constructed');assert.equal(w.review.clockMinutes,20);assert(w.movements.length>=2);assert(w.movements.every(m=>m.quantity>0));assert(w.movements.every(m=>lib.some(x=>x.id===m.id)));assert.deepEqual(w,engine.generate(lib,p,i));}
let w=engine.generate(lib,{...p,restricted:['Air squat'],capabilities:{'Deadlift':'red'}},3);assert(w.movements.every(m=>!['Air squat','Deadlift'].includes(m.name)));
let b=engine.generate(lib,{...p,format:'RFT'},4);assert(b.rounds>0);assert(b.review.volume!=='Unknown until AMRAP completed');
console.log('PASS: 178 library, 100 deterministic constructions, AMRAP/RFT, restrictions, practical loads');
