import * as FileSystem from "expo-file-system";
import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";

const shareImage = async (viewRef) => {
  try {
    // Capture the view (image + watermark)
    const uri = await captureRef(viewRef, { format: "png", quality: 1 });

    // Copy to cache directory to make it shareable
    const fileName = FileSystem.cacheDirectory + `share_${Date.now()}.png`;
    await FileSystem.copyAsync({ from: uri, to: fileName });

    // Share the copied file
    await Sharing.shareAsync(fileName);
  } catch (error) {
    console.warn("Error sharing photo:", error);
  }
};
