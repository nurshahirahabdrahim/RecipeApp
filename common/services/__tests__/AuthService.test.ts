/// <reference types="jest" />

import { AuthService } from "../AuthService";

describe("AuthService.login", () => {
  it("accepts the mock user's credentials", async () => {
    await expect(AuthService.login("emma@gmail.com", "Abcd123$")).resolves.toBe(true);
  });

  it("normalizes whitespace and case in the email", async () => {
    await expect(AuthService.login("  EMMA@GMAIL.COM  ", "Abcd123$")).resolves.toBe(true);
  });

  it.each([
    ["another@example.com", "Abcd123$"],
    ["", "Abcd123$"],
    ["emma@gmail.com", ""],
    ["emma@gmail.com", "wrong-password"],
    ["emma@gmail.com", "abcd123$"],
    ["emma@gmail.com", " Abcd123$ "],
  ])("rejects invalid credentials for email %s", async (email, password) => {
    await expect(AuthService.login(email, password)).resolves.toBe(false);
  });
});