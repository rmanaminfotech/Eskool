import React, { useEffect, useMemo, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { BottomNavigator } from '../navigation/BottomNavigator';
import FullScreenLoader from '../components/FullScreenLoader';
import { fetchStudentProfileDetail, studentApi } from '../services/studentApi';
import { getAuthContext } from '../services/appStorage';
import { studentimageapi } from './Api';
import SchoolBanner from '../components/SchoolBanner';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const PERIOD_COLORS = [
  { background: '#eef8ff', badge: '#cfeaff', ink: '#0874d4' },
  { background: '#fff0fa', badge: '#ffd5ee', ink: '#e51a75' },
  { background: '#ebfbf7', badge: '#c9f5e9', ink: '#008b69' },
  { background: '#f2edff', badge: '#e1d5ff', ink: '#5b26d2' },
];

export function Routine() {
  const navigation = useNavigation();
  const [activeDay, setActiveDay] = useState(() => DAYS[Math.max(0, new Date().getDay() - 1)] || 'Monday');
  const [student, setStudent] = useState(null);
  const [routineData, setRoutineData] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadScreen = async () => {
      try {
        const profile = await fetchStudentProfileDetail();
        if (profile) setStudent(profile);
      } catch (error) { console.log('Profile API Error:', error); }
      try {
        const { jwt, studentId } = await getAuthContext();
        if (!jwt || !studentId) return;
        const response = await studentApi.post('class_routine.php', { studentid: studentId });
        if (response?.data?.status) setRoutineData(response.data.week_routine || {});
      } catch (error) { console.log('Routine API Error:', error); } finally { setLoading(false); }
    };
    loadScreen();
  }, []);

  const lessons = useMemo(() => routineData[activeDay] || [], [routineData, activeDay]);
  const photoSource = student?.photo_name ? { uri: `${studentimageapi}${student.photo_name}` } : require('../assets/images/student-avatar-illustration.png');

  return (
    <View style={styles.container}>
      <FullScreenLoader visible={loading} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <SchoolBanner navigation={navigation} />

        <View style={styles.studentCard}>
          <View style={styles.avatarWrap}><Image source={photoSource} style={styles.avatar} /></View>
          <View style={styles.studentInfo}><Text style={styles.studentName} numberOfLines={1}>{student?.trainees_name || 'Student Name'}</Text><View style={styles.classPill}><Text style={styles.classText}>Class: {student?.class_name || '-'}</Text></View><Text style={styles.rollText}>Roll No: {student?.inst_meritrollno || '-'}</Text></View>
          <TouchableOpacity style={styles.profileButton} onPress={() => navigation.navigate('StudentProfile')}><Icon name="person-outline" size={22} color="#0877df" /><Text style={styles.profileText}>View Profile</Text><Icon name="chevron-forward" size={20} color="#0877df" /></TouchableOpacity>
        </View>

        <View style={styles.headingRow}>
          <View style={styles.titleGroup}><View style={styles.calendarIcon}><Icon name="calendar-outline" size={28} color="#0788e7" /></View><Text style={styles.title}>Class Routine</Text></View>
          <TouchableOpacity style={styles.weekButton}><Icon name="calendar-clear-outline" size={22} color="#0c2356" /><Text style={styles.weekText}>This Week</Text><Icon name="chevron-down" size={19} color="#0c2356" /></TouchableOpacity>
        </View>

        <View style={styles.daysRow}>{DAYS.map(day => {
          const selected = day === activeDay;
          return <TouchableOpacity key={day} onPress={() => setActiveDay(day)} style={[styles.dayChip, selected && styles.dayChipActive]}><Text style={[styles.dayLabel, selected && styles.dayLabelActive]}>{day.slice(0, 3)}</Text>{selected && <View style={styles.dayIndicator} />}</TouchableOpacity>;
        })}</View>

        <View style={styles.table}>
          <View style={styles.tableHeader}><Text style={[styles.headerCell, styles.periodColumn]}>Period</Text><Text style={[styles.headerCell, styles.subjectColumn]}>Subject</Text><Text style={[styles.headerCell, styles.teacherColumn]}>Teacher</Text><Text style={[styles.headerCell, styles.timeColumn]}>Time</Text></View>
          <View style={styles.rows}>{lessons.length ? lessons.map((item, index) => <RoutineRow key={`${item.period}-${index}`} item={item} index={index} />) : <View style={styles.emptyState}><Icon name="calendar-outline" size={34} color="#8da5c1" /><Text style={styles.emptyText}>No routine available for {activeDay}</Text></View>}</View>
        </View>
      </ScrollView>
      <View style={styles.bottomNav}><BottomNavigator /></View>
    </View>
  );
}

function RoutineRow({ item, index }) {
  if (item.type === 'break') return <View style={styles.breakRow}><View style={styles.breakIcon}><Icon name="restaurant-outline" size={25} color="#fff" /></View><Text style={styles.breakTitle}>{item.title || 'Lunch Break'}</Text><View style={styles.breakTime}><Icon name="time-outline" size={20} color="#ee4b19" /><Text style={styles.breakTimeText}>{item.time}</Text></View></View>;
  const palette = PERIOD_COLORS[index % PERIOD_COLORS.length];
  return <View style={[styles.periodRow, { backgroundColor: palette.background }]}>
    <View style={styles.periodBox}><View style={[styles.periodBadge, { backgroundColor: palette.badge }]}><Text style={[styles.periodText, { color: palette.ink }]}>{item.period || `P${index + 1}`}</Text></View></View>
    <View style={styles.subjectBox}><View style={[styles.subjectIcon, { backgroundColor: palette.badge }]}><Icon name="book-outline" size={25} color={palette.ink} /></View><Text style={styles.subject} numberOfLines={2}>{item.subject || '-'}</Text></View>
    <View style={styles.teacherBox}><Icon name="person-outline" size={17} color="#112d63" /><Text style={styles.teacher} numberOfLines={1}>{item.teacher || '-'}</Text></View>
    <View style={styles.timeBox}><Icon name="time-outline" size={17} color="#112d63" /><Text style={styles.time} numberOfLines={1}>{item.time || '-'}</Text></View>
  </View>;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4faff' }, content: { paddingBottom: 105 },
  banner: { height: 160, paddingHorizontal: 20, paddingTop: 17, backgroundColor: '#fffaf6', overflow: 'hidden', position: 'relative' },
  bannerBlobLeft: { position: 'absolute', width: 210, height: 210, borderRadius: 110, backgroundColor: '#ffe6c1', left: -124, top: 32 }, bannerBlobRight: { position: 'absolute', width: 275, height: 275, borderRadius: 145, backgroundColor: '#dff2ff', right: -105, top: -78 },
  schoolIdentity: { flexDirection: 'row', alignItems: 'center', zIndex: 2 }, schoolLogo: { width: 75, height: 75, resizeMode: 'contain', marginRight: 8 }, schoolName: { color: '#10285a', fontSize: 21, lineHeight: 23, fontWeight: '900', letterSpacing: -0.7 }, schoolTagline: { color: '#263e70', fontSize: 10, marginTop: 5, fontWeight: '500' }, building: { width: 165, height: 100, resizeMode: 'contain', position: 'absolute', right: -3, bottom: -12 },
  notification: { position: 'absolute', zIndex: 3, right: 20, top: 25, width: 47, height: 47, borderRadius: 24, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', elevation: 5, shadowColor: '#23426d', shadowOpacity: 0.15, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } }, notificationDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#ff1949', position: 'absolute', right: 5, top: 5 },
  studentCard: { minHeight: 102, marginHorizontal: 16, marginTop: -16, borderRadius: 23, padding: 12, flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', zIndex: 4, elevation: 6, shadowColor: '#2e527e', shadowOpacity: 0.15, shadowRadius: 16, shadowOffset: { width: 0, height: 7 } }, avatarWrap: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#d7edff', overflow: 'hidden' }, avatar: { width: '100%', height: '100%', resizeMode: 'cover' }, studentInfo: { flex: 1, alignSelf: 'stretch', justifyContent: 'center', marginLeft: 11, paddingRight: 4 }, studentName: { color: '#0c2354', fontSize: 18, fontWeight: '900', marginBottom: 3 }, classPill: { alignSelf: 'flex-start', backgroundColor: '#ddebff', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 14 }, classText: { color: '#0e2961', fontSize: 11, fontWeight: '800' }, rollText: { color: '#122b5c', fontSize: 12, marginTop: 4, fontWeight: '500' },
  profileButton: { position: 'absolute', right: 12, top: 43, borderColor: '#0877df', borderWidth: 1.5, borderRadius: 20, minHeight: 36, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, backgroundColor: '#fff' }, profileText: { color: '#0870d8', fontSize: 10.5, fontWeight: '800', marginHorizontal: 3 },
  headingRow: { marginTop: 18, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, titleGroup: { flexDirection: 'row', alignItems: 'center' }, calendarIcon: { marginRight: 8 }, title: { fontSize: 21, fontWeight: '900', color: '#0d2458', letterSpacing: -0.5 }, weekButton: { backgroundColor: '#fff', borderRadius: 12, minHeight: 41, paddingHorizontal: 9, flexDirection: 'row', alignItems: 'center', elevation: 4, shadowColor: '#23426d', shadowOpacity: 0.12, shadowRadius: 8, shadowOffset: { width: 0, height: 3 } }, weekText: { color: '#0d2458', fontSize: 11, fontWeight: '800', marginHorizontal: 5 },
  daysRow: { flexDirection: 'row', paddingHorizontal: 15, justifyContent: 'space-between', marginTop: 16 }, dayChip: { width: '15.1%', height: 43, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff', elevation: 3, shadowColor: '#23426d', shadowOpacity: 0.11, shadowRadius: 8, shadowOffset: { width: 0, height: 3 } }, dayChipActive: { backgroundColor: '#087cdf' }, dayLabel: { fontSize: 12, fontWeight: '800', color: '#0d2458' }, dayLabelActive: { color: '#fff' }, dayIndicator: { position: 'absolute', height: 4, width: 28, borderRadius: 4, backgroundColor: '#087cdf', bottom: -11 },
  table: { marginHorizontal: 12, marginTop: 29, backgroundColor: '#fff', borderRadius: 18, overflow: 'hidden', elevation: 5, shadowColor: '#24486f', shadowOpacity: 0.14, shadowRadius: 12, shadowOffset: { width: 0, height: 5 } }, tableHeader: { minHeight: 52, backgroundColor: '#096ed2', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8 }, headerCell: { color: '#fff', fontSize: 12, fontWeight: '800' }, periodColumn: { width: '14%' }, subjectColumn: { width: '27%' }, teacherColumn: { width: '25%' }, timeColumn: { width: '34%', textAlign: 'right' }, rows: { paddingHorizontal: 7, paddingTop: 7, paddingBottom: 9 },
  periodRow: { minHeight: 62, marginBottom: 6, borderRadius: 13, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 5 }, periodBox: { width: '14%', alignItems: 'flex-start' }, periodBadge: { width: 36, height: 36, borderRadius: 9, alignItems: 'center', justifyContent: 'center' }, periodText: { fontSize: 14, fontWeight: '900' }, subjectBox: { width: '27%', flexDirection: 'row', alignItems: 'center', paddingRight: 2 }, subjectIcon: { width: 31, height: 31, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginRight: 4 }, subject: { flex: 1, color: '#102558', fontSize: 10, lineHeight: 12, fontWeight: '900' }, teacherBox: { width: '25%', flexDirection: 'row', alignItems: 'center', paddingLeft: 1 }, teacher: { flex: 1, marginLeft: 3, color: '#11295e', fontSize: 10, fontWeight: '700' }, timeBox: { width: '34%', flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start' }, time: { color: '#11295e', marginLeft: 3, fontSize: 10, fontWeight: '800' },
  breakRow: { minHeight: 59, marginBottom: 6, borderRadius: 13, backgroundColor: '#fff4d6', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8 }, breakIcon: { width: 38, height: 38, borderRadius: 20, backgroundColor: '#ffae22', alignItems: 'center', justifyContent: 'center', marginRight: 10 }, breakTitle: { flex: 1, color: '#d75d09', fontSize: 13, fontWeight: '900' }, breakTime: { flexDirection: 'row', alignItems: 'center' }, breakTimeText: { color: '#142b5c', fontSize: 8.5, fontWeight: '700', marginLeft: 3 },
  emptyState: { minHeight: 155, justifyContent: 'center', alignItems: 'center' }, emptyText: { color: '#6a7f9d', fontSize: 14, marginTop: 9 }, bottomNav: { position: 'absolute', left: 19, right: 19, bottom: 18, borderRadius: 28, overflow: 'hidden', elevation: 15, shadowColor: '#193d68', shadowOpacity: 0.17, shadowRadius: 15, shadowOffset: { width: 0, height: 6 } },
});
