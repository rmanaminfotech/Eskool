import React, { useEffect, useMemo, useState } from 'react';
import { Image, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { BottomNavigator } from '../navigation/BottomNavigator';
import FullScreenLoader from '../components/FullScreenLoader';
import { getAuthContext } from '../services/appStorage';
import { fetchStudentProfileDetail, studentApi } from '../services/studentApi';
import { studentimageapi } from './Api';
import SchoolBanner from '../components/SchoolBanner';

const COLORS = [['#eef8ff','#0877dc','#d8ecff'],['#fff0f8','#e60076','#ffd6eb'],['#edfbf5','#009a62','#cefae9'],['#f5efff','#8524e5','#e8d8ff']];
const key = d => d.toISOString().split('T')[0];

export default function Homework() {
  const navigation = useNavigation();
  const [student,setStudent] = useState(null), [homework,setHomework] = useState([]), [loading,setLoading] = useState(true);
  const [selectedDate,setSelectedDate] = useState(key(new Date())), [showPicker,setShowPicker] = useState(false), [pickerDate,setPickerDate] = useState(new Date()), [expanded,setExpanded] = useState({});
  const dates = useMemo(() => Array.from({length:7},(_,i) => { const d=new Date();d.setDate(d.getDate()-3+i);return {fullDate:key(d),day:d.getDate(),month:d.toLocaleString('default',{month:'short'})};}),[]);
  useEffect(() => { const load = async () => { try { const profile=await fetchStudentProfileDetail();if(profile)setStudent(profile); } catch(e){console.log('Homework Profile Error:',e);} try { const {jwt,studentId}=await getAuthContext();if(jwt&&studentId){const response=await studentApi.post('homework.php',{studentid:studentId});if(response?.data?.status)setHomework(response.data.homework||[]);} } catch(e){console.log('Homework API Error:',e);} finally {setLoading(false);} };load(); },[]);
  const photo = student?.photo_name ? {uri: studentimageapi + student.photo_name} : require('../assets/images/student-avatar-illustration.png');
  const data = homework.filter(item => item.hw_date === selectedDate);
  const onPicker = (event,value) => {setShowPicker(false);if(event.type !== 'dismissed' && value){setPickerDate(value);setSelectedDate(key(value));}};
  return <View style={s.container}>
    <FullScreenLoader visible={loading}/>
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>
      <SchoolBanner navigation={navigation}/>
      <View style={s.studentCard}><View style={s.avatarWrap}><Image source={photo} style={s.avatar}/></View><View style={s.studentInfo}><Text numberOfLines={1} style={s.studentName}>{student?.trainees_name||'Student Name'}</Text><View style={s.meta}><View style={s.classPill}><Text style={s.classText}>Class: {student?.class_name||'-'}</Text></View><Text style={s.roll}>Roll No: {student?.inst_meritrollno||'-'}</Text></View></View></View>
      <View style={s.panel}><View style={s.panelHead}><Icon name="clipboard-outline" size={29} color="#fff"/><Text style={s.panelTitle}>Daily Homework</Text><TouchableOpacity style={s.week} onPress={()=>setShowPicker(true)}><Icon name="calendar-clear-outline" size={18} color="#0d2458"/><Text style={s.weekText}>This Week</Text><Icon name="chevron-down" size={16} color="#0d2458"/></TouchableOpacity></View><View style={s.dateBar}><View style={s.arrow}><Icon name="arrow-back" size={21} color="#0878dd"/></View><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.dateScroll}>{dates.map(d=>{const active=d.fullDate===selectedDate;return <TouchableOpacity key={d.fullDate} style={[s.date,active&&s.dateActive]} onPress={()=>setSelectedDate(d.fullDate)}><Text style={[s.dateNumber,active&&s.dateActiveText]}>{d.day}</Text><Text style={[s.dateMonth,active&&s.dateActiveText]}>{d.month}</Text></TouchableOpacity>;})}</ScrollView><View style={s.arrow}><Icon name="arrow-forward" size={21} color="#0878dd"/></View></View></View>
      <View style={s.list}>{data.length ? data.map((item,index)=><Card key={index} item={item} index={index} expanded={expanded[index]} onPress={()=>setExpanded(old=>({...old,[index]:!old[index]}))}/>) : <View style={s.empty}><Icon name="clipboard-outline" size={34} color="#8da5c1"/><Text style={s.emptyText}>No homework available for this date</Text></View>}</View>
    </ScrollView>
    {showPicker&&<DateTimePicker value={pickerDate} mode="date" maximumDate={new Date()} display={Platform.OS==='ios'?'spinner':'default'} onChange={onPicker}/>}
    <View style={s.bottom}><BottomNavigator/></View>
  </View>;
}

function Card({item,index,expanded,onPress}) {
  const [fill,strong,pale]=COLORS[index%COLORS.length];
  return <TouchableOpacity activeOpacity={.9} onPress={onPress} style={[s.card,{backgroundColor:fill}]}><View style={[s.book,{backgroundColor:strong}]}><Icon name="book-outline" size={29} color="#fff"/></View><Text numberOfLines={2} style={s.subject}>{item.subject_name||'Subject'}</Text><View style={[s.divider,{backgroundColor:strong}]}/><View style={s.details}><View style={s.line}><Icon name="person-outline" size={19} color="#0e285c"/><Text numberOfLines={1} style={s.teacher}>Teacher: {item.teacher_name||'-'}</Text></View><View style={s.line}><Icon name="clipboard-outline" size={18} color={strong}/><Text numberOfLines={expanded?undefined:2} style={s.description}>{item.hw_detail||'No homework details available.'}</Text></View></View><View style={[s.cardArrow,{backgroundColor:pale}]}><Icon name="chevron-forward" size={26} color={strong}/></View></TouchableOpacity>;
}

const s=StyleSheet.create({
  container:{flex:1,backgroundColor:'#f4faff'},content:{paddingBottom:105},banner:{height:160,paddingHorizontal:20,paddingTop:17,backgroundColor:'#fffaf6',overflow:'hidden',position:'relative'},blobLeft:{position:'absolute',width:190,height:190,borderRadius:100,backgroundColor:'#ffe6c1',left:-124,top:32},blobRight:{position:'absolute',width:275,height:275,borderRadius:145,backgroundColor:'#dff2ff',right:-105,top:-78},school:{flexDirection:'row',alignItems:'center',zIndex:2,width:'83%'},logo:{width:75,height:75,resizeMode:'contain',marginRight:8},schoolName:{color:'#10285a',fontSize:20,lineHeight:23,fontWeight:'900'},tagline:{color:'#263e70',fontSize:10,marginTop:5},building:{width:165,height:100,resizeMode:'contain',position:'absolute',right:-3,bottom:-12},bell:{position:'absolute',right:20,top:25,width:47,height:47,borderRadius:24,backgroundColor:'#fff',alignItems:'center',justifyContent:'center',elevation:5},dot:{width:10,height:10,borderRadius:5,backgroundColor:'#ff1949',position:'absolute',right:5,top:5},
  studentCard:{marginHorizontal:16,marginTop:-16,minHeight:96,borderRadius:23,padding:12,flexDirection:'row',alignItems:'center',backgroundColor:'#fff',elevation:6},avatarWrap:{width:70,height:70,borderRadius:35,overflow:'hidden',backgroundColor:'#d7edff'},avatar:{width:'100%',height:'100%',resizeMode:'cover'},studentInfo:{flex:1,marginLeft:13},studentName:{fontSize:19,color:'#0d2458',fontWeight:'900'},meta:{flexDirection:'row',alignItems:'center',marginTop:8},classPill:{backgroundColor:'#ddebff',paddingHorizontal:10,paddingVertical:4,borderRadius:16},classText:{color:'#0d2458',fontWeight:'800',fontSize:11},roll:{color:'#0d2458',fontWeight:'600',fontSize:12,marginLeft:18},
  panel:{marginTop:17,marginHorizontal:16,borderRadius:19,overflow:'hidden',backgroundColor:'#dceeff',elevation:4},panelHead:{minHeight:60,paddingHorizontal:13,flexDirection:'row',alignItems:'center',backgroundColor:'#0878dd'},panelTitle:{flex:1,color:'#fff',fontSize:18,fontWeight:'900',marginLeft:8},week:{flexDirection:'row',alignItems:'center',backgroundColor:'#fff',borderRadius:18,paddingHorizontal:8,minHeight:34},weekText:{color:'#0d2458',marginHorizontal:3,fontSize:9.5,fontWeight:'900'},dateBar:{minHeight:60,flexDirection:'row',alignItems:'center',paddingHorizontal:8},arrow:{width:34,height:34,borderRadius:17,backgroundColor:'#fff',alignItems:'center',justifyContent:'center'},dateScroll:{alignItems:'center',paddingHorizontal:6,gap:6},date:{width:45,height:45,borderRadius:13,backgroundColor:'#fff',alignItems:'center',justifyContent:'center',elevation:2},dateActive:{backgroundColor:'#0878dd'},dateNumber:{color:'#0d2458',fontSize:16,fontWeight:'900'},dateMonth:{color:'#0d2458',fontSize:9.5},dateActiveText:{color:'#fff'},
  list:{paddingHorizontal:16,marginTop:14},card:{minHeight:96,borderRadius:22,marginBottom:10,padding:11,flexDirection:'row',alignItems:'center',borderWidth:1,borderColor:'#fff',elevation:3},book:{width:43,height:43,borderRadius:14,alignItems:'center',justifyContent:'center'},subject:{width:'16%',marginLeft:7,color:'#0e2458',fontSize:12.5,fontWeight:'900'},divider:{width:3,alignSelf:'stretch',borderRadius:3,marginHorizontal:7},details:{flex:1,paddingRight:22},line:{flexDirection:'row',alignItems:'flex-start',marginBottom:5},teacher:{flex:1,marginLeft:5,color:'#0e2458',fontSize:10.5,fontWeight:'800'},description:{flex:1,marginLeft:5,color:'#152b60',fontSize:11.5,lineHeight:15,fontWeight:'600'},cardArrow:{position:'absolute',right:9,width:32,height:32,borderRadius:17,alignItems:'center',justifyContent:'center'},empty:{minHeight:180,justifyContent:'center',alignItems:'center'},emptyText:{marginTop:9,color:'#6a7f9d',fontSize:14},bottom:{position:'absolute',left:19,right:19,bottom:18,borderRadius:28,overflow:'hidden',elevation:15},
});
