export type LotState='STORED'|'IN_USE'|'FINISHED';
export type PredictionStatus='NO_ACTIVE_INVENTORY'|'PREDICTION_UNAVAILABLE'|'CURRENTLY_USING'|'LIKELY_RUNNING_LOW'|'LIKELY_FINISHED';
export const PREDICTION_STATUSES: PredictionStatus[] = [
  'NO_ACTIVE_INVENTORY',
  'PREDICTION_UNAVAILABLE',
  'CURRENTLY_USING',
  'LIKELY_RUNNING_LOW',
  'LIKELY_FINISHED',
];
export type RecommendationType='BUY_NOW'|'START_USING_STORED'|'BUY_THIS_WEEK'|'BUY_THIS_MONTH'|'SAFE';
export type Confidence='NO_PREDICTION'|'LOW'|'MEDIUM'|'HIGH';
export interface Config {categories:string[];units:Record<string,{dimension:string;factor:number}>}
export interface Cycle {id:number;startDate:string;finishDate:string;daysUsed:number;calculatedDailyUsage:number;isArchived:boolean}
export interface Lot {id:number;productId:number;quantity:number;unit:string;purchaseDate:string;openedDate:string|null;state:LotState;notes:string;isArchived:boolean;usageCycle:Cycle|null}
export interface Prediction {status:PredictionStatus;confidence:Confidence;remainingDays:number|null;finishDate:string|null;stats:{average:number;min:number;max:number;median:number;count:number;unit:string}|null;active:Lot|null}
export interface Product {id:number;name:string;category:string;unit:string;notes:string;selected:boolean;purchases:Lot[];prediction:Prediction;recommendation:{type:RecommendationType;priority:number;reason:string;storedLots:number;remainingDays:number|null}}
export interface ProductInput {name:string;category:string;unit:string;notes:string}
export interface PurchaseInput {quantity?:number;unit?:string;purchaseDate?:string;openedDate?:string|null;notes?:string;useImmediately?:boolean;checkout?:boolean}
