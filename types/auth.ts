export interface User {
  id: string;
  name: string;
  email: string;
  password: string; // MVP: plain text (LocalStorage)
  coins: number;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  isLoggedIn: boolean;
}
