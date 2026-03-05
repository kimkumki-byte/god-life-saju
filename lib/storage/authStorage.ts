import { v4 as uuidv4 } from 'uuid';
import type { User } from '@/types/auth';

const USERS_KEY = 'saju_users';
const SESSION_KEY = 'saju_session';

function getUsers(): User[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveUsers(users: User[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function register(name: string, email: string, password: string): User | null {
  const users = getUsers();
  if (users.find(u => u.email === email)) return null; // 이미 존재
  const user: User = {
    id: uuidv4(),
    name,
    email,
    password,
    coins: 0,
    createdAt: new Date().toISOString(),
  };
  saveUsers([...users, user]);
  saveSession(user.id);
  return user;
}

export function login(email: string, password: string): User | null {
  const users = getUsers();
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) return null;
  saveSession(user.id);
  return user;
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
}

export function deleteAccount(userId: string) {
  const users = getUsers().filter(u => u.id !== userId);
  saveUsers(users);
  localStorage.removeItem(SESSION_KEY);
}

export function getCurrentUser(): User | null {
  if (typeof window === 'undefined') return null;
  const userId = localStorage.getItem(SESSION_KEY);
  if (!userId) return null;
  const users = getUsers();
  return users.find(u => u.id === userId) || null;
}

function saveSession(userId: string) {
  localStorage.setItem(SESSION_KEY, userId);
}
