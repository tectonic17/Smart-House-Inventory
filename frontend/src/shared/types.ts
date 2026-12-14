export type LotState='STORED'|'IN_USE'|'FINISHED';
export interface Cycle {id:number;startDate:string;finishDate:string;daysUsed:number;calculatedDailyUsage:number;isArchived:boolean}
export interface Lot {id:number;productId:number;quantity:number;unit:string;purchaseDate:string;openedDate:string;state:LotState;notes:string;isArchived:boolean;usageCycle:Cycle|null}
export interface Prediction {status:string;confidence:string;remainingDays:number|null;finishDate:string|null;stats:{average:number;min:number;max:number;median:number;count:number;unit:string}|null;active:Lot|null}
export interface Product {id:number;name:string;category:string;unit:string;notes:string;selected:boolean;purchases:Lot[];prediction:Prediction;recommendation:{type:string;priority:number;reason:string;storedLots:number;remainingDays:number|null}}
export interface ProductInput {name:string;category:string;unit:string;notes:string}
export interface PurchaseInput {quantity:number;unit:string;purchaseDate:string;openedDate:string;notes:string;useImmediately:boolean;checkout?:boolean}
