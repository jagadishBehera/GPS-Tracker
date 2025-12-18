import axios from "axios";
import * as FileSystem from "expo-file-system";

export const uploadPhotoData = async ({ photoUri, location }) => {
  try {
    let uri = photoUri;

    // Convert asset:// → file://
    if (uri.startsWith("asset://")) {
      const fileInfo = await FileSystem.getInfoAsync(uri);
      if (!fileInfo.exists) {
        throw new Error("Image file not found");
      }
      uri = fileInfo.uri;
    }

    // Google Maps URL (MapUri)
    const mapUri = `https://www.google.com/maps?q=${location.latitude},${location.longitude}`;

    const formData = new FormData();

    // FILE (Image)
    formData.append("Selfi", {
      uri,
      name: `phato_${Date.now()}.png`,
      type: "image/png",
    });

    // TEXT FIELDS
    formData.append("EmployeeId", "34");
    formData.append("Latitude", location.latitude.toString());
    formData.append("Longitude", location.longitude.toString());
    formData.append("MapUri", mapUri);

    console.log("Uploading Data:", {
      EmployeeId: 34,
      Latitude: location.latitude,
      Longitude: location.longitude,
      MapUri: mapUri,
      selfi: uri,
    });

    const response = await axios.post(
      "https://hrptc.tranzol.com/MobileAppAPI/EmployeeAttendance",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    console.log("Upload Success:", response.data);
    return response.data;
  } catch (error) {
    console.error("Upload Error:", error.response?.data || error.message);
    throw error;
  }
};
