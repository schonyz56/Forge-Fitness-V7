/* V7.1 contextual assessment and non-destructive repair alternatives.
   No changes to the frozen Forge generator or automatic workout modification. */
(function(root){'use strict';
let model=new Map(),loaded=false;
function install(data){if(!data||!Array.isArray(data.movements)||data.movements.length!==178)throw Error('Expected the 178-movement intelligence model');model=new Map(data.movements.map(m=>[m.name.toLowerCase(),m]));loaded=true;return model.size;}
function roundDown(value,step=5){if(!Number.isFinite(value)||value<=0||!Number.isFinite(step)||step<=0)return null;const n=Math.floor((value+1e-9)/step)*step;return n>0?Number(n.toFixed(4)):null;}
function assess(w,p={}){if(!w||w.unavailable)return {verdict:'UNAVAILABLE',findings:[],alternatives:[],workload:[],confidence:'not applicable'};
const findings=[],alternatives=[],workload=[],rounds=w.format==='AMRAP'?null:Number(w.rounds)||1;
for(let i=0;i<(w.movements||[]).length;i++){
 const s=w.movements[i],m=model.get(String(s.name).toLowerCase()),qty=Number(s.quantity??s.reps),unit=s.unit||'reps',total=rounds===null?null:qty*rounds;
 workload.push({name:s.name,perExposure:qty,unit,total,rounds:rounds===null?'unknown until completed':rounds,metadataStatus:m?.evidenceStatus||'not matched'});
 if(!m){findings.push({type:'metadata',message:s.name+': no matching V7.1 profile'});continue;}
 if(m.prescription?.primaryUnit!==unit)findings.push({type:'unit',message:s.name+': model uses '+m.prescription.primaryUnit+'; verify prescription unit'});
 if(!Number.isFinite(qty)||qty<=0)findings.push({type:'invalid',message:s.name+': invalid quantity'});
 const readiness=String(p.levels?.[s.name]||'').toLowerCase();if(readiness==='red')findings.push({type:'restricted',message:s.name+': red capability for this athlete'});
 const load=s.load?.value??s.load,confirmed=Number.isFinite(load)&&load>0;
 if(m.prescription?.loadMode==='externally_loaded_strength'&&!confirmed)findings.push({type:'loading',message:s.name+': working load not confirmed'});
 const ceiling=p.v71LoadCeilings?.[s.name];if(confirmed&&Number.isFinite(ceiling)&&ceiling>0&&load>ceiling){findings.push({type:'load_ceiling',message:s.name+': '+load+' exceeds supplied ceiling '+ceiling});const target=roundDown(ceiling,p.v71LoadIncrement||5);if(target)alternatives.push({kind:'load',index:i,to:target,reason:'Reduce load, preserving repetitions and rounds'});}
 const setCap=p.v71SetLimits?.[s.name];if(unit==='reps'&&Number.isFinite(setCap)&&setCap>0&&qty>setCap){findings.push({type:'set_capacity',message:s.name+': exceeds supplied unbroken-set capacity; breaks may be intentional'});alternatives.push({kind:'reps',index:i,to:Math.floor(setCap),reason:'Optional smaller set; consider planned breaks first'});}
 const totalCap=p.v71TotalLimits?.[s.name];if(total!==null&&unit==='reps'&&Number.isFinite(totalCap)&&totalCap>0&&total>totalCap){findings.push({type:'total_capacity',message:s.name+': '+total+' exceeds supplied total-volume ceiling '+totalCap});const r=Math.floor(totalCap/qty);if(r>=1)alternatives.push({kind:'rounds',to:r,reason:'Optional shorter workout; changes training dose'});}
 }
 const recentWods=(Array.isArray(p.wodHistory)?p.wodHistory:[]).slice(-12);
 const recentStrength=(Array.isArray(p.strengthHistory)?p.strengthHistory:[]).slice(-12);
 const historyContext={completedWods:recentWods.length,strengthSessions:recentStrength.length,
 matchingMovements:workload.map(x=>({name:x.name,priorOccurrences:recentWods.reduce((n,w)=>n+(w.movements||[]).some(m=>m.name===x.name),0)})),
 note:'Historical exposure only. Recorded scores do not establish execution time or fatigue without comparable split data.'};
 const hard=findings.some(x=>['invalid','restricted','load_ceiling'].includes(x.type));return {historyContext,verdict:hard?'ADJUST':'REVIEW REQUIRED',findings,alternatives,workload,clockMinutes:w.format==='AMRAP'?w.timeTarget:null,likelyLimiter:'undetermined without athlete split/rest observations',confidence:loaded?'provisional research metadata; uncalibrated timing/fatigue':'model not loaded',autoRepairApplied:false};}
function preview(w,option,p={}){const copy=JSON.parse(JSON.stringify(w));if(option.kind==='load'){copy.movements[option.index].load={...(typeof copy.movements[option.index].load==='object'?copy.movements[option.index].load:{}),value:option.to,status:'confirmed-preview'};}else if(option.kind==='reps')copy.movements[option.index].reps=option.to;else if(option.kind==='rounds')copy.rounds=Math.min(copy.rounds,option.to);return {workout:copy,assessment:assess(copy,p),requiresCoachReview:true};}
root.FORGE_V71_CONTEXT={install,assess,preview,roundDown,isLoaded:()=>loaded};
})(window);
