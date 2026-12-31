/// <reference types="jest" />

import { ImageStorageService } from "../ImageStorageService";

const mockCreateDirectory = jest.fn();
const mockCopyFile = jest.fn();
const mockDeleteFile = jest.fn();
const mockFileConstructed = jest.fn();
let mockDirectoryExists = false;
let mockFileExists = false;

jest.mock("expo-file-system", () => ({
  Paths: { document: "file:///documents" },
  Directory: class {
    uri: string;

    constructor(parent: string, name: string) {
      this.uri = `${parent}/${name}`;
    }

    get exists() {
      return mockDirectoryExists;
    }

    create() {
      mockCreateDirectory();
    }
  },
  File: class {
    uri: string;

    constructor(parent: string | { uri: string }, name?: string) {
      this.uri = typeof parent === "string" ? parent : `${parent.uri}/${name}`;
      mockFileConstructed(this.uri);
    }

    get exists() {
      return mockFileExists;
    }

    copy(destination: { uri: string }) {
      mockCopyFile(destination);
    }

    delete() {
      mockDeleteFile();
    }
  },
}));

beforeEach(() => {
  jest.resetAllMocks();
  mockDirectoryExists = false;
  mockFileExists = false;
  jest.spyOn(Date, "now").mockReturnValue(123456);
  jest.spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("ImageStorageService", () => {
  it("creates the image directory and copies the image with its extension", async () => {
    const savedUri = await ImageStorageService.saveImage("file:///picker/photo.png?token=123");

    expect(mockCreateDirectory).toHaveBeenCalledTimes(1);
    expect(mockFileConstructed).toHaveBeenNthCalledWith(1, "file:///picker/photo.png?token=123");
    expect(mockCopyFile).toHaveBeenCalledWith(
      expect.objectContaining({ uri: "file:///documents/recipe-images/123456.png" }),
    );
    expect(savedUri).toBe("file:///documents/recipe-images/123456.png");
  });

  it("reuses an existing image directory", async () => {
    mockDirectoryExists = true;

    await expect(ImageStorageService.saveImage("file:///picker/photo.jpg")).resolves.toBe(
      "file:///documents/recipe-images/123456.jpg",
    );
    expect(mockCreateDirectory).not.toHaveBeenCalled();
    expect(mockCopyFile).toHaveBeenCalledTimes(1);
  });

  it("propagates errors while creating the directory or copying an image", async () => {
    const createError = new Error("Cannot create directory");
    mockCreateDirectory.mockImplementationOnce(() => {
      throw createError;
    });
    await expect(ImageStorageService.saveImage("file:///picker/photo.jpg")).rejects.toBe(createError);
    expect(mockCopyFile).not.toHaveBeenCalled();

    mockDirectoryExists = true;
    const copyError = new Error("Cannot copy image");
    mockCopyFile.mockImplementationOnce(() => {
      throw copyError;
    });
    await expect(ImageStorageService.saveImage("file:///picker/photo.jpg")).rejects.toBe(copyError);
  });

  it("deletes an existing image in the recipe directory", async () => {
    mockFileExists = true;
    const uri = "file:///documents/recipe-images/123456.jpg";

    await ImageStorageService.deleteImage(uri);

    expect(mockFileConstructed).toHaveBeenCalledWith(uri);
    expect(mockDeleteFile).toHaveBeenCalledTimes(1);
  });

  it("does not delete a missing image", async () => {
    await ImageStorageService.deleteImage("file:///documents/recipe-images/missing.jpg");

    expect(mockFileConstructed).toHaveBeenCalledTimes(1);
    expect(mockDeleteFile).not.toHaveBeenCalled();
  });

  it.each([
    "file:///picker/photo.jpg",
    "file:///documents/recipe-images-backup/photo.jpg",
    "file:///documents/recipe-images",
  ])("does not delete a URI outside the recipe directory: %s", async (uri) => {
    mockFileExists = true;

    await ImageStorageService.deleteImage(uri);

    expect(mockFileConstructed).not.toHaveBeenCalled();
    expect(mockDeleteFile).not.toHaveBeenCalled();
  });

  it("propagates deletion errors", async () => {
    mockFileExists = true;
    const error = new Error("Cannot delete image");
    mockDeleteFile.mockImplementationOnce(() => {
      throw error;
    });

    await expect(
      ImageStorageService.deleteImage("file:///documents/recipe-images/photo.jpg"),
    ).rejects.toBe(error);
  });
});