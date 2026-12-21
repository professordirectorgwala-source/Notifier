import { useEffect,useState } from 'react';
import { Text,TextInput,View,StyleSheet,Switch } from 'react-native';
import { Card } from './Card';
import { Button } from './Button';
import { usePreferences } from '../state/PreferencesProvider';
import { getOwnerListings,saveListing,type OwnerListing,type ListingInput } from '../services/pilot';
import { colors,typography } from '../theme/tokens';

const blank={name:'',address:'',cuisines:'',menu:'',price:'RR',lat:'',lng:'',hours:''};
const fields = [{key:'name',label:'Restaurant name'},{key:'address',label:'Public storefront address'},{key:'cuisines',label:'Cuisines (comma separated)'},{key:'menu',label:'Menu items (comma separated)'},{key:'price',label:'Price band (R, RR or RRR)'},{key:'lat',label:'Storefront latitude'},{key:'lng',label:'Storefront longitude'},{key:'hours',label:'Trading hours'}] as const;

export function PilotAccount(){
  const {account,authenticate,logout,busy,accountError}=usePreferences();
  const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[register,setRegister]=useState(false);
  const [listings,setListings]=useState<OwnerListing[]>([]),[form,setForm]=useState(blank),[editing,setEditing]=useState<string|undefined>(),[confirmed,setConfirmed]=useState(false),[working,setWorking]=useState(false),[message,setMessage]=useState('');
  const token=account?.token;
  useEffect(()=>{let active=true;setListings([]);setForm(blank);setEditing(undefined);setConfirmed(false);setMessage('');setPassword('');
    if(token)getOwnerListings(token).then(data=>{if(active)setListings(data);}).catch(e=>{if(active)setMessage(e.message);});
    return()=>{active=false;};
  },[token]);
  async function submit(){
    if(!token || working)return;
    setWorking(true);setMessage('');
    try{
      const input:ListingInput={...form,cuisines:form.cuisines.split(',').map(s=>s.trim()).filter(Boolean),menu:form.menu.split(',').map(s=>s.trim()).filter(Boolean),lat:form.lat.trim()?Number(form.lat):NaN,lng:form.lng.trim()?Number(form.lng):NaN,confirmed};
      await saveListing(token,input,editing);
      setListings(await getOwnerListings(token));setForm(blank);setConfirmed(false);setEditing(undefined);setMessage('Submitted for manual verification. Not public yet.');
    }catch(e){setMessage(e instanceof Error?e.message:'Submission failed.');}finally{setWorking(false);}
  }
  if(!account)return <Card style={s.card}><Text style={typography.section}>{register?'Create a pilot account':'Sign in to Notifier'}</Text>
    <Text style={typography.small}>Save approved places and submit restaurant listings. Email verification is not yet available.</Text>
    <TextInput accessibilityLabel="Email" autoCapitalize="none" keyboardType="email-address" placeholder="Email" value={email} onChangeText={setEmail} style={s.input}/>
    <TextInput accessibilityLabel="Password" secureTextEntry placeholder="Password (12+ characters)" value={password} onChangeText={setPassword} style={s.input}/>
    {!!accountError&&<Text style={s.error}>{accountError}</Text>}
    <Button loading={busy} disabled={!email||password.length<12} onPress={()=>authenticate(email,password,register)}>{register?'Create account':'Sign in'}</Button>
    <Button variant="secondary" onPress={()=>setRegister(!register)}>{register?'Already registered? Sign in':'Create an account'}</Button>
  </Card>;
  return <><Card style={s.card}><Text style={typography.section}>Signed in</Text><Text style={typography.body}>{account.user.email}</Text>
    <Button variant="secondary" disabled={working||busy} onPress={logout}>Sign out</Button></Card>
    <Card style={s.card}><Text style={typography.section}>Restaurant owner portal</Text><Text style={typography.small}>Only manually approved listings appear in discovery. Edits return to review.</Text>
    {listings.map(item=><View key={item.id} style={s.list}><Text style={typography.body}>{item.name} · {item.status}</Text><Button variant="secondary" onPress={()=>{setEditing(item.id);setConfirmed(false);setForm({name:item.name,address:item.address,cuisines:item.cuisines.join(', '),menu:item.menu.join(', '),price:item.price,lat:String(item.lat),lng:String(item.lng),hours:item.hours??''});}}>Edit listing</Button></View>)}
    <Text style={typography.section}>{editing?'Edit listing':'Submit a restaurant'}</Text>
    {fields.map(f=><View key={f.key}><Text style={typography.small}>{f.label}</Text><TextInput accessibilityLabel={f.label} value={form[f.key]} onChangeText={value=>setForm(old=>({...old,[f.key]:value}))} style={s.input} /></View>)}
    <View style={s.list}><Text style={[typography.small,{flex:1}]}>I am authorised to submit this business and confirm the public information is correct.</Text><Switch value={confirmed} onValueChange={setConfirmed}/></View>
    {!!message&&<Text style={typography.small}>{message}</Text>}
    <Button loading={working} disabled={!confirmed} onPress={submit}>Submit for review</Button>
    {editing&&<Button variant="secondary" onPress={()=>{setEditing(undefined);setForm(blank);setConfirmed(false);}}>Cancel edit</Button>}
    </Card></>;
}
const s=StyleSheet.create({card:{gap:12},input:{borderWidth:1,borderColor:colors.border,borderRadius:12,padding:12,marginTop:4,color:colors.text,minHeight:46},error:{color:colors.danger},list:{flexDirection:'row',gap:8,alignItems:'center',justifyContent:'space-between'}});
