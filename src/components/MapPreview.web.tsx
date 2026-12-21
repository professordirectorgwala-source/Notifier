import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { PMB_COORDS } from '../lib/location';
import { colors } from '../theme/tokens';
import type { Coords, MapMarkerItem } from '../types';

/** Coordinate plot, not a street map. No location permission or map keys required. */
export function MapPreview({markers,userLocation=PMB_COORDS,height=210,regionDelta=.07,showRadius=false,radiusMeters=2500}:{
  markers: MapMarkerItem[]; userLocation?: Coords; height?: number; regionDelta?:number;
  showRadius?:boolean; radiusMeters?:number; interactive?:boolean;
}) {
  const [selected,setSelected]=useState<string|null>(null);
  const active=markers.find(m=>m.id===selected);
  const position=(p:Coords)=>({left:50+(p.lng-userLocation.lng)/regionDelta*100,top:50-(p.lat-userLocation.lat)/regionDelta*100});
  return <View style={[styles.map,{height}]}>
    {[20,40,60,80].map(n=><View pointerEvents="none" key={n} style={{position:'absolute',top:`${n}%`,left:0,right:0,height:1,backgroundColor:'#D1DFD6'}}/>)}
    {[20,40,60,80].map(n=><View pointerEvents="none" key={n} style={{position:'absolute',left:`${n}%`,top:0,bottom:0,width:1,backgroundColor:'#D1DFD6'}}/>)}

    <View accessibilityLabel="PMB reference point" style={[styles.pin,{left:'50%',top:'50%',backgroundColor:colors.blue}]}/>
    {markers.map(m=>{const p=position(m);if(p.left<3||p.left>97||p.top<3||p.top>97)return null;
      return <Pressable accessibilityRole="button" accessibilityLabel={m.title} key={m.id} onPress={()=>setSelected(m.id)} style={[styles.pin,{left:`${p.left}%`,top:`${p.top}%`,backgroundColor:m.kind==='event'?colors.warning:m.kind==='friend'?colors.accent:colors.primary}]}/>;})}
    <Text style={styles.label}>PMB · coordinate preview{showRadius ? ` · ${radiusMeters/1000} km filter` : ""}</Text>
    {!!active && <Text style={styles.detail}>{active.title}</Text>}
  </View>
}
const styles=StyleSheet.create({
  map:{backgroundColor:'#E6EFE7',borderRadius:20,overflow:'hidden',borderWidth:1,borderColor:colors.border},
  pin:{position:'absolute',width:20,height:20,borderRadius:10,borderColor:'#fff',borderWidth:2,transform:[{translateX:-10},{translateY:-10}]},
  label:{position:'absolute',top:10,right:10,backgroundColor:'#fff',padding:8,borderRadius:10,color:colors.text,fontWeight:'700',fontSize:11},
  detail:{position:'absolute',bottom:10,left:10,right:10,backgroundColor:'#fff',padding:10,borderRadius:10,color:colors.text,fontWeight:'700'},
});
