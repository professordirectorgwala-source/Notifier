import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../components/Screen';
import { Card } from '../components/Card';
import { pilotEnabled } from '../services/pilot';
import { usePreferences } from '../state/PreferencesProvider';
import { colors, typography } from '../theme/tokens';
import type { RootTabParamList } from '../App';

export function HomeScreen() {
  const nav = useNavigation<BottomTabNavigationProp<RootTabParamList>>();
  const {savedBusinesses,savedEvents,categories} = usePreferences();
  const actions = [
    {name:'Businesses', title:'Find food nearby', subtitle:'Restaurants, coffee and menus', icon:'restaurant-outline', color:'#DCEFE4'},
    {name:'Events', title:'Make plans', subtitle:'Music, comedy and local events', icon:'calendar-outline', color:'#FCE7D4'},
    {name:'Friends', title:'Your circles', subtitle:'Private sharing previews', icon:'people-outline', color:'#E5E9FB'},
    {name:'Map', title:'Explore the map', subtitle:'Discover the city by area', icon:'map-outline', color:'#E5EFEA'},
  ] as const;
  return <Screen title="Notifier" subtitle="Pietermaritzburg · Pilot preview">
    <View style={styles.hero}>
      <View style={styles.location}><Ionicons name="location" size={15} color="#BDEAD3"/><Text style={styles.locationText}>YOUR LOCAL WORLD</Text></View>
      <Text style={styles.heroTitle}>Closer to what matters.</Text>
      <Text style={styles.heroCopy}>Find your next favourite place, make plans and stay connected.</Text>
      <Pressable accessibilityRole="button" onPress={()=>nav.navigate('Businesses')} style={styles.cta}><Text style={styles.ctaText}>Explore PMB</Text><Ionicons name="arrow-forward" size={18} color={colors.primary}/></Pressable>
    </View>
    <Text style={typography.section}>Explore your city</Text>
    <View style={styles.grid}>
      {actions.map(action=><Pressable key={action.name} accessibilityRole="button" onPress={()=>{switch(action.name){case 'Businesses': nav.navigate('Businesses'); break;case 'Events': nav.navigate('Events'); break;case 'Friends': nav.navigate('Friends'); break;case 'Map': nav.navigate('Map'); break;}}} style={styles.tile}>
        <View style={[styles.icon,{backgroundColor:action.color}]}><Ionicons name={action.icon} size={24} color={colors.primary}/></View>
        <Text style={styles.tileTitle}>{action.title}</Text><Text style={typography.small}>{action.subtitle}</Text>
      </Pressable>)}
    </View>
    <Card><Text style={typography.section}>Your activity</Text><View style={styles.stats}>
      <Pressable accessibilityRole="button" onPress={()=>nav.navigate('Businesses')} style={styles.stat}><Text style={styles.number}>{savedBusinesses.length}</Text><Text style={typography.small}>Saved places</Text></Pressable>
      <Pressable accessibilityRole="button" onPress={()=>nav.navigate('Events')} style={styles.stat}><Text style={styles.number}>{savedEvents.length}</Text><Text style={typography.small}>Saved events</Text></Pressable>
      <Pressable accessibilityRole="button" onPress={()=>nav.navigate('Events')} style={styles.stat}><Text style={styles.number}>{categories.length}</Text><Text style={typography.small}>Interests</Text></Pressable>
    </View></Card>
    <Text style={typography.small}>{pilotEnabled?"Restaurant listings are approved by a pilot reviewer. Events and circles are simulated.":"Sample listings and circles only. No live location or alerts."}</Text>
  </Screen>;
}
const styles=StyleSheet.create({
  hero:{backgroundColor:'#143D35',borderRadius:26,padding:24,gap:12},
  location:{flexDirection:'row',alignItems:'center',gap:6},
  locationText:{color:'#BDEAD3',fontSize:11,fontWeight:'800',letterSpacing:1.2},
  heroTitle:{fontSize:36,lineHeight:40,fontWeight:'800',color:'#FFFFFF',letterSpacing:-1.4,maxWidth:360},
  heroCopy:{color:'#D8E9E0',fontSize:15,lineHeight:23,maxWidth:360},
  cta:{backgroundColor:'#DDF5E5',borderRadius:16,paddingHorizontal:16,paddingVertical:13,alignSelf:'flex-start',flexDirection:'row',gap:14,alignItems:'center'},
  ctaText:{color:colors.primary,fontWeight:'800',fontSize:15},
  grid:{flexDirection:'row',flexWrap:'wrap',gap:10},
  tile:{flexBasis:'47%',flexGrow:1,minWidth:140,borderWidth:1,borderColor:colors.border,backgroundColor:colors.card,borderRadius:20,padding:14,gap:8},
  icon:{height:44,width:44,borderRadius:14,alignItems:'center',justifyContent:'center'},
  tileTitle:{fontSize:16,fontWeight:'800',color:colors.text},
  stats:{flexDirection:'row',justifyContent:'space-between',gap:8,marginTop:14},
  stat:{flex:1,alignItems:'flex-start',gap:4},
  number:{fontSize:27,fontWeight:'800',color:colors.primary},
});
