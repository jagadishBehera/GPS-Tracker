import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Alert,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Location from "expo-location";
import { useRef, useState, useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";

export default function CameraScreen({ onCapture }) {
  const cameraRef = useRef(null);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [facing, setFacing] = useState("back");
  const [liveLocation, setLiveLocation] = useState(null);
  const [locationSub, setLocationSub] = useState(null);

  const scaleAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  //  LOCATION TRACKING
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission required", "Location permission is needed");
        return;
      }

      const sub = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 2000,
          distanceInterval: 1,
        },
        (loc) => setLiveLocation(loc.coords)
      );

      setLocationSub(sub);
    })();

    return () => locationSub?.remove();
  }, []);

  // CAMERA PERMISSION
  if (!cameraPermission) return <View />;

  if (!cameraPermission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.infoText}>Camera permission required</Text>
        <TouchableOpacity onPress={requestCameraPermission}>
          <Text style={styles.link}>Allow Camera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  //  TAKE PHOTO WITH ANIMATION
  const takePicture = async () => {
    if (!liveLocation) {
      Alert.alert("Please wait", "Getting your location...");
      return;
    }

    Animated.sequence([
      Animated.spring(scaleAnim, { toValue: 0.8, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }),
    ]).start();

    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 1 });

      const address = await Location.reverseGeocodeAsync({
        latitude: liveLocation.latitude,
        longitude: liveLocation.longitude,
      });

      const place = address[0] || {};

      onCapture(photo.uri, {
        latitude: liveLocation.latitude,
        longitude: liveLocation.longitude,
        accuracy: liveLocation.accuracy,
        placeName:
          place.name ||
          place.district ||
          place.city ||
          place.region ||
          "Unknown",
        fullAddress: `${place.street || ""}, ${place.district || ""}`,
        city: place.city,
        region: place.region,
        pincode: place.postalCode,
        time: new Date().toLocaleString(),
      });
    } catch (error) {
      console.warn("Error taking picture:", error);
    }
  };

  //  FLIP CAMERA WITH ROTATION ANIMATION
  const flipCamera = () => {
    Animated.timing(rotateAnim, {
      toValue: facing === "back" ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();

    setFacing(facing === "back" ? "front" : "back");
  };

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });

  return (
    <View style={{ flex: 1 }}>
      <CameraView ref={cameraRef} style={styles.camera} facing={facing} />

      {/* TOP OVERLAY */}
      {liveLocation && (
        <View style={styles.topOverlay}>
          <Ionicons name="location-outline" size={18} color="#0A84FF" />
          <Text style={styles.badgeText}>
            ±{Math.round(liveLocation.accuracy)} m
          </Text>
        </View>
      )}

      {/* CAMERA CONTROLS */}
      <View style={styles.controls}>
        {/* Capture button center */}
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <TouchableOpacity onPress={takePicture} style={styles.captureBtn} />
        </Animated.View>
      </View>

      {/* Flip button fixed right side */}
      <Animated.View
        style={[
          styles.floatingButtonRight,
          { transform: [{ rotateY: rotateInterpolate }] },
        ]}
      >
        <TouchableOpacity onPress={flipCamera}>
          <Ionicons name="camera-reverse-outline" size={28} color="#111" />
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f9f9f9",
    paddingHorizontal: 20,
  },
  infoText: { fontSize: 16, color: "#333", textAlign: "center" },
  link: { color: "#0A84FF", marginTop: 12, fontSize: 16, fontWeight: "600" },
  camera: { flex: 1, backgroundColor: "#000" },

  // TOP BADGE
  topOverlay: {
    position: "absolute",
    top: 50,
    left: 20,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.9)",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  badgeText: { marginLeft: 6, fontSize: 13, fontWeight: "600", color: "#111" },

  // CONTROLS
  controls: {
    position: "absolute",
    bottom: 40,
    width: "100%",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },

  captureBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#fff",
    borderWidth: 6,
    borderColor: "#ddd",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 5,
  },

  floatingButtonRight: {
    position: "absolute",
    right: 20,
    bottom: 50,
    backgroundColor: "rgba(255,255,255,0.95)",
    padding: 12,
    borderRadius: 50,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
});
