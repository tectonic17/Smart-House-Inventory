import type {Product} from '../../../shared/types';
import type {Load} from '../../../hooks/useProducts';
import {DateActionButton} from './DateActionButton';
export function StartStored({product,data,notify}:{product:Product;data:Load;notify:(s:string)=>void}) {const lot=product.purchases.find(l=>l.state==='STORED');return lot?<DateActionButton lot={lot} kind="start" data={data} notify={notify}>Start Using Stored</DateActionButton>:null;}
