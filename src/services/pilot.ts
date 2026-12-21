import type { Restaurant } from '../types';

const base = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/,'');
export const pilotEnabled = Boolean(base);
export type Account = {token:string;user:{id:string;email:string}};
export type OwnerListing = Restaurant & {status:'pending'|'approved'|'rejected'};
export type ListingInput = {name:string;address:string;cuisines:string[];menu:string[];price:string;lat:number;lng:number;hours:string;confirmed:boolean};

export async function pilotRequest<T>(path:string, method='GET', body?:unknown, token?:string):Promise<T> {
  if(!base) throw new Error('Pilot backend is not configured.');
  const url = new URL(base);
  if(url.protocol!=='https:' && !(__DEV__ && url.protocol==='http:')) throw new Error('Use HTTPS for the hosted API.');
  const response = await fetch(base+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});
  const data = await response.json();
  if(!response.ok) throw new Error(typeof data.error==='string'?data.error:'Request failed.');
  return data as T;
}
export const signIn = (email:string,password:string,register:boolean,code:string) => pilotRequest<Account>(register?'/api/signup':'/api/login','POST',{email,password,code});
export const fetchFavourites = (token:string) => pilotRequest<string[]>('/api/my/favourites','GET',undefined,token);
export const setFavourite = (token:string,id:string,save:boolean) => pilotRequest('/api/my/favourites/'+encodeURIComponent(id),save?'PUT':'DELETE',undefined,token);
export const getOwnerListings = (token:string) => pilotRequest<OwnerListing[]>('/api/my/businesses','GET',undefined,token);
export const saveListing = (token:string,input:ListingInput,id?:string) => pilotRequest<OwnerListing>('/api/my/businesses'+(id?'/'+encodeURIComponent(id):''),id?'PUT':'POST',input,token);
