import { View, TouchableOpacity, Text, StyleSheet } from "react-native";
import { useState, useEffect } from "react";
import * as Location from "expo-location";
import { Ionicons } from "@expo/vector-icons";

import CameraScreen from "./components/CameraScreen";
import PreviewScreen from "./components/PreviewScreen";
import MapScreen from "./components/MapScreen";

export default function App() {
  const [screen, setScreen] = useState("camera");
  const [photo, setPhoto] = useState(null);
  const [location, setLocation] = useState(null);

  useEffect(() => {
    Location.requestForegroundPermissionsAsync();
  }, []);

  if (screen === "map") {
    return <MapScreen onBack={() => setScreen("camera")} />;
  }

  return (
    <View style={styles.container}>
      {photo ? (
        <PreviewScreen
          photoUri={photo}
          location={location}
          onBack={() => setPhoto(null)}
        />
      ) : (
        <>
          <CameraScreen
            onCapture={(uri, loc) => {
              setPhoto(uri);
              setLocation(loc);
            }}
          />

          <TouchableOpacity
            onPress={() => setScreen("map")}
            style={styles.mapButton}
          >
            <Ionicons name="map-outline" size={20} color="#fff" />
            <Text style={styles.mapButtonText}>Map</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  mapButton: {
    position: "absolute",
    top: 50,
    right: 20,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1e40af", // nice blue
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  mapButtonText: {
    color: "#fff",
    fontSize: 16,
    marginLeft: 6,
    fontWeight: "600",
  },
});
