// @vitest-environment jsdom
import React from 'react';
import {afterEach,describe,it,expect,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {Shopping} from '../frontend/src/features/shopping/Shopping';
import {api} from '../frontend/src/shared/services/api';
import type {Product,Lot} from '../frontend/src/shared/types';
import type {Load} from '../frontend/src/hooks/useProducts';
const lot={id:1,productId:1,quantity:1,unit:'kg',purchaseDate:'2026-01-01',openedDate:null,state:'STORED',notes:'',isArchived:false,usageCycle:null} as Lot;
const product={id:1,name:'Rice',category:'Pantry',unit:'kg',notes:'',selected:true,purchases:[lot],prediction:{status:'NO_ACTIVE_INVENTORY',confidence:'NO_PREDICTION',remainingDays:null,finishDate:null,stats:null,active:null},recommendation:{type:'START_USING_STORED',priority:2,reason:'Use a stored lot first.',storedLots:1,remainingDays:null}} as Product;
const load=():Load=>({products:[product],loading:false,error:'',refresh:vi.fn().mockResolvedValue(true),clearSelected:vi.fn()});
afterEach(()=>{cleanup();vi.restoreAllMocks()});
describe('Shopping pages',()=>{
 it.each([false,true])('shows stored-lot action and backend reason in mode=%s',async mode=>{vi.spyOn(api,'post').mockResolvedValue({});const data=load(),notify=vi.fn();render(<MemoryRouter><Shopping data={data} mode={mode} notify={notify} onPurchase={()=>{}}/></MemoryRouter>);expect(screen.getByText('Use a stored lot first.')).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:'Start Using Stored'}));fireEvent.click(screen.getByRole('button',{name:'Start using'}));await waitFor(()=>expect(api.post).toHaveBeenCalledOnce());expect(data.refresh).toHaveBeenCalledOnce()});
 it('requires temporary confirmation before purchase',()=>{const onPurchase=vi.fn();render(<MemoryRouter><Shopping data={load()} mode notify={()=>{}} onPurchase={onPurchase}/></MemoryRouter>);const button=screen.getByRole('button',{name:'Purchased'}) as HTMLButtonElement;expect(button.disabled).toBe(true);fireEvent.click(screen.getByRole('checkbox'));fireEvent.click(button);expect(onPurchase).toHaveBeenCalledWith(product)});
 it('reports a successful selection separately from a failed refresh',async()=>{vi.spyOn(api,'put').mockResolvedValue({});const data={...load(),refresh:vi.fn().mockResolvedValue(false)},notify=vi.fn();render(<MemoryRouter><Shopping data={data} mode={false} notify={notify} onPurchase={()=>{}}/></MemoryRouter>);fireEvent.click(screen.getByRole('button',{name:'On your list'}));await waitFor(()=>expect(notify).toHaveBeenCalledWith('Selection saved, but refresh failed. Please retry.'))});
 it('keeps the date dialog open when starting a stored lot conflicts',async()=>{vi.spyOn(api,'post').mockRejectedValue(new Error('Another lot is already in use'));render(<MemoryRouter><Shopping data={load()} mode={false} notify={()=>{}} onPurchase={()=>{}}/></MemoryRouter>);fireEvent.click(screen.getByRole('button',{name:'Start Using Stored'}));fireEvent.click(screen.getByRole('button',{name:'Start using'}));expect(await screen.findByText('Another lot is already in use')).toBeTruthy();expect(screen.getByRole('dialog')).toBeTruthy()});
});
