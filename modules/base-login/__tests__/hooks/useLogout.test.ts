/// <reference types="jest" />

import { act, renderHook } from "@testing-library/react-native";
import { Alert } from "react-native";
import { useLogout } from "../../src/hooks/useLogout";

const mockLogout = jest.fn<Promise<void>, []>();

jest.mock("../../../../common/stores/useAuthStore", () => ({
  useAuthStore: (selector: (state: { logout: () => Promise<void> }) => unknown) =>
    selector({ logout: mockLogout }),
}));

beforeEach(() => {
  mockLogout.mockReset();
  mockLogout.mockResolvedValue(undefined);
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("useLogout", () => {
  it("offers a cancellation option without logging out", async () => {
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
    const { result } = await renderHook(() => useLogout());

    await act(() => result.current.handleLogout());

    expect(alert).toHaveBeenCalledWith(
      "Logout",
      "Are you sure you want to logout?",
      expect.any(Array),
    );
    const cancel = alert.mock.calls[0][2]?.find((button) => button.text === "Cancel");
    expect(cancel?.style).toBe("cancel");
    expect(cancel?.onPress).toBeUndefined();
    expect(mockLogout).not.toHaveBeenCalled();
  });

  it("logs out only when the destructive action is confirmed", async () => {
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
    const { result } = await renderHook(() => useLogout());

    await act(() => result.current.handleLogout());
    const confirm = alert.mock.calls[0][2]?.find((button) => button.text === "Logout");
    expect(confirm?.style).toBe("destructive");
    expect(confirm?.onPress).toBeDefined();
    expect(mockLogout).not.toHaveBeenCalled();

    await act(async () => {
      await confirm?.onPress?.();
    });

    expect(mockLogout).toHaveBeenCalledTimes(1);
    expect(alert).toHaveBeenCalledTimes(1);
  });

  it("logs failures and alerts the user", async () => {
    const error = new Error("Storage unavailable");
    mockLogout.mockRejectedValueOnce(error);
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
    const logError = jest.spyOn(console, "error").mockImplementation(() => {});
    const { result } = await renderHook(() => useLogout());

    await act(() => result.current.handleLogout());
    const confirm = alert.mock.calls[0][2]?.find((button) => button.text === "Logout");
    expect(confirm?.onPress).toBeDefined();
    await act(async () => {
      await confirm?.onPress?.();
    });

    expect(mockLogout).toHaveBeenCalledTimes(1);
    expect(logError).toHaveBeenCalledWith("Logout failed:", error);
    expect(alert).toHaveBeenCalledWith("Error", "Unable to logout. Please try again.");
  });
});