import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Image,
  ImageBackground,
  ScrollView,
} from 'react-native';
import AppAlertModal from '../components/AppAlertModal';

import LinearGradient from 'react-native-linear-gradient';
import { getSelectedStudentRaw } from '../services/appStorage';
import { studentApi } from '../services/studentApi';
import { Keyboard } from 'react-native';

export function LoginScreen({ navigation }) {
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState('');
  const [phoneFocused, setPhoneFocused] = useState(false);
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [school, setSchool] = useState(null);
const [keyboardVisible, setKeyboardVisible] = useState(false);
  useEffect(() => {
    fetchSchoolDetails();
  }, []);
  useEffect(() => {
  const showSub = Keyboard.addListener('keyboardDidShow', () => {
    setKeyboardVisible(true);
  });

  const hideSub = Keyboard.addListener('keyboardDidHide', () => {
    setKeyboardVisible(false);
  });

  return () => {
    showSub.remove();
    hideSub.remove();
  };
}, []);
  const fetchSchoolDetails = async () => {
    try {
      const response = await studentApi.get('master.php');

      if (Array.isArray(response.data) && response.data.length > 0) {
        setSchool(response.data[0]);
      }
    } catch (fetchError) {
      console.log('Master API Error:', fetchError);
    }
  };

  // AUTO LOGIN CHECK
  useEffect(() => {
    const checkLogin = async () => {
      const selectedStudent = await getSelectedStudentRaw();
      if (selectedStudent) {
        navigation.reset({
          index: 0,
          routes: [{ name: 'HomeScreen' }],
        });
      }
    };
    checkLogin();
  }, [navigation]);

  // PHONE INPUT VALIDATION (Only numbers, max 10)
  const handlePhoneChange = (text) => {
    const cleaned = text.replace(/[^0-9]/g, '');
    setPhone(cleaned.slice(0, 10));
  };

  // ================= PHONE LOGIN =================
  const handlePhoneLogin = async () => {
    if (phone.length !== 10 || !/^[6-9]\d{9}$/.test(phone)) {
      setAlertMessage('Enter valid 10-digit phone number');
      setAlertVisible(true);
      return;
    }

    try {
      setLoading(true);

      const response = await studentApi.post('loginOTP.php', {
        sl_stud_phn: phone.trim(),
      });

      const res = response.data;

      if (res.status === 'true') {
        navigation.navigate('VerifyOtpScreen', { phone });
      } else {
        setAlertMessage(res.message || 'Failed to send OTP');
        setAlertVisible(true);
      }
    } catch {
      setAlertMessage('Server error. Please try again.');
      setAlertVisible(true);
    } finally {
      setLoading(false);
    }
  };

  const disabled = phone.length !== 10;

  return (
    <ImageBackground
      source={require('../assets/images/login-education-hero.png')}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.loginCard}>
            <View style={styles.loginHeader}>
              <Image source={require('../assets/images/reference_cap_icon.jpg')} style={styles.capReferenceImage} />
              <Text style={styles.loginTitle} numberOfLines={1}>
                {school?.company || 'Trinity Convent School'}
              </Text>
            </View>
            <Text style={styles.loginSubtitle}>Student Login</Text>

            <View style={styles.inputRow}>
              {(phoneFocused || phone.length > 0) && (
                <Text style={styles.floatingLabel}>Phone number</Text>
              )}
              <View style={styles.countryBox} accessible accessibilityLabel="India country code plus 91">
                <Text style={styles.countryFlag}>🇮🇳</Text>
                <Text style={styles.countryCode}>+91</Text>
              </View>
              <View style={styles.inputDivider} />
              <TextInput
                style={styles.input}
                placeholder={phoneFocused || phone.length > 0 ? '' : 'Phone number'}
                placeholderTextColor="#9aa3b2"
                keyboardType="number-pad"
                maxLength={10}
                value={phone}
                onChangeText={handlePhoneChange}
                onFocus={() => setPhoneFocused(true)}
                onBlur={() => setPhoneFocused(false)}
              />
              <Image source={require('../assets/images/reference_phone_icon.jpg')} style={styles.phoneReferenceIcon} />
            </View>

            <TouchableOpacity disabled={disabled || loading} onPress={handlePhoneLogin} activeOpacity={0.86}>
              <LinearGradient
                colors={disabled || loading ? ['#c7cbd2', '#aeb4bd'] : ['#ffad23', '#f67608']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.button}
              >
                <Text style={styles.buttonText}>{loading ? 'Please wait...' : 'Continue'}</Text>
                {!loading && <Text style={styles.buttonArrow}>→</Text>}
              </LinearGradient>
            </TouchableOpacity>

          </View>
        </ScrollView>
        {!keyboardVisible && (
          <View style={styles.footerContainer}>
            <Text style={styles.footer}>© {new Date().getFullYear()} {school?.company || 'Trinity Convent School'}</Text>
          </View>
        )}
      </KeyboardAvoidingView>
      <AppAlertModal
        visible={alertVisible}
        title="Login Alert"
        message={alertMessage}
        iconName="alert-circle-outline"
        iconColor="#e74c3c"
        confirmText="OK"
        onCancel={() => setAlertVisible(false)}
        onConfirm={() => setAlertVisible(false)}
      />
    </ImageBackground>
  );
}
const styles = StyleSheet.create({
  backgroundImage: { flex: 1 },
  container: { flex: 1, backgroundColor: 'transparent' },
  scrollContent: { flexGrow: 1, paddingBottom: 60 },
  loginCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    marginHorizontal: 12,
    marginTop: 'auto',
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 20,
    elevation: 7,
    shadowColor: '#26364f',
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.12,
    shadowRadius: 17,
  },
  loginHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 },
  capReferenceImage: { width: 39, height: 39 },
  loginTitle: { color: '#102b55', fontSize: 23, fontWeight: '800' },
  loginSubtitle: { textAlign: 'center', color: '#798397', fontSize: 14, marginTop: 4, marginBottom: 11 },
  inputRow: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#dce1e8',
    borderRadius: 12,
    height: 52,
    backgroundColor: '#fff',
    marginTop: 8,
  },
  floatingLabel: {
    position: 'absolute',
    zIndex: 1,
    top: -9,
    left: 94,
    paddingHorizontal: 5,
    backgroundColor: '#fff',
    color: '#56657a',
    fontSize: 12,
  },
  countryBox: {
    width: 82,
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  countryFlag: { fontSize: 20 },
  countryCode: { color: '#102b55', fontSize: 16, fontWeight: '800' },
  inputDivider: { height: 26, width: 1, backgroundColor: '#c9cfda' },
  input: { flex: 1, color: '#172b4d', paddingHorizontal: 14, fontSize: 15 },
  phoneReferenceIcon: { width: 27, height: 27, marginRight: 14 },
  button: {
    minHeight: 54,
    borderRadius: 14,
    marginTop: 15,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  buttonText: { color: '#fff', fontWeight: '800', fontSize: 18 },
  buttonArrow: { color: '#fff', fontSize: 26, lineHeight: 29, marginTop: -2 },
  footerContainer: { position: 'absolute', bottom: 15, width: '100%', alignItems: 'center' },
  footer: { fontSize: 12, color: '#697487' },
});
