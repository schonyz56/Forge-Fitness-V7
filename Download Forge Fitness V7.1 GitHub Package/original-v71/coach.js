(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.ForgeCoach=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
function roundDown(value,step=5){if(!Number.isFinite(value)||value<=0)return null;step=Number.isFinite(step)&&step>0?step:5;let x=Math.floor((value+1e-9)/step)*step;return x>0?Number(x.toFixed(4)):null;}
function assess(w,p={}){const findings=[],volume={},options=[];let blocking=false;for(let i=0;i<w.movements.length;i++){
 const m=w.movements[i],n=m.name,qty=m.quantity;const total=w.format==='RFT'?qty*w.rounds:null;volume[n]={perExposure:qty,total,unit:m.unit};
 if(p.capabilities?.[n]==='red'){findings.push({kind:'restricted',name:n,reason:'Athlete red restriction'});blocking=true;}
 const ceiling=p.loadCeilings?.[n];if(m.load!==null&&m.load!==undefined&&Number.isFinite(ceiling)&&m.load>ceiling){findings.push({kind:'load',name:n,reason:`${m.load} exceeds athlete load ceiling ${ceiling}`});const to=roundDown(ceiling,p.loadIncrement||5);if(to)options.push({kind:'load',index:i,to,reason:'Lower load without changing volume'});}
 const setCap=p.maxSustainableRepsPerSet?.[n];if(m.unit==='reps'&&Number.isFinite(setCap)&&setCap>0&&qty>setCap){findings.push({kind:'set',name:n,reason:`${qty} reps exceeds reported unbroken-set capacity ${setCap}`});options.push({kind:'reps',index:i,to:Math.floor(setCap),reason:'Optional: lower reps; breaks may be preferable'});}
 const totalCap=p.maxTotalReps?.[n];if(total!==null&&m.unit==='reps'&&Number.isFinite(totalCap)&&totalCap>0&&total>totalCap){findings.push({kind:'total',name:n,reason:`${total} total reps exceeds athlete-reported volume ceiling ${totalCap}`});const rounds=Math.floor(totalCap/qty);if(rounds>=1)options.push({kind:'rounds',to:rounds,reason:'Optional: fewer rounds changes total training dose'});}
 if(m.loadStatus==='needs_confirmation')findings.push({kind:'load_unknown',name:n,reason:'Working load must be confirmed'});
 }
 const hasCritical=findings.some(f=>['restricted','load'].includes(f.kind));return {verdict:blocking?'REJECT FOR THIS ATHLETE':hasCritical?'ADJUST':'REVIEW REQUIRED',findings,volume,repairOptions:options,clockMinutes:w.format==='AMRAP'?w.minutes:null,limitingFactor:'Unknown without measured performance',stimulus:'Coach review required; muscular fatigue is not automatically a defect'};
}
function alternatives(w,p={}){const before=assess(w,p);let result=[];for(const option of before.repairOptions){const candidate=JSON.parse(JSON.stringify(w));if(option.kind==='load'){candidate.movements[option.index].load=option.to;candidate.movements[option.index].loadStatus='athlete_adjusted';}else if(option.kind==='reps')candidate.movements[option.index].quantity=option.to;else if(option.kind==='rounds')candidate.rounds=Math.min(candidate.rounds,option.to);result.push({option,workout:candidate,after:assess(candidate,p)});}return {before,alternatives:result,autoApplied:false};}
return {assess,alternatives,roundDown};
});
