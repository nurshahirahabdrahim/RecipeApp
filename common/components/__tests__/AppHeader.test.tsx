/// <reference types="jest" />

import { fireEvent, render, screen } from "@testing-library/react-native";
import AppHeader from "../AppHeader";

jest.mock("lucide-react-native", () => {
  const React = jest.requireActual<typeof import("react")>("react");
  const { Text } = jest.requireActual<typeof import("react-native")>("react-native");
  return { ArrowLeft: () => React.createElement(Text, null, "Back") };
});

describe("AppHeader", () => {
  it("displays the supplied title", async () => {
    await render(<AppHeader title="Recipe Details" onBack={jest.fn()} />);

    expect(screen.getByText("Recipe Details")).toBeTruthy();
  });

  it("calls onBack when the back button is pressed", async () => {
    const onBack = jest.fn();
    await render(<AppHeader title="Recipe Details" onBack={onBack} />);

    await fireEvent.press(screen.getByText("Back"));

    expect(onBack).toHaveBeenCalledTimes(1);
  });
});