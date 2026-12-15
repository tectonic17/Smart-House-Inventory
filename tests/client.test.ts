import {describe,it,expect,afterEach} from 'vitest';
import {AxiosError,AxiosHeaders} from 'axios';
import {api,client} from '../frontend/src/shared/services/api';
const original=client.defaults.adapter;
afterEach(()=>{client.defaults.adapter=original});
describe('Axios response interceptor',()=>{it('unwraps a standard success envelope',async()=>{client.defaults.adapter=async config=>({data:{success:true,message:'ok',data:{id:3},errors:null},status:200,statusText:'OK',headers:{},config});expect(await api.get('/products/3')).toEqual({id:3})});it('exposes the standard error message',async()=>{client.defaults.adapter=async config=>{throw new AxiosError('Bad request','ERR_BAD_REQUEST',config,undefined,{data:{success:false,message:'Quantity must be positive.',data:null,errors:['Quantity must be positive.']},status:400,statusText:'Bad Request',headers:new AxiosHeaders(),config})};await expect(api.post('/purchases',{})).rejects.toThrow('Quantity must be positive.')})});
