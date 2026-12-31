import { Directory, File, Paths } from "expo-file-system";

export class ImageStorageService {
  static async saveImage(uri: string): Promise<string> {
    const imageDirectory = new Directory(Paths.document, "recipe-images");

    if (!imageDirectory.exists) {
      imageDirectory.create();
    }

    const fileExtension = uri.split(".").pop()?.split("?")[0] ?? "jpg";
    const fileName = `${Date.now()}.${fileExtension}`;

    const sourceFile = new File(uri);
    const destinationFile = new File(imageDirectory, fileName);

    sourceFile.copy(destinationFile);

    console.log("Saved image:", destinationFile.uri);

    return destinationFile.uri;
  }

  static async deleteImage(uri: string): Promise<void> {
    const imageDirectory = new Directory(Paths.document, "recipe-images");

    // Only delete images stored inside the app's recipe-images directory.
    if (!uri.startsWith(`${imageDirectory.uri}/`)) {
      return;
    }

    const imageFile = new File(uri);

    if (imageFile.exists) {
      imageFile.delete();
      console.log("Deleted image:", uri);
    }
  }
}
