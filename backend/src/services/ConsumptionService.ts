import type { ProductGraph } from '../repositories/ProductRepository.js';
import { THRESHOLDS, UNITS, type Unit } from '../constants/domain.js';
import { compatible, dayDiff, normalize, today } from '../utils/validation.js';
export function prediction(product:ProductGraph, now=today()) {
 const active=product.purchases.find(p=>!p.isArchived && p.state==='IN_USE');
 const pu=product.unit as Unit;
 const values=product.purchases.flatMap(p=>{ const c=p.usageCycle; const u=p.unit as Unit; if(p.isArchived||p.state!=='FINISHED'||!c||c.isArchived||!UNITS[u]||!UNITS[pu]||!compatible(u,pu)||!p.openedDate||!Number.isFinite(p.quantity)||p.quantity<=0||!Number.isFinite(c.daysUsed)||c.daysUsed<=0||c.finishDate<c.startDate||c.startDate.getTime()!==p.openedDate.getTime()||c.daysUsed!==Math.max(1,dayDiff(c.startDate,c.finishDate))) return []; const calculated=normalize(p.quantity,u)/c.daysUsed; if(!Number.isFinite(c.calculatedDailyUsage)||Math.abs(c.calculatedDailyUsage-calculated)>Math.max(1e-9,calculated*1e-9)) return []; return [calculated]; }).sort((a,b)=>a-b);
 const count=values.length, confidence=count===0?'NO_PREDICTION':count===1?'LOW':count<5?'MEDIUM':'HIGH';
 const avg=count?values.reduce((a,b)=>a+b/count,0):null;
 const median=count?values[Math.floor((count-1)/2)]/2+values[Math.floor(count/2)]/2:null;
 const stats=avg===null?null:{average:avg/UNITS[pu].factor,min:values[0]/UNITS[pu].factor,max:values[count-1]/UNITS[pu].factor,median:median!/UNITS[pu].factor,count,unit:pu};
 let remainingDays:number|null=null, finishDate:string|null=null, status='NO_ACTIVE_INVENTORY';
 if(active) { status='PREDICTION_UNAVAILABLE'; const au=active.unit as Unit; if(median && active.openedDate && Number.isFinite(active.openedDate.getTime()) && UNITS[au] && compatible(au,pu) && Number.isFinite(active.quantity) && active.quantity>0) { const duration=normalize(active.quantity,au)/median; if(Number.isFinite(duration) && duration<3650000){remainingDays=Math.floor(duration-Math.max(0,dayDiff(active.openedDate,now))); const end=new Date(active.openedDate.getTime()+Math.floor(duration)*86400000); finishDate=end.toISOString().slice(0,10); status=remainingDays<0?'LIKELY_FINISHED':remainingDays<=THRESHOLDS.low?'LIKELY_RUNNING_LOW':'CURRENTLY_USING';} } }
 return {status,confidence,remainingDays,finishDate,stats,active};
}
