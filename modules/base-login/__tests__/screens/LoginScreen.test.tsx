/// <reference types="jest" />

import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Alert } from "react-native";
import LoginScreen from "../../screens/LoginScreen";

const mockLogin = jest.fn<Promise<boolean>, [string, string]>();

jest.mock("../../../../common/stores/useAuthStore", () => ({
  useAuthStore: (
    selector: (state: { login: (email: string, password: string) => Promise<boolean> }) => unknown,
  ) => selector({ login: mockLogin }),
}));

jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: jest.requireActual<typeof import("react-native")>("react-native").View,
}));

beforeEach(() => {
  mockLogin.mockReset();
  mockLogin.mockResolvedValue(true);
});

afterEach(() => {
  jest.restoreAllMocks();
});

async function enterCredentials(email: string, password: string) {
  await fireEvent.changeText(screen.getByPlaceholderText("Enter your email"), email);
  await fireEvent.changeText(screen.getByPlaceholderText("Enter your password"), password);
}

describe("LoginScreen", () => {
  it.each([
    ["", ""],
    ["   ", "test-password"],
    ["test@example.com", ""],
  ])("requires an email and password", async (email, password) => {
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
    await render(<LoginScreen />);
    await enterCredentials(email, password);

    await fireEvent.press(screen.getByText("Login"));

    expect(alert).toHaveBeenCalledWith(
      "Validation Error",
      "Please enter your email and password.",
    );
    expect(mockLogin).not.toHaveBeenCalled();
  });

  it("disables login while submitting and restores it after success", async () => {
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
    let resolveLogin: (success: boolean) => void = () => {
      throw new Error("Login was not started");
    };
    mockLogin.mockReturnValueOnce(
      new Promise<boolean>((resolve) => {
        resolveLogin = resolve;
      }),
    );
    await render(<LoginScreen />);
    await enterCredentials("  Test@example.com  ", "test-password");
    const button = screen.getByText("Login").parent;

    const submitting = fireEvent.press(screen.getByText("Login"));
    await waitFor(() => expect(button).toBeDisabled());
    expect(screen.queryByText("Login")).toBeNull();
    expect(mockLogin).toHaveBeenCalledWith("  Test@example.com  ", "test-password");
    expect(mockLogin).toHaveBeenCalledTimes(1);

    await act(() => resolveLogin(true));
    await submitting;
    expect(screen.getByText("Login")).toBeTruthy();
    expect(screen.getByText("Login").parent).not.toBeDisabled();
    expect(alert).not.toHaveBeenCalled();
  });

  it("reports invalid credentials and allows another attempt", async () => {
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
    mockLogin.mockResolvedValueOnce(false);
    await render(<LoginScreen />);
    await enterCredentials("test@example.com", "wrong");

    await fireEvent.press(screen.getByText("Login"));

    expect(alert).toHaveBeenCalledWith("Login Failed", "Invalid email or password.");
    expect(screen.getByText("Login").parent).not.toBeDisabled();
    await enterCredentials("test@example.com", "test-password");
    await fireEvent.press(screen.getByText("Login"));
    expect(mockLogin).toHaveBeenCalledTimes(2);
    expect(mockLogin).toHaveBeenLastCalledWith("test@example.com", "test-password");
  });

  it("reports unexpected errors and restores the login button", async () => {
    const error = new Error("Storage unavailable");
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
    const logError = jest.spyOn(console, "error").mockImplementation(() => {});
    mockLogin.mockRejectedValueOnce(error);
    await render(<LoginScreen />);
    await enterCredentials("test@example.com", "test-password");

    await fireEvent.press(screen.getByText("Login"));

    expect(logError).toHaveBeenCalledWith("Login failed:", error);
    expect(alert).toHaveBeenCalledWith("Error", "Unable to login. Please try again.");
    expect(screen.getByText("Login").parent).not.toBeDisabled();
  });
});