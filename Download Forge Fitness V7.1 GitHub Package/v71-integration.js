/* V7.1 staged full-app integration: read-only coaching review, no workout selection changes. */
(function(root){'use strict';const F=root.FORGE;if(!F||typeof F.generateWod!=='function')throw Error('Forge WOD engine required');
function evaluate(workout,athlete){if(!workout||workout.unavailable)return {verdict:'UNAVAILABLE',findings:[],confidence:'not applicable'};
const findings=[],total={};for(const m of workout.movements||[]){const unit=m.unit||'reps',qty=Number(m.quantity??m.reps);if(!Number.isFinite(qty)||qty<=0)findings.push({kind:'prescription',message:m.name+': invalid dose'});
if(m.load?.status==='needs_confirmation'||m.loadStatus==='needs_confirmation')findings.push({kind:'loading',message:m.name+': confirm athlete working weight'});
if(workout.format!=='AMRAP'&&Number.isFinite(workout.rounds))total[m.name]=(total[m.name]||0)+qty*workout.rounds;
const readiness=athlete?.levels?.[m.name];if(readiness==='Red'||readiness==='red')findings.push({kind:'athlete',message:m.name+': athlete capability restriction'});
}
return {verdict:findings.some(f=>f.kind==='athlete'||f.kind==='prescription')?'ADJUST':'REVIEW REQUIRED',findings,totalVolume:workout.format==='AMRAP'?null:total,clockMinutes:workout.format==='AMRAP'?workout.timeTarget:null,confidence:'No calibrated athlete timing/fatigue prediction',stimulus:'Coach review required; intentional muscular fatigue is not a defect',autoRepairApplied:false};}
const original=F.generateWod;
function activeGenerate(p,day){
 const lib=root.FORGE_V71_LIBRARY,engine=root.ForgeV71;
 if(!engine||!Array.isArray(lib)||lib.length!==178)return {unavailable:true,reason:'V7.1 engine or movement library failed to load. No legacy workout substituted.'};
 const equipment=Array.isArray(p.equipment)?p.equipment:Object.entries(p.equipment||{}).filter(([,v])=>v===true).map(([k])=>k);
 const capabilities=Object.fromEntries(Object.entries(p.levels||{}).map(([k,v])=>[k,String(v).toLowerCase()]));
 const duration=Number(p.settings?.duration)||30;
 const objectives=['strength endurance','sustained conditioning','mixed conditioning'];
 const seed=(Date.now()^Math.floor(Math.random()*0xffffffff))>>>0;
 let result;
 try{result=engine.generate(lib,{equipment,capabilities,skillTier:Math.max(1,Math.min(5,Number(p.skillTier||3))),objective:objectives[seed%3],minutes:Math.max(8,Math.min(30,duration)),format:seed%2?'AMRAP':'RFT',workingLoads:p.workingLoads||{},loadCeilings:p.v71LoadCeilings||{},loadIncrement:5},seed);}
 catch(e){return {unavailable:true,reason:'V7.1 could not construct a workout: '+e.message};}
 if(result.status!=='constructed')return {unavailable:true,reason:'V7.1 could not construct a workout for this athlete.'};
 const moves=result.movements.map(m=>({name:m.name,quantity:m.quantity,reps:m.quantity,unit:m.unit||'reps',role:m.role,load:m.loadStatus==='not_required'?{value:null,status:'not-required'}:m.load==null?{value:null,status:'needs-selection'}:{value:m.load,status:'confirmed'}}));
 return {id:'v71-'+seed,name:'V7.1 '+result.objective.toUpperCase(),scheme:'v71',format:result.format==='RFT'?'For Time':'AMRAP',stimulus:result.objective,timeTarget:result.format==='AMRAP'?result.minutes:duration,estimatedMinutes:result.format==='AMRAP'?result.minutes:null,rounds:result.rounds||1,movements:moves,created:new Date().toISOString(),source:'Forge V7.1 original constructor',v71Seed:seed,v71OriginalReview:result.review};
}
F.generateWod=function(...args){const w=activeGenerate(args[0]||{},args[1]||[]);if(w&&!w.unavailable){w.v71Review=evaluate(w,args[0]);
if(root.ForgeCoach){const p=args[0]||{};const adapted={format:w.format==='AMRAP'?'AMRAP':'RFT',minutes:w.timeTarget||null,rounds:w.rounds||1,movements:(w.movements||[]).map(m=>({name:m.name,quantity:Number(m.quantity??m.reps),unit:m.unit||'reps',load:typeof m.load==='object'?m.load.value??null:m.load??null,loadStatus:m.load?.status||m.loadStatus||null}))};
const athlete={capabilities:Object.fromEntries(Object.entries(p.levels||{}).map(([k,v])=>[k,String(v).toLowerCase()])),loadCeilings:p.v71LoadCeilings||{},maxSustainableRepsPerSet:p.v71SetLimits||{},maxTotalReps:p.v71TotalLimits||{}};
w.originalV71Review=root.ForgeCoach.assess(adapted,athlete);}}
return w;};
root.FORGE_V71={evaluate,originalGenerator:original,mode:'original V7.1 active constructor'};
if(root.FORGE_V71_CONTEXT){fetch('data/v71-movement-model.json').then(r=>{if(!r.ok)throw Error('V7.1 model fetch failed');return r.json();}).then(data=>root.FORGE_V71_CONTEXT.install(data)).catch(err=>{root.FORGE_V71.modelError=String(err);});}
})(window);
