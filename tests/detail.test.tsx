// @vitest-environment jsdom
import React from 'react';
import {afterEach,describe,it,expect,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,waitFor,within} from '@testing-library/react';
import {MemoryRouter,Route,Routes} from 'react-router-dom';
import {Detail} from '../frontend/src/features/products/pages/Detail';
import {api} from '../frontend/src/shared/services/api';
import type {Product} from '../frontend/src/shared/types';
const lot={id:1,productId:1,quantity:2,unit:'kg',purchaseDate:'2026-01-01',openedDate:null,state:'STORED',notes:'',isArchived:false,usageCycle:null};
const p={id:1,name:'Rice',category:'Pantry',unit:'kg',notes:'',selected:false,purchases:[lot],prediction:{status:'NO_ACTIVE_INVENTORY',confidence:'NO_PREDICTION',remainingDays:null,finishDate:null,stats:null,active:null},recommendation:{type:'START_USING_STORED',priority:2,reason:'Use stored.',storedLots:1,remainingDays:null}} as Product;
afterEach(()=>{cleanup();vi.restoreAllMocks()});
describe('Product detail',()=>{it('uses a date input instead of a text prompt to start a stored lot',async()=>{vi.spyOn(api,'post').mockResolvedValue({});const refresh=vi.fn().mockResolvedValue(true);render(<MemoryRouter initialEntries={['/products/1']}><Routes><Route path="/products/:id" element={<Detail data={{products:[p],loading:false,error:'',refresh,clearSelected:vi.fn()}} onEdit={()=>{}} onPurchase={()=>{}} notify={()=>{}}/>}/></Routes></MemoryRouter>);fireEvent.click(screen.getByRole('button',{name:'Start using'}));expect(screen.getByLabelText('Opened date').getAttribute('type')).toBe('date');fireEvent.click(within(screen.getByRole('dialog')).getByRole('button',{name:'Start using'}));await waitFor(()=>expect(api.post).toHaveBeenCalledOnce())})});
