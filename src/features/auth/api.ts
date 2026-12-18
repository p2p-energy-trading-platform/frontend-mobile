import { apiRequest } from '@/lib/api-client';
import type { SessionUser } from '@/store/app-store';

/** Tokens come back in the JSON body because the app sends `X-Client-Type: mobile`. */
export type SessionTokensPayload = {
  accessToken?: string;
  refreshToken?: string;
  expiresIn?: number;
};

export type LoginResponse = SessionTokensPayload & {
  userId: string;
  email: string;
};

export type RegisterResponse = LoginResponse & {
  status: string;
  createdAt: string;
};

export type MeResponse = SessionUser & {
  name: string;
  status: string;
  role: string;
};

export type AccountProfileResponse = {
  userId?: string;
  name?: string;
  email?: string;
  status?: string;
  createdAt?: string;
};

export type EmailChangeResponse = {
  success?: boolean;
  message?: string;
  email?: string;
};

export type GoogleExchangeResponse = SessionTokensPayload & {
  userId: string;
  email: string;
  isNewUser: boolean;
};

export function login(body: { email: string; password: string }) {
  return apiRequest<LoginResponse>('/api/v1/auth/login', { method: 'POST', body, auth: false });
}

/** The gateway field is `name` (not `fullName`) and allows 1 to 100 characters. */
export function register(body: { name: string; email: string; password: string }) {
  return apiRequest<RegisterResponse>('/api/v1/auth/register', {
    method: 'POST',
    body,
    auth: false,
  });
}

export function verifyEmail(body: { email: string; otp: string }) {
  return apiRequest<{ success: boolean; message: string }>('/api/v1/auth/verify-email', {
    method: 'POST',
    body,
    auth: false,
  });
}

export function resendOtp(email: string) {
  return apiRequest<{ success: boolean }>('/api/v1/auth/resend-otp', {
    method: 'POST',
    body: { email },
    auth: false,
  });
}

export function requestPasswordReset(email: string) {
  return apiRequest<{ success: boolean }>('/api/v1/auth/password-reset', {
    method: 'POST',
    body: { email },
    auth: false,
  });
}

export function resetPassword(body: { token: string; newPassword: string }) {
  return apiRequest<{ success: boolean }>('/api/v1/auth/password-reset/confirm', {
    method: 'POST',
    body,
    auth: false,
  });
}

export function getMe() {
  return apiRequest<MeResponse>('/api/v1/auth/me');
}

export function getAccountProfile() {
  return apiRequest<AccountProfileResponse>('/api/v1/auth/profile');
}

export function updateAccountProfile(body: { name: string }) {
  return apiRequest<AccountProfileResponse>('/api/v1/auth/profile', { method: 'PATCH', body });
}

export async function changePassword(body: { currentPassword: string; newPassword: string }) {
  // Renews an expired access token first, so a 401 below can only mean a wrong password.
  await getMe();

  return apiRequest<{ success?: boolean; message?: string }>('/api/v1/auth/change-password', {
    method: 'POST',
    body,
    refreshOnUnauthorized: false,
  });
}

export function requestEmailChange(body: { newEmail: string }) {
  return apiRequest<EmailChangeResponse>('/api/v1/auth/email-change', {
    method: 'POST',
    body,
  });
}

/** The emailed deep-link token is sufficient to confirm an email change. */
export function verifyEmailChange(body: { token: string }) {
  return apiRequest<EmailChangeResponse>('/api/v1/auth/email-change/verify', {
    method: 'POST',
    body,
    auth: false,
  });
}

export function exchangeGoogleHandoff(body: { handoff: string; codeVerifier: string }) {
  return apiRequest<GoogleExchangeResponse>('/api/v1/auth/google/mobile/exchange', {
    method: 'POST',
    body,
    auth: false,
  });
}

/** Public route: it only needs the refresh token, so it also works with an expired access token. */
export function logout(refreshToken: string) {
  return apiRequest<void>('/api/v1/auth/logout', {
    method: 'POST',
    body: { refreshToken },
    auth: false,
  });
}
