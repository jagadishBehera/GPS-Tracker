import React, { useRef } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Alert,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import { Ionicons } from "@expo/vector-icons";
import * as Sharing from "expo-sharing";
import { captureRef } from "react-native-view-shot";
import { uploadPhotoData } from "../utils/api";

const { height } = Dimensions.get("window");

export default function PreviewScreen({ photoUri, location, onBack }) {
  const captureRefContainer = useRef(null);

  // 📤 Capture + Upload
  const saveAndUpload = async () => {
    try {
      const uri = await captureRef(captureRefContainer, {
        format: "png",
        quality: 1,
      });

      await uploadPhotoData({
        photoUri: uri,
        location,
      });

      Alert.alert("Success", "Photo uploaded successfully");
    } catch (error) {
      Alert.alert("Error", error.message || "Upload failed");
    }
  };

  // 📤 Capture + Upload + Share
  const shareImage = async () => {
    try {
      const uri = await captureRef(captureRefContainer, {
        format: "png",
        quality: 1,
      });

      await uploadPhotoData({
        photoUri: uri,
        location,
      });

      await Sharing.shareAsync(uri, {
        mimeType: "image/png",
        dialogTitle: "Share Photo with Location",
      });
    } catch (error) {
      Alert.alert("Error", error.message || "Share failed");
    }
  };

  return (
    <View style={styles.container}>
      <View
        ref={captureRefContainer}
        collapsable={false}
        style={{ flex: 1, backgroundColor: "#fff" }}
      >
        {/* PHOTO */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: photoUri }} style={styles.image} />
          <View style={styles.watermark}>
            <Ionicons name="location-outline" size={16} color="#fff" />
            <Text style={styles.watermarkText}>
              {location.placeName}
              {"\n"}
              {location.fullAddress}
              {"\n"}
              {location.time}
            </Text>
          </View>
        </View>

        {/* MAP */}
        <View style={styles.mapContainer}>
          <MapView
            style={{ flex: 1 }}
            region={{
              latitude: location.latitude,
              longitude: location.longitude,
              latitudeDelta: 0.004,
              longitudeDelta: 0.004,
            }}
            scrollEnabled={false}
          >
            <Marker
              coordinate={{
                latitude: location.latitude,
                longitude: location.longitude,
              }}
            />
          </MapView>
        </View>
      </View>

      {/* ACTIONS */}
      <View style={styles.actions}>
        <TouchableOpacity onPress={onBack}>
          <Ionicons name="refresh" size={26} />
        </TouchableOpacity>

        <TouchableOpacity onPress={shareImage}>
          <Ionicons name="share-outline" size={26} />
        </TouchableOpacity>

        <TouchableOpacity onPress={saveAndUpload}>
          <Ionicons name="checkmark-circle" size={30} color="#0A84FF" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  imageContainer: { height: height * 0.5 },
  image: { width: "100%", height: "100%" },
  watermark: {
    position: "absolute",
    bottom: 10,
    right: 10,
    backgroundColor: "rgba(0,0,0,0.6)",
    padding: 8,
    borderRadius: 8,
    flexDirection: "row",
  },
  watermarkText: { color: "#fff", marginLeft: 6, fontSize: 12 },
  mapContainer: { height: height * 0.5 },
  actions: {
    position: "absolute",
    top: 40,
    right: 16,
    flexDirection: "row",
    gap: 16,
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 20,
  },
});
