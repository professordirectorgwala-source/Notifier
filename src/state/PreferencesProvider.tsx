import { createContext, useContext, useState, type ReactNode } from 'react';
import { toggleId } from './preferences';

function useLocalPreferences() {
  const [savedBusinesses, setBusinesses] = useState<string[]>([]);
  const [savedEvents, setEvents] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [approxDefault, setApproxDefault] = useState(true);
  const [quietHours, setQuietHours] = useState(true);
  const [quietStart, setQuietStart] = useState('22:00');
  const [quietEnd, setQuietEnd] = useState('06:30');
  return {
    savedBusinesses, savedEvents, categories, approxDefault, setApproxDefault,
    quietHours, setQuietHours, quietStart, setQuietStart, quietEnd, setQuietEnd,
    toggleBusiness: (id:string) => setBusinesses(old => toggleId(old,id)),
    toggleEvent: (id:string) => setEvents(old => toggleId(old,id)),
    toggleCategory: (id:string) => setCategories(old => toggleId(old,id)),
    reset: () => {
      setBusinesses([]); setEvents([]); setCategories([]);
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
