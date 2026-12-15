import { describe,it,expect,vi } from 'vitest';
import {compatible,date,dayDiff,normalize,today} from '../backend/src/utils/validation';
import {prediction} from '../backend/src/services/ConsumptionService';
import {recommendation} from '../backend/src/services/ShoppingService';
import type {ProductGraph} from '../backend/src/repositories/ProductRepository';
const dateAt=(n:number)=>new Date(`2026-01-${String(n).padStart(2,'0')}T00:00:00.000Z`);
function product(cycles:number,active=true,stored=0):ProductGraph {const lots=Array.from({length:cycles},(_,i)=>({id:i+1,productId:1,quantity:1,unit:'kg',purchaseDate:dateAt(1),openedDate:dateAt(1),state:'FINISHED',notes:'',isArchived:false,createdAt:dateAt(1),updatedAt:dateAt(1),usageCycle:{id:i+1,purchaseId:i+1,startDate:dateAt(1),finishDate:dateAt(11),daysUsed:10,calculatedDailyUsage:100,isArchived:false,createdAt:dateAt(1),updatedAt:dateAt(1)}}));if(active)lots.push({...lots[0],id:99,productId:1,quantity:1,unit:'kg',purchaseDate:dateAt(1),openedDate:dateAt(1),state:'IN_USE',notes:'',isArchived:false,createdAt:dateAt(1),updatedAt:dateAt(1),usageCycle:null as never});for(let i=0;i<stored;i++)lots.push({...lots[0],id:100+i,productId:1,quantity:999,unit:'kg',purchaseDate:dateAt(1),openedDate:dateAt(1),state:'STORED',notes:'',isArchived:false,createdAt:dateAt(1),updatedAt:dateAt(1),usageCycle:null as never});return {id:1,name:'Rice',category:'Pantry',unit:'kg',notes:'',selected:false,isArchived:false,createdAt:dateAt(1),updatedAt:dateAt(1),purchases:lots} as ProductGraph;}
describe('domain calculations',()=>{
 it('converts compatible dimensions and rejects mismatches',()=>{expect(normalize(2,'kg')).toBe(2000);expect(normalize(1.5,'L')).toBe(1500);expect(compatible('g','kg')).toBe(true);expect(compatible('kg','L')).toBe(false)});
 it('validates calendar dates',()=>{expect(()=>date('2026-02-30','Date')).toThrow();expect(dayDiff(dateAt(1),dateAt(1))).toBe(0)});
 it('does not fabricate a prediction',()=>{const p=prediction(product(0),dateAt(1));expect(p.status).toBe('PREDICTION_UNAVAILABLE');expect(p.finishDate).toBeNull();expect(p.confidence).toBe('NO_PREDICTION')});
 it('uses completed cycles only, elapsed time and confidence levels',()=>{const p=prediction(product(1,true,2),dateAt(5));expect(p.stats?.average).toBe(.1);expect(p.remainingDays).toBe(6);expect(p.status).toBe('LIKELY_RUNNING_LOW');expect(p.confidence).toBe('LOW');expect(prediction(product(2),dateAt(1)).confidence).toBe('MEDIUM');expect(prediction(product(5),dateAt(1)).confidence).toBe('HIGH')});
 it('recommends stored lots before buying',()=>{let p=product(0,false,2);expect(recommendation(p,prediction(p,dateAt(1))).type).toBe('START_USING_STORED');p=product(0,false);expect(recommendation(p,prediction(p,dateAt(1))).type).toBe('BUY_NOW');p=product(1,true,1);expect(recommendation(p,prediction(p,dateAt(9))).type).toBe('START_USING_STORED')});
});

describe('median and boundary regression',()=>{
 it('uses the median rather than the average in the presence of an outlier',()=>{const p=product(3);for(const [i,lot] of p.purchases.filter(l=>l.state==='FINISHED').entries()){lot.quantity=[1,1,10][i];lot.usageCycle!.calculatedDailyUsage=[100,100,1000][i]}const result=prediction(p,dateAt(1));expect(result.stats).toMatchObject({min:.1,max:1,median:.1,count:3});expect(result.stats!.average).toBeCloseTo(.4);expect(result.remainingDays).toBe(10)});
 it('treats exactly zero as low, negative as finished, and seven as low',()=>{expect(prediction(product(1),dateAt(11)).status).toBe('LIKELY_RUNNING_LOW');expect(prediction(product(1),dateAt(12)).status).toBe('LIKELY_FINISHED');expect(prediction(product(1),dateAt(4)).status).toBe('LIKELY_RUNNING_LOW');expect(prediction(product(1),dateAt(3)).status).toBe('CURRENTLY_USING')});
 it('excludes archived cycles, incompatible units and inconsistent cycle snapshots',()=>{const p=product(3);p.purchases[0].usageCycle!.isArchived=true;p.purchases[1].unit='L';p.purchases[2].usageCycle!.daysUsed=0;expect(prediction(p,dateAt(1)).stats).toBeNull()});
 it('preserves inventory state while calculating',()=>{const p=product(1);const before=JSON.stringify(p);prediction(p,dateAt(12));expect(JSON.stringify(p)).toBe(before)});
 it('returns each shopping category at thresholds and explains missing data',()=>{const p=product(1);for(const [day,type] of [[1,'BUY_THIS_MONTH'],[4,'BUY_THIS_WEEK'],[9,'BUY_NOW']] as const)expect(recommendation(p,prediction(p,dateAt(day))).type).toBe(type);const unavailable=product(0);expect(recommendation(unavailable,prediction(unavailable,dateAt(1))).reason).toContain('Insufficient usage history');expect(recommendation(unavailable,prediction(unavailable,dateAt(1))).type).toBe('SAFE')});
});

describe('shopping planning boundaries',()=>{
 it('uses the configured thresholds inclusively',()=>{const p=product(1);const active=p.purchases.find(l=>l.state==='IN_USE')!;for(const [days,type] of [[0,'BUY_NOW'],[2,'BUY_NOW'],[3,'BUY_THIS_WEEK'],[7,'BUY_THIS_WEEK'],[8,'BUY_THIS_MONTH'],[30,'BUY_THIS_MONTH'],[31,'SAFE']] as const){active.quantity=days===0?0.01:days/10;const predicted=prediction(p,days===0?dateAt(2):dateAt(1));expect(recommendation(p,predicted).type).toBe(type)}});
});

it('uses the local calendar day rather than UTC around midnight',()=>{const original=process.env.TZ;try{process.env.TZ='Pacific/Honolulu';vi.useFakeTimers();vi.setSystemTime(new Date('2026-01-02T04:00:00.000Z'));expect(today().toISOString().slice(0,10)).toBe('2026-01-01')}finally{vi.useRealTimers();if(original===undefined)delete process.env.TZ;else process.env.TZ=original}});
