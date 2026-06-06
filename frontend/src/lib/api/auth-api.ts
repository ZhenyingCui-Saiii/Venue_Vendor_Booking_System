import { User, UserRole } from "../common-datatypes";
import { readStorage, storageKeys, writeStorage } from "../storage";
import { apiRequest } from "./api-base";

// Type definitions for api calls

// Payload for registering
type RegisterPayload = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
  role: Exclude<UserRole, "admin">;
  avatarUrl?: string;
  bio?: string;
};

// Payload for signing in
type SignInPayload = {
  email: string;
  password: string;
};

// Types for api responses

// Response for signing in
type AuthResponse = {
  token: string;
  user: User;
};

// Response for registering
type RegisterResponse = {
  message: string;
  user: User;
};

// Helper functions

// Save auth session so user is logged in
export function saveAuthSession(token: string, user: User) {
  writeStorage(storageKeys.authToken, token);
  writeStorage(storageKeys.currentUser, user);
}

// Clear auth session so user is logged out
export function clearAuthSession() {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.removeItem(storageKeys.authToken);
  localStorage.removeItem(storageKeys.currentUser);
}

// Define auth api
export const authApi = {
  // Register
  register(payload: RegisterPayload) {
    return apiRequest<RegisterResponse>("/auth/register", {
      method: "POST",
      body: payload,
    });
  },

  // Sign in
  async signIn(payload: SignInPayload) {
    const response = await apiRequest<AuthResponse>("/auth/sign-in", {
      method: "POST",
      body: payload,
    });

    saveAuthSession(response.token, response.user);
    return response;
  },

  // Get self
  me() {
    return apiRequest<User>("/auth/me", { auth: true });
  },

  // Sign out
  async signOut() {
    try {
      await apiRequest<{ message: string }>("/auth/sign-out", {
        method: "POST",
        auth: true,
      });
    } finally {
      clearAuthSession();
    }
  },
};
