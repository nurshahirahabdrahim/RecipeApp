const MOCK_USER = {
  email: "emma@gmail.com",
  password: "Abcd123$",
};

export class AuthService {
  static async login(email: string, password: string): Promise<boolean> {
    return (
      email.trim().toLowerCase() === MOCK_USER.email &&
      password === MOCK_USER.password
    );
  }
}
