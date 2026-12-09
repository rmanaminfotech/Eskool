import React, { useRef, useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Image,
} from "react-native";
import AppAlertModal from "../components/AppAlertModal";
import { colors } from "../utils/colors";
import { persistLoginSession, setSelectedStudent } from "../services/appStorage";
import { studentApi } from "../services/studentApi";
import { syncNotificationTokenForStudent } from "../services/notificationToken";
import LinearGradient from "react-native-linear-gradient";

export function VerifyOtpScreen({ navigation, route }) {

  const [otp, setOtp] = useState(["", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

  const [timer, setTimer] = useState(30);
  const [resending, setResending] = useState(false);

  const inputs = useRef([]);

  const parentPhone = route?.params?.phone;
  const maskedPhone = parentPhone
    ? `+91-XXXXX-X${parentPhone.slice(-4)}`
    : "+91-XXXXX-XXXX";

  // ================= TIMER =================
  useEffect(() => {
    if (timer === 0) return;

    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  const handleChange = (text, index) => {
    if (!/^\d*$/.test(text)) return;

    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    if (text && index < 3) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === "Backspace" && otp[index] === "" && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  // ================= VERIFY OTP =================
  const verifyOtp = async () => {
    const finalOtp = otp.join("");

    if (finalOtp.length !== 4) {
      setAlertMessage("Please enter valid 4-digit OTP");
      setAlertVisible(true);
      return;
    }

    try {
      setLoading(true);
      const response = await studentApi.post("verifyotp.php", {
        otp: finalOtp,
      });

      const res = response.data;

      if (res.status === "true") {
        const children = res.children || [];
        await persistLoginSession({
          jwt: res.jwt,
          sl_id: res.sl_id,
          children,
        });

        if (children.length === 1) {
          await setSelectedStudent(children[0]);
          await syncNotificationTokenForStudent(children[0]);
          navigation.reset({
            index: 0,
            routes: [{ name: "HomeScreen" }],
          });
        } else {
          navigation.reset({
            index: 0,
            routes: [{ name: "StudentSelectionScreen" }],
          });
        }
      } else {
        setAlertMessage(res.message || "Invalid OTP");
        setAlertVisible(true);
      }

    } catch (requestError) {
      console.error("[Verify OTP] Request failed", {
        message: requestError?.message,
        code: requestError?.code,
        status: requestError?.response?.status,
        response: requestError?.response?.data,
        url: `${requestError?.config?.baseURL || ""}${requestError?.config?.url || ""}`,
        method: requestError?.config?.method,
        stack: requestError?.stack,
      });
      setAlertMessage(
        requestError?.response?.data?.message ||
          requestError?.message ||
          "Server error. Please try again.",
      );
      setAlertVisible(true);
    } finally {
      setLoading(false);
    }
  };

  // ================= RESEND OTP =================
  const resendOtp = async () => {
    if (!parentPhone) return;

    try {
      setResending(true);

      const response = await studentApi.post("resendOTP.php", {
        parent_phone: parentPhone,
      });

      const res = response.data;

      if (res.status === true) {
        setAlertMessage(res.message || "OTP Resent Successfully!");
        setAlertVisible(true);
        setTimer(30);
      } else {
        setAlertMessage(res.message || "Failed to resend OTP");
        setAlertVisible(true);
      }

    } catch {
      setAlertMessage("Server error. Please try again.");
      setAlertVisible(true);
    } finally {
      setResending(false);
    }
  };

  const isDisabled = otp.join("").length !== 4 || loading;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.content}>
        <View style={styles.otpIntro}>
          <Text style={styles.otpIntroEyebrow}>ACCOUNT SECURITY</Text>
          <Text style={styles.otpIntroTitle} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
            Verify your mobile number
          </Text>
          <Text style={styles.otpIntroSubtitle} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
            Enter the one-time passcode to continue securely.
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Image
              source={require("../assets/images/reference_cap_icon.jpg")}
              style={styles.capIcon}
            />
            <Text style={styles.title}>Verify OTP</Text>
          </View>
          <Text style={styles.subtitle}>
            OTP sent on mobile <Text style={styles.phoneNumber}>{maskedPhone}</Text>
          </Text>

          <View style={styles.otpContainer}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={(ref) => { inputs.current[index] = ref; }}
                style={styles.otpBox}
                keyboardType="number-pad"
                maxLength={1}
                value={digit}
                onChangeText={(text) => handleChange(text, index)}
                onKeyPress={(e) => handleKeyPress(e, index)}
                returnKeyType="done"
              />
            ))}
          </View>

          <View style={styles.resendContainer}>
            {timer > 0 ? (
              <Text style={styles.timerText}>
                Didn’t get OTP? Resend in {timer}s
              </Text>
            ) : (
              <TouchableOpacity onPress={resendOtp} disabled={resending}>
                <Text style={styles.resendText}>
                  {resending ? "Sending..." : "Resend OTP"}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            onPress={verifyOtp}
            disabled={isDisabled}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={isDisabled ? ["#c7cbd2", "#aeb4bd"] : ["#ffad23", "#f67608"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.button}
            >
              {loading ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.buttonText}>Verify</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>

      <AppAlertModal
        visible={alertVisible}
        title="OTP Verification"
        message={alertMessage}
        iconName="alert-circle-outline"
        iconColor="#e74c3c"
        confirmText="OK"
        onConfirm={() => setAlertVisible(false)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fffaf3",
  },
  content: {
    flex: 1,
    justifyContent: "space-between",
    paddingTop: 70,
    paddingBottom: 30,
  },
  otpIntro: {
    paddingHorizontal: 30,
  },
  otpIntroEyebrow: {
    color: "#ed830d",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1.2,
    marginBottom: 10,
  },
  otpIntroTitle: {
    color: "#102b55",
    fontSize: 25,
    fontWeight: "800",
    lineHeight: 31,
  },
  otpIntroSubtitle: {
    color: "#667287",
    fontSize: 13,
    lineHeight: 18,
    marginTop: 9,
  },
  card: {
    backgroundColor: colors.white,
    marginHorizontal: 12,
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 20,
    borderRadius: 24,
    elevation: 7,
    shadowColor: "#26364f",
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.12,
    shadowRadius: 17,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  capIcon: { width: 39, height: 39 },
  title: {
    fontSize: 23,
    fontWeight: "800",
    color: "#102b55",
  },
  subtitle: {
    textAlign: "center",
    color: "#798397",
    fontSize: 14,
    marginTop: 5,
    marginBottom: 18,
  },
  phoneNumber: {
    color: "#102b55",
    fontWeight: "700",
  },
  otpContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  otpBox: {
    width: 56,
    height: 52,
    borderWidth: 1,
    borderColor: "#dce1e8",
    borderRadius: 12,
    textAlign: "center",
    fontSize: 22,
    fontWeight: "600",
    backgroundColor: colors.white,
  },
  resendContainer: {
    alignItems: "center",
    marginBottom: 15,
  },
  timerText: {
    color: colors.placeholder,
    fontSize: 13,
  },
  resendText: {
    color: colors.orange,
    fontWeight: "600",
    fontSize: 14,
  },
  button: {
    minHeight: 54,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: colors.white,
    fontWeight: "700",
    fontSize: 16,
  },
});
