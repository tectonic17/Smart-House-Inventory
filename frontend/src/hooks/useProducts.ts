import {useCallback,useEffect,useState} from 'react';
import {api} from '../shared/services/api';
import type {Product} from '../shared/types';
export type Load={products:Product[];loading:boolean;error:string;refresh:()=>Promise<boolean>;clearSelected:(id:number)=>void};
export function useProducts():Load {
 const [products,setProducts]=useState<Product[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState('');
 const refresh=useCallback(async()=>{try{const data=await api.get<Product[]>('/products');setProducts(data);setError('');return true}catch{setError('Could not refresh inventory. The displayed list may be out of date.');return false}finally{setLoading(false)}},[]);
 useEffect(()=>{void refresh()},[refresh]);
 const clearSelected=(id:number)=>setProducts(items=>items.map(p=>p.id===id?{...p,selected:false}:p));
 return {products,loading,error,refresh,clearSelected};
}
