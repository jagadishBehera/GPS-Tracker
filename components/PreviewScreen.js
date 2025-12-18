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
import * as FileSystem from "expo-file-system";
import { captureRef } from "react-native-view-shot";
import { savePhotoWithLocation } from "../utils/savePhoto";

const { height } = Dimensions.get("window");

export default function PreviewScreen({ photoUri, location, onBack }) {
  const imageRef = useRef(null);

  const shareImage = async () => {
    try {
      if (!imageRef.current) {
        Alert.alert("Error", "Cannot share at the moment");
        return;
      }

      // Capture image with watermark
      const uri = await captureRef(imageRef.current, {
        format: "png",
        quality: 1,
        result: "tmpfile",
      });

      // Check if sharing is available
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        Alert.alert(
          "Sharing not available",
          "Sharing is not available on this device"
        );
        return;
      }

      // Share the captured image with watermark
      await Sharing.shareAsync(uri, {
        mimeType: "image/png",
        dialogTitle: "Share Photo with Location",
        UTI: "public.png",
      });
    } catch (error) {
      console.warn("Error sharing photo:", error);
      Alert.alert("Share Failed", error.message || "Could not share the photo");
    }
  };

  const save = async () => {
    try {
      await savePhotoWithLocation(photoUri, location);
      onBack();
    } catch (error) {
      Alert.alert("Save Failed", error.message || "Could not save the photo");
    }
  };

  return (
    <View style={styles.container}>
      {/* IMAGE + WATERMARK (50%) */}
      <View style={styles.imageContainer}>
        <View
          ref={imageRef}
          collapsable={false}
          style={{ flex: 1, position: "relative" }}
        >
          <Image
            source={{ uri: photoUri }}
            style={styles.image}
            resizeMode="cover"
          />

          {/* GPS-style watermark */}
          <View style={styles.watermarkContainer}>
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
      </View>

      {/* MAP (50%) */}
      <View style={styles.mapSection}>
        <MapView
          style={{ flex: 1 }}
          region={{
            latitude: location.latitude,
            longitude: location.longitude,
            latitudeDelta: 0.004,
            longitudeDelta: 0.004,
          }}
          scrollEnabled={false}
          zoomEnabled={false}
          rotateEnabled={false}
          pitchEnabled={false}
        >
          <Marker
            coordinate={{
              latitude: location.latitude,
              longitude: location.longitude,
            }}
          />
        </MapView>

        <View style={styles.detailsCard}>
          <Text style={styles.address}>{location.fullAddress}</Text>
          <Text style={styles.sub}>
            {location.city}, {location.region} – {location.pincode}
          </Text>
          <Text style={styles.time}>{location.time}</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity onPress={onBack} style={styles.actionButton}>
          <Ionicons name="refresh" size={26} color="#111" />
        </TouchableOpacity>

        <TouchableOpacity onPress={shareImage} style={styles.actionButton}>
          <Ionicons name="share-outline" size={26} color="#111" />
        </TouchableOpacity>

        <TouchableOpacity onPress={save} style={styles.actionButton}>
          <Ionicons name="checkmark-circle" size={30} color="#0A84FF" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  imageContainer: {
    height: height * 0.5,
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },

  watermarkContainer: {
    position: "absolute",
    bottom: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    maxWidth: "80%",
  },
  watermarkText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 12,
    marginLeft: 4,
    textAlign: "right",
    lineHeight: 16,
  },

  mapSection: {
    height: height * 0.5,
    position: "relative",
  },
  detailsCard: {
    position: "absolute",
    bottom: 16,
    left: 16,
    right: 16,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 14,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 5,
  },
  address: {
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 20,
  },
  sub: {
    fontSize: 13,
    color: "#555",
    marginTop: 4,
    lineHeight: 18,
  },
  time: {
    fontSize: 12,
    color: "#888",
    marginTop: 6,
  },

  actions: {
    position: "absolute",
    top: 45,
    right: 16,
    flexDirection: "row",
    gap: 18,
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  actionButton: {
    padding: 4,
  },
});
