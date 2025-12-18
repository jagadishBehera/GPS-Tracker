import { View, Text, Image, StyleSheet } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { useEffect, useState } from "react";
import * as FileSystem from "expo-file-system";

export default function MapScreen({ onBack }) {
  const [data, setData] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const path = FileSystem.documentDirectory + "photos/data.json";
    const file = await FileSystem.getInfoAsync(path);
    if (file.exists) {
      setData(JSON.parse(await FileSystem.readAsStringAsync(path)));
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <MapView
        style={{ flex: 1 }}
        initialRegion={{
          latitude: data[0]?.latitude || 20.2961,
          longitude: data[0]?.longitude || 85.8245,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
      >
        {data.map((item) => (
          <Marker
            key={item.id}
            coordinate={{
              latitude: item.latitude,
              longitude: item.longitude,
            }}
            onPress={() => setSelected(item)}
          />
        ))}
      </MapView>

      {selected && (
        <View style={styles.card}>
          <Image source={{ uri: selected.image }} style={styles.image} />
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.title}>{selected.placeName}</Text>
            <Text>{selected.fullAddress}</Text>
            <Text>{selected.time}</Text>
          </View>
        </View>
      )}

      <Text style={styles.back} onPress={onBack}>
        ⬅ Back
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  back: {
    position: "absolute",
    top: 50,
    left: 20,
    backgroundColor: "#000",
    color: "#fff",
    padding: 8,
    borderRadius: 20,
  },
  card: {
    position: "absolute",
    bottom: 20,
    left: 10,
    right: 10,
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 16,
    elevation: 10,
  },
  image: {
    width: 90,
    height: 90,
    borderRadius: 12,
  },
  title: { fontWeight: "bold" },
});
