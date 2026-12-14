import { THRESHOLDS } from '../constants/domain.js';
import type { ProductGraph } from '../repositories/ProductRepository.js';
import { prediction } from './ConsumptionService.js';
export function recommendation(product:ProductGraph, p=prediction(product)) {
 const stored=product.purchases.filter(l=>l.state==='STORED').length;
 let type:string,reason:string,priority:number;
 if(!p.active) { if(stored) {type='START_USING_STORED';priority=2;reason=`No active lot. You have ${stored} stored ${stored===1?'lot':'lots'} ready to use.`;} else {type='BUY_NOW';priority=1;reason='No active or stored inventory is available.';} }
 else if(p.remainingDays===null) {type='SAFE';priority=5;reason='An active lot is available, but there is not enough history to estimate when it will run out.';}
 else if(p.remainingDays<=THRESHOLDS.low && stored) {type='START_USING_STORED';priority=2;reason='The active lot may run low soon; use a stored lot before buying more.';}
 else if(p.remainingDays<=THRESHOLDS.buyNow) {type='BUY_NOW';priority=1;reason='The active lot may run out very soon and no stored lot is available.';}
 else if(p.remainingDays<=THRESHOLDS.low) {type='BUY_THIS_WEEK';priority=3;reason='The active lot may run low this week.';}
 else if(p.remainingDays<=THRESHOLDS.month && !stored) {type='BUY_THIS_MONTH';priority=4;reason='Plan a purchase this month based on the current estimate.';}
 else {type='SAFE';priority=5;reason=stored?'Stored inventory is available as a backup.':'The active lot is estimated to last beyond the planning window.';}
 return {type,priority,reason,storedLots:stored,remainingDays:p.remainingDays};
}
export function summarize(product:ProductGraph) { const p=prediction(product); return {...product,prediction:p,recommendation:recommendation(product,p)}; }
