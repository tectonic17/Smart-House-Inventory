// @vitest-environment jsdom
import React, {useState} from 'react';
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,waitFor,within} from '@testing-library/react';
import {Link,MemoryRouter,Route,Routes} from 'react-router-dom';
import {Shopping} from '../frontend/src/features/shopping/Shopping';
import {excludePurchasedFromSavedPositions} from '../frontend/src/features/shopping/scroll';
import {AppContent} from '../frontend/src/app/App';
import {ConfigContext} from '../frontend/src/shared/config';
import {api} from '../frontend/src/shared/services/api';
import type {Product} from '../frontend/src/shared/types';
import type {Load} from '../frontend/src/hooks/useProducts';

const products:Product[]=Array.from({length:4},(_,i)=>({id:i+1,name:`Item ${i+1}`,category:'Pantry',unit:'kg',notes:'',selected:true,purchases:[],prediction:{status:'NO_ACTIVE_INVENTORY',confidence:'NO_PREDICTION',remainingDays:null,finishDate:null,stats:null,active:null},recommendation:{type:'BUY_NOW',priority:1,reason:'No stock.',storedLots:0,remainingDays:null}}));
const config={categories:['Pantry'],units:{kg:{dimension:'mass',factor:1000}}};
let scrollY=0;
let scrollTo:ReturnType<typeof vi.spyOn>;

beforeEach(()=>{
  sessionStorage.clear(); scrollY=0;
  vi.stubGlobal('innerHeight',200);
  Object.defineProperty(window,'scrollY',{configurable:true,get:()=>scrollY});
  scrollTo=vi.spyOn(window,'scrollTo').mockImplementation((_x,y)=>{scrollY=Number(y)});
  vi.spyOn(HTMLElement.prototype,'getBoundingClientRect').mockImplementation(function(this:HTMLElement){
    const root=this.closest('[data-shopping-view]');
    const items=root?Array.from(root.querySelectorAll('[data-shopping-product-id]')):[];
    const index=items.indexOf(this);
    const top=index<0?0:500+index*100-scrollY;
    return {top,bottom:top+100,left:0,right:100,width:100,height:100,x:0,y:top,toJSON(){return {}}} as DOMRect;
  });
});
afterEach(()=>{cleanup();sessionStorage.clear();vi.restoreAllMocks();vi.unstubAllGlobals()});

function NavigationHarness(){
  const [items,setItems]=useState(products);
  const data:Load={products:items,loading:false,error:'',refresh:async()=>true,clearSelected:()=>{}};
  return <Routes>
    <Route path="/shopping" element={<Shopping data={data} mode={false} notify={()=>{}} onPurchase={()=>{}}/>}/>
    <Route path="/shopping-mode" element={<Shopping data={data} mode notify={()=>{}} onPurchase={()=>{}}/>}/>
    <Route path="/products/:id" element={<><button onClick={()=>{excludePurchasedFromSavedPositions(2);setItems(items.filter(p=>p.id!==2))}}>Record purchase</button><Link to="/shopping">Return to shopping</Link></>}/>
  </Routes>;
}

describe('shopping scroll positions (jsdom geometry)',()=>{
  it('restores the list and shopping-mode positions independently in both directions',()=>{
    render(<MemoryRouter initialEntries={['/shopping']}><NavigationHarness/></MemoryRouter>);
    scrollY=600;
    fireEvent.click(screen.getByRole('link',{name:/^shopping mode/i}));
    scrollY=700;
    fireEvent.click(screen.getByRole('link',{name:'Back to list'}));
    expect(scrollY).toBe(600);
    fireEvent.click(screen.getByRole('link',{name:/^shopping mode/i}));
    expect(scrollY).toBe(700);
    expect(scrollTo).toHaveBeenCalled();
  });

  it('restores a neighboring list item when a purchase on Product Details removes an item',()=>{
    render(<MemoryRouter initialEntries={['/shopping']}><NavigationHarness/></MemoryRouter>);
    scrollY=600;
    const next=screen.getByText('Item 3').closest('[data-shopping-product-id]')!;
    expect(next.getBoundingClientRect().top).toBe(100);
    fireEvent.click(screen.getByRole('link',{name:'Item 2'}));
    fireEvent.click(screen.getByRole('button',{name:'Record purchase'}));
    fireEvent.click(screen.getByRole('link',{name:'Return to shopping'}));
    expect(screen.queryByText('Item 2')).toBeNull();
    expect(screen.getByText('Item 3').closest('[data-shopping-product-id]')!.getBoundingClientRect().top).toBe(100);
    expect(scrollY).toBe(500);
  });

  it('preserves a visible neighbor after a successful shopping-mode purchase removes the selected item',async()=>{
    vi.spyOn(api,'get').mockResolvedValueOnce(products).mockResolvedValue(products.map(p=>p.id===2?{...p,selected:false}:p));
    vi.spyOn(api,'post').mockResolvedValue({});
    render(<MemoryRouter initialEntries={['/shopping-mode']}><ConfigContext.Provider value={config}><AppContent/></ConfigContext.Provider></MemoryRouter>);
    await screen.findByText('Item 2');
    scrollY=600;
    const row=screen.getByText('Item 2').closest('[data-shopping-product-id]') as HTMLElement;
    expect(screen.getByText('Item 3').closest('[data-shopping-product-id]')!.getBoundingClientRect().top).toBe(100);
    fireEvent.click(within(row).getByRole('checkbox'));
    fireEvent.click(within(row).getByRole('button',{name:'Purchased'}));
    fireEvent.change(screen.getByLabelText('Quantity'),{target:{value:'1'}});
    fireEvent.click(screen.getByRole('button',{name:'Save purchase'}));
    await waitFor(()=>expect(screen.queryByText('Item 2')).toBeNull());
    await waitFor(()=>expect(screen.getByText('Item 3').closest('[data-shopping-product-id]')!.getBoundingClientRect().top).toBe(100));
    expect(scrollY).toBe(500);
    expect(api.post).toHaveBeenCalledOnce();
  });
});

describe('purchase from the shopping list',()=>{
  it('restores a neighbor after recording a purchase on Product Details and returning to the list',async()=>{
    const updated=products.map(p=>p.id===2?{...p,selected:false,recommendation:{...p.recommendation,type:'SAFE' as const,priority:5,reason:'Stored.'}}:p);
    vi.spyOn(api,'get').mockResolvedValueOnce(products).mockResolvedValue(updated);
    vi.spyOn(api,'post').mockResolvedValue({});
    render(<MemoryRouter initialEntries={['/shopping']}><ConfigContext.Provider value={config}><AppContent/></ConfigContext.Provider></MemoryRouter>);
    await screen.findByRole('link',{name:'Item 2'});
    scrollY=600;
    expect(screen.getByText('Item 3').closest('[data-shopping-product-id]')!.getBoundingClientRect().top).toBe(100);
    fireEvent.click(screen.getByRole('link',{name:'Item 2'}));
    fireEvent.click(screen.getByRole('button',{name:'Add purchase'}));
    fireEvent.change(screen.getByLabelText('Quantity'),{target:{value:'1'}});
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button',{name:'Add purchase'}));
    await screen.findByText('Purchase saved');
    fireEvent.click(screen.getByRole('link',{name:/Shopping list/i}));
    expect(screen.getByText('Item 3').closest('[data-shopping-product-id]')!.getBoundingClientRect().top).toBe(100);
    expect(scrollY).toBe(500);
    expect(api.post).toHaveBeenCalledOnce();
  });
});

describe('checkout scroll edge cases',()=>{
  it('keeps the same neighbor through both the immediate removal and a delayed refresh',async()=>{
    let resolveRefresh:(value:Product[])=>void=()=>{};
    const refresh=new Promise<Product[]>(resolve=>{resolveRefresh=resolve});
    vi.spyOn(api,'get').mockResolvedValueOnce(products).mockReturnValue(refresh);
    vi.spyOn(api,'post').mockResolvedValue({});
    render(<MemoryRouter initialEntries={['/shopping-mode']}><ConfigContext.Provider value={config}><AppContent/></ConfigContext.Provider></MemoryRouter>);
    await screen.findByText('Item 2');scrollY=600;
    const row=screen.getByText('Item 2').closest('[data-shopping-product-id]') as HTMLElement;
    fireEvent.click(within(row).getByRole('checkbox'));fireEvent.click(within(row).getByRole('button',{name:'Purchased'}));
    fireEvent.change(screen.getByLabelText('Quantity'),{target:{value:'1'}});fireEvent.click(screen.getByRole('button',{name:'Save purchase'}));
    await waitFor(()=>expect(screen.queryByText('Item 2')).toBeNull());
    expect(screen.getByText('Item 3').closest('[data-shopping-product-id]')!.getBoundingClientRect().top).toBe(100);
    resolveRefresh([products[3],products[0],{...products[1],selected:false},products[2]]);
    await screen.findByText('Purchase saved');
    expect(screen.getByText('Item 3').closest('[data-shopping-product-id]')!.getBoundingClientRect().top).toBe(100);
  });
  it('does not prevent a purchase if session storage is unavailable',async()=>{
    vi.spyOn(Storage.prototype,'getItem').mockImplementation(()=>{throw new Error('blocked')});
    vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw new Error('blocked')});
    vi.spyOn(api,'get').mockResolvedValue(products);
    vi.spyOn(api,'post').mockResolvedValue({});
    render(<MemoryRouter initialEntries={['/shopping-mode']}><ConfigContext.Provider value={config}><AppContent/></ConfigContext.Provider></MemoryRouter>);
    await screen.findByText('Item 2');
    const row=screen.getByText('Item 2').closest('[data-shopping-product-id]') as HTMLElement;
    fireEvent.click(within(row).getByRole('checkbox'));fireEvent.click(within(row).getByRole('button',{name:'Purchased'}));
    fireEvent.change(screen.getByLabelText('Quantity'),{target:{value:'1'}});fireEvent.click(screen.getByRole('button',{name:'Save purchase'}));
    expect(await screen.findByText('Purchase saved')).toBeTruthy();
  });
});
