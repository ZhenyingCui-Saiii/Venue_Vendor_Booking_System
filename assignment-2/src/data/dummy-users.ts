// Dummy user data for local development (stored in localStorage)

import { storageKeys } from "@/lib/storage";

export type UserRole = "hirer" | "vendor";

// Interface for user
export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  phone: string;
  role: UserRole;
}

// Dummy users
const initialUsers: User[] = [
  // Hirers
  {
    id: 1,
    name: "Sai",
    email: "sai_hirer@gmail.com",
    password: "Sai@1234",
    phone: "0411000001",
    role: "hirer",
  },
  {
    id: 2,
    name: "Paul",
    email: "paul_hirer@gmail.com",
    password: "Paul@1234",
    phone: "0411000002",
    role: "hirer",
  },
  {
    id: 3,
    name: "Frank",
    email: "frank_hirer@gmail.com",
    password: "Frank@1234",
    phone: "0411000003",
    role: "hirer",
  },
  // Vendors
  {
    id: 4,
    name: "Sai",
    email: "sai_vendor@gmail.com",
    password: "Sai@1234",
    phone: "0422000001",
    role: "vendor",
  },
  {
    id: 5,
    name: "Paul",
    email: "paul_vendor@gmail.com",
    password: "Paul@1234",
    phone: "0422000002",
    role: "vendor",
  },
  {
    id: 6,
    name: "Frank",
    email: "frank_vendor@gmail.com",
    password: "Frank@1234",
    phone: "0422000003",
    role: "vendor",
  },
];

// Hashes password for storing in database/localStorage
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Initializes dummy users
export async function initDummyUsers() {
  if (typeof window === "undefined") return;
  const existing = localStorage.getItem(storageKeys.users);
  if (existing) {
    const users: User[] = JSON.parse(existing);
    if (users[0]?.password?.length === 64) return;
  }
  const hashed = await Promise.all(
    initialUsers.map(async (u) => ({
      ...u,
      password: await hashPassword(u.password),
    })),
  );
  localStorage.setItem(storageKeys.users, JSON.stringify(hashed));
}

// Gets users from localStorage
// Can be replaced with readStorage function
// Returns users array or empty array if no users were found in localStorage
export function getUsers(): User[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(storageKeys.users);
  return raw ? JSON.parse(raw) : [];
}

// Finds user by email and password
// Returns given user or null if no user was found
export async function findUser(
  email: string,
  password: string,
): Promise<User | null> {
  const users = getUsers();
  const hashed = await hashPassword(password);
  return users.find((u) => u.email === email && u.password === hashed) ?? null;
}
