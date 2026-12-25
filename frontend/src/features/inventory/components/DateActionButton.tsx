import {useState,type FormEvent} from 'react';
import {Modal} from '../../../shared/components/Modal';
import {api} from '../../../shared/services/api';
import {today} from '../../../shared/utils';
import type {Lot} from '../../../shared/types';
import type {Load} from '../../../hooks/useProducts';
export function DateActionButton({lot,kind,data,notify,children}:{lot:Lot;kind:'start'|'finish';data:Load;notify:(s:string)=>void;children:string}) {
 const [open,setOpen]=useState(false),[value,setValue]=useState(today()),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 async function submit(e:FormEvent){e.preventDefault();setError('');setBusy(true);try{await api.post(`/purchases/${lot.id}/${kind}`,kind==='start'?{openedDate:value}:{finishDate:value});setOpen(false);const refreshed=await data.refresh();notify(refreshed?kind==='start'?'Lot started':'Lot finished and usage recorded':'Saved, but the inventory refresh failed. Please retry.');}catch(e){setError((e as Error).message)}finally{setBusy(false)}}
 return <><button className="button secondary small" onClick={()=>setOpen(true)}>{children}</button>{open&&<Modal title={kind==='start'?'Start using stored lot':'Finish this lot'} subtitle={kind==='start'?'Choose the actual opening date. If another lot is active, finish it first.':'Choose the date you finished this lot.'} onClose={()=>setOpen(false)}><form className="form" onSubmit={submit}><label>{kind==='start'?'Opened date':'Finish date'}<input type="date" required min={(kind==='start'?lot.purchaseDate:lot.openedDate)?.slice(0,10)} max={today()} value={value} onChange={e=>setValue(e.target.value)}/></label>{error&&<p className="error">{error}</p>}<div className="modal-actions"><button type="button" className="button secondary" onClick={()=>setOpen(false)}>Cancel</button><button className="button primary" disabled={busy}>{busy?'Saving…':kind==='start'?'Start using':'Finish lot'}</button></div></form></Modal>}</>;
}
