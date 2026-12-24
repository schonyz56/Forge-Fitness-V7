(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.ForgeV71=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const roles={
 'strength endurance':[['knee_dominant','hip_hinge'],['upper_push','upper_pull'],['knee_dominant','locomotion','core']],
 'sustained conditioning':[['cyclical','locomotion'],['knee_dominant','hip_hinge'],['upper_push','upper_pull','locomotion']],
 'mixed conditioning':[['cyclical','locomotion'],['hip_hinge','knee_dominant'],['upper_pull','upper_push']]
};
function rng(seed){let a=(Number(seed)||1)>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function pick(items,random){let total=items.reduce((s,x)=>s+x.weight,0),v=random()*total;for(const item of items){v-=item.weight;if(v<=0)return item.m;}return items[items.length-1].m;}
function eligible(m,p){if(p.restricted?.includes(m.name)||p.capabilities?.[m.name]==='red')return false;if((m.function?.skillTier||1)>p.skillTier)return false;return (m.equipment||[]).every(e=>(p.equipment||[]).includes(e));}
function classify(m){let f=m.function?.family||'';if(/run|row|bike|ski|jump_rope|erg/.test(m.name.toLowerCase())||['cyclical','monostructural'].includes(f))return 'cyclical';if(/run|walk|carry|step/.test(m.name.toLowerCase()))return 'locomotion';if(/hinge|posterior/.test(f))return 'hip_hinge';if(/squat|knee/.test(f))return 'knee_dominant';if(/push|press/.test(f))return 'upper_push';if(/pull|row/.test(f))return 'upper_pull';return f;}
function roundLoad(v,increment=5){if(!Number.isFinite(v)||v<=0)return null;return Math.max(increment,Math.floor((v+1e-9)/increment)*increment);}
function generate(library,profile,seed=1){if(!Array.isArray(library)||library.length!==178)throw Error('Expected actual 178-movement library');let p={skillTier:3,equipment:[],objective:'mixed conditioning',minutes:20,format:'AMRAP',...profile};if(!roles[p.objective])throw Error('Unknown objective');let random=rng(seed),used=new Set(),selected=[];for(const options of roles[p.objective]){
 let pool=library.filter(m=>eligible(m,p)&&!used.has(m.id));let ranked=pool.map(m=>{let cat=classify(m);let score=options.includes(cat)?5:0;if(m.function?.primaryPurpose?.includes('conditioning'))score+=1;if(p.recentMovements?.includes(m.name))score*=.6;return {m,weight:Math.max(.01,score)};}).filter(x=>x.weight>=1);
 if(!ranked.length){ranked=pool.map(m=>({m,weight:1}));}if(!ranked.length)break;
 let m=pick(ranked,random);used.add(m.id);selected.push(m);
 }if(selected.length<2)return {status:'unavailable',reason:'Too few eligible movements for a coherent workout'};
 let format=p.format,rounds=format==='RFT'?(p.minutes<=15?3:4):null;
 let movements=selected.map(m=>{let pr=m.prescription||{},unit=pr.primaryUnit||'reps',range=pr.illustrativePerExposureRange||[6,12];let low=Number(range[0]),high=Number(range[1]);if(!Number.isFinite(low)||low<=0)low=6;if(!Number.isFinite(high)||high<low)high=low;let qty=Math.round(low+(Math.min(high,low*1.7)-low)*random());if(unit==='meters'){const transport=/carry|walk|shuttle/i.test(m.name);qty=transport?(random()<.5?40:80):(random()<.5?200:400);}else if(unit==='calories')qty=10+Math.floor(random()*3)*5;else if(unit==='reps')qty=Math.max(8,Math.min(20,Math.round((8+random()*8)/2)*2));if(unit==='seconds')qty=Math.max(10,Math.round(qty/5)*5);let segment={id:m.id,name:m.name,quantity:qty,unit,role:classify(m),load:null,loadStatus:'not_required'};
 if(pr.loadMode==='externally_loaded_strength'){let provided=p.workingLoads?.[m.name];let ceiling=p.loadCeilings?.[m.name];let load=Number.isFinite(provided)&&provided>0?provided:null;if(load!==null&&Number.isFinite(ceiling)&&ceiling>0)load=Math.min(load,ceiling);segment.load=load===null?null:roundLoad(load,p.loadIncrement||5);segment.loadStatus=load===null?'needs_confirmation':'athlete_supplied';}
 return segment;});
 return {status:'constructed',seed,objective:p.objective,format,minutes:format==='AMRAP'?p.minutes:null,rounds,movements,review:review({format,minutes:p.minutes,rounds,movements,objective:p.objective},p)};
}
function review(w,p={}){let findings=[],total={},missing=0;for(const m of w.movements){if(m.loadStatus==='needs_confirmation'){missing++;findings.push(`${m.name}: confirm working weight`);}if(m.quantity<=0)findings.push(`${m.name}: invalid quantity`);if(w.format==='RFT')total[m.name]=(total[m.name]||0)+m.quantity*(w.rounds||1);if(p.capabilities?.[m.name]==='red')findings.push(`${m.name}: restricted for athlete`);}
 return {verdict:findings.some(f=>f.includes('restricted')||f.includes('invalid'))?'ADJUST':'REVIEW REQUIRED',findings,volume:w.format==='RFT'?total:'Unknown until AMRAP completed',clockMinutes:w.format==='AMRAP'?w.minutes:null,performanceConfidence:'Uncalibrated: no reliable athlete timing or fatigue forecast',stimulus:'Requires coach review; overlapping fatigue is not automatically penalized',missingLoads:missing};}
return {generate,review,roundLoad,eligible,classify};
});
