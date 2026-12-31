/// <reference types="jest" />

import AsyncStorage from "@react-native-async-storage/async-storage";
import { AuthService } from "../../services/AuthService";
import { useAuthStore } from "../useAuthStore";

jest.mock("@react-native-async-storage/async-storage", () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

jest.mock("../../services/AuthService", () => ({
  AuthService: { login: jest.fn() },
}));

const mockLogin = jest.mocked(AuthService.login);
const mockGetItem = jest.mocked(AsyncStorage.getItem);
const mockSetItem = jest.mocked(AsyncStorage.setItem);
const mockRemoveItem = jest.mocked(AsyncStorage.removeItem);
const authKey = "@recipe_book/authenticated";

beforeEach(() => {
  jest.resetAllMocks();
  mockGetItem.mockResolvedValue(null);
  mockSetItem.mockResolvedValue(undefined);
  mockRemoveItem.mockResolvedValue(undefined);
  useAuthStore.setState({ isAuthenticated: false, loading: true });
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("useAuthStore", () => {
  it("authenticates valid credentials after storing the session", async () => {
    mockLogin.mockResolvedValue(true);
    let finishWrite: () => void = () => {
      throw new Error("Storage write was not started");
    };
    mockSetItem.mockReturnValueOnce(new Promise<void>((resolve) => {
      finishWrite = resolve;
    }));

    const login = useAuthStore.getState().login("test@example.com", "test-password");
    await Promise.resolve();
    expect(mockLogin).toHaveBeenCalledWith("test@example.com", "test-password");
    expect(mockSetItem).toHaveBeenCalledWith(authKey, "true");
    expect(useAuthStore.getState().isAuthenticated).toBe(false);

    finishWrite();
    await expect(login).resolves.toBe(true);
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
  });

  it("rejects invalid credentials without persisting or changing authentication", async () => {
    mockLogin.mockResolvedValue(false);

    await expect(useAuthStore.getState().login("test@example.com", "wrong")).resolves.toBe(false);

    expect(mockSetItem).not.toHaveBeenCalled();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });

  it("propagates login errors without marking the user authenticated", async () => {
    const error = new Error("Authentication failed");
    mockLogin.mockRejectedValueOnce(error);

    await expect(useAuthStore.getState().login("test@example.com", "test-password")).rejects.toBe(error);
    expect(mockSetItem).not.toHaveBeenCalled();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });

  it("does not authenticate if saving the session fails", async () => {
    const error = new Error("Storage write failed");
    mockLogin.mockResolvedValue(true);
    mockSetItem.mockRejectedValueOnce(error);

    await expect(useAuthStore.getState().login("test@example.com", "test-password")).rejects.toBe(error);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });

  it("removes the stored session before logging out", async () => {
    useAuthStore.setState({ isAuthenticated: true });
    let finishRemoval: () => void = () => {
      throw new Error("Storage removal was not started");
    };
    mockRemoveItem.mockReturnValueOnce(new Promise<void>((resolve) => {
      finishRemoval = resolve;
    }));

    const logout = useAuthStore.getState().logout();
    expect(mockRemoveItem).toHaveBeenCalledWith(authKey);
    expect(useAuthStore.getState().isAuthenticated).toBe(true);

    finishRemoval();
    await logout;
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });

  it("preserves authentication and propagates logout storage errors", async () => {
    const error = new Error("Storage removal failed");
    useAuthStore.setState({ isAuthenticated: true });
    mockRemoveItem.mockRejectedValueOnce(error);

    await expect(useAuthStore.getState().logout()).rejects.toBe(error);
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
  });

  it.each([
    ["true", true],
    ["false", false],
    ["TRUE", false],
    [null, false],
  ])("initializes authentication from stored value %s", async (stored, expected) => {
    mockGetItem.mockResolvedValueOnce(stored);
    useAuthStore.setState({ isAuthenticated: !expected });

    await useAuthStore.getState().initializeAuth();

    expect(mockGetItem).toHaveBeenCalledWith(authKey);
    expect(useAuthStore.getState()).toMatchObject({
      isAuthenticated: expected,
      loading: false,
    });
  });

  it("logs initialization failures and clears authentication and loading", async () => {
    const error = new Error("Storage read failed");
    const logError = jest.spyOn(console, "error").mockImplementation(() => {});
    useAuthStore.setState({ isAuthenticated: true });
    mockGetItem.mockRejectedValueOnce(error);

    await useAuthStore.getState().initializeAuth();

    expect(logError).toHaveBeenCalledWith("Failed to initialize authentication:", error);
    expect(useAuthStore.getState()).toMatchObject({
      isAuthenticated: false,
      loading: false,
    });
  });
});