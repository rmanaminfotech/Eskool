import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

export default function SchoolBanner({ navigation, showBack = false, onBack, showNotification = true }) {
  return (
    <View style={styles.banner}>
      <View style={styles.leftBlob} />
      <View style={styles.rightBlob} />
      <View style={[styles.identity, showBack && styles.identityWithBack]}>
        <Image source={require('../assets/images/logo.png')} style={styles.logo} />
        <View style={styles.copy}>
          <Text style={styles.schoolName}>TRINITY CONVENT</Text>
          <Text style={styles.schoolName}>SCHOOL</Text>
          <Text style={styles.tagline}>Learn Well Today. Live Well Tomorrow.</Text>
        </View>
      </View>
      <Image source={require('../assets/images/school-building-banner.png')} style={styles.building} />
      {showBack && <TouchableOpacity style={styles.backButton} onPress={onBack}><Icon name="arrow-back" size={21} color="#0d2352" /></TouchableOpacity>}
      {showNotification && <TouchableOpacity style={styles.bell} onPress={() => navigation?.navigate('Notification')}>
        <Icon name="notifications-outline" size={26} color="#0d2352" />
        <View style={styles.dot} />
      </TouchableOpacity>}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { height: 160, paddingHorizontal: 20, paddingTop: 17, backgroundColor: '#fffaf6', overflow: 'hidden', position: 'relative' },
  leftBlob: { position: 'absolute', width: 190, height: 190, borderRadius: 100, backgroundColor: '#ffe6c1', left: -124, top: 32 },
  rightBlob: { position: 'absolute', width: 275, height: 275, borderRadius: 145, backgroundColor: '#dff2ff', right: -105, top: -78 },
  identity: { flexDirection: 'row', alignItems: 'center', zIndex: 2, maxWidth: '76%' },
  identityWithBack: { marginLeft: 43, maxWidth: '69%' },
  logo: { width: 75, height: 75, resizeMode: 'contain', marginRight: 8 },
  copy: { flexShrink: 1 },
  schoolName: { color: '#10285a', fontSize: 17, lineHeight: 20, fontWeight: '900', letterSpacing: -0.5 },
  tagline: { color: '#263e70', fontSize: 10, marginTop: 5, fontWeight: '500' },
  building: { width: 165, height: 100, resizeMode: 'contain', position: 'absolute', right: -3, bottom: -12 },
  bell: { position: 'absolute', zIndex: 4, right: 20, top: 25, width: 47, height: 47, borderRadius: 24, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', elevation: 5, shadowColor: '#23426d', shadowOpacity: 0.15, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  backButton: { position: 'absolute', zIndex: 5, left: 14, top: 25, width: 38, height: 38, borderRadius: 19, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', elevation: 5 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#ff1949', position: 'absolute', right: 5, top: 5 },
});
