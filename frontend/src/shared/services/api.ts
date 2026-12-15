import axios from 'axios';
export const client=axios.create({baseURL:'/api'});
client.interceptors.response.use(response=>response.data.data,error=>Promise.reject(new Error(error.response?.data?.message || error.message || 'Request failed.')));
export const api={get:<T>(url:string)=>client.get<unknown,T>(url),post:<T>(url:string,data?:unknown)=>client.post<unknown,T>(url,data),put:<T>(url:string,data?:unknown)=>client.put<unknown,T>(url,data),delete:<T>(url:string,data?:unknown)=>client.delete<unknown,T>(url,{data})};
