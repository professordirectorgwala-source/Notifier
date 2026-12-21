import { createContext, useContext, useState, useRef, type ReactNode } from 'react';
import { toggleId } from './preferences';
import { pilotEnabled, signIn, fetchFavourites, setFavourite, pilotRequest, type Account } from '../services/pilot';

function useLocalPreferences() {
  const [savedBusinesses, setBusinesses] = useState<string[]>([]);
  const [savedEvents, setEvents] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [approxDefault, setApproxDefault] = useState(true);
  const [quietHours, setQuietHours] = useState(true);
  const [quietStart, setQuietStart] = useState('22:00');
  const [quietEnd, setQuietEnd] = useState('06:30');
  const [account,setAccount]=useState<Account|null>(null);
  const [accountError,setAccountError]=useState('');
  const [busy,setBusy]=useState(false);
  const lock=useRef(false);
  async function authenticate(email:string,password:string,register:boolean,code:string) {
    if(lock.current)return; lock.current=true;setBusy(true);setAccountError('');
    try {const session=await signIn(email,password,register,code);const favourites=await fetchFavourites(session.token);setBusinesses(favourites);setAccount(session);}
    catch(e){setAccountError(e instanceof Error?e.message:'Could not sign in.');}
    finally{lock.current=false;setBusy(false);}
  }
  async function logout() {
    if(lock.current)return;lock.current=true;setBusy(true);setAccountError('');
    try{if(account)await pilotRequest('/api/logout','POST',{},account.token);}
    catch(e){setAccountError('Could not revoke remote session. Local session cleared.');}
    finally {setAccount(null);setBusinesses([]);lock.current=false;setBusy(false);}
  }
  async function toggleBusiness(id:string) {
    if(!pilotEnabled){setBusinesses(old=>toggleId(old,id));return;}
    if(lock.current)return;
    if(!account){setAccountError('Sign in from Profile to save a place.');return;}
    lock.current=true;setBusy(true);setAccountError('');
    try{await setFavourite(account.token,id,!savedBusinesses.includes(id));setBusinesses(await fetchFavourites(account.token));}
    catch(e){setAccountError(e instanceof Error?e.message:'Could not save place.');}
    finally{lock.current=false;setBusy(false);}
  }
  return {
    account,accountError,busy,authenticate,logout,
    savedBusinesses, savedEvents, categories, approxDefault, setApproxDefault,
    quietHours, setQuietHours, quietStart, setQuietStart, quietEnd, setQuietEnd,
    toggleBusiness,
    toggleEvent: (id:string) => setEvents(old => toggleId(old,id)),
    toggleCategory: (id:string) => setCategories(old => toggleId(old,id)),
    reset: () => {
      if(!pilotEnabled) setBusinesses([]); setEvents([]); setCategories([]);
      setApproxDefault(true); setQuietHours(true); setQuietStart('22:00'); setQuietEnd('06:30');
    },
  };
}
const Context = createContext<ReturnType<typeof useLocalPreferences> | null>(null);
export function PreferencesProvider({children}:{children:ReactNode}) {
  return <Context.Provider value={useLocalPreferences()}>{children}</Context.Provider>;
}
export function usePreferences() {
  const value = useContext(Context);
  if (!value) throw new Error('PreferencesProvider required');
  return value;
}
