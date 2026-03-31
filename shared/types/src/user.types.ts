/**
 * User role types
 */
export type UserRole = 'admin' | 'instructor' | 'learner' | 'team_lead';

/**
 * OAuth provider types
 */
export type OAuthProvider = 'google' | 'github' | 'microsoft' | 'okta';

/**
 * User entity
 */
export interface User {
  id: string;
  email: string;
  username: string;
  role: UserRole;
  organizationId?: string;
  emailVerified: boolean;
  avatarUrl?: string;
  createdAt: Date;
  updatedAt: Date;
  lastLogin?: Date;
}

/**
 * User profile (extended user information)
 */
export interface UserProfile extends User {
  firstName?: string;
  lastName?: string;
  bio?: string;
  location?: string;
  website?: string;
  githubUsername?: string;
  twitterUsername?: string;
  linkedinUrl?: string;
}

/**
 * User registration request
 */
export interface UserRegistrationRequest {
  email: string;
  username: string;
  password: string;
  organizationCode?: string;
}

/**
 * User login request
 */
export interface UserLoginRequest {
  email: string;
  password: string;
}

/**
 * User login response
 */
export interface UserLoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: User;
}

/**
 * JWT token payload
 */
export interface JwtPayload {
  sub: string; // user ID
  email: string;
  role: UserRole;
  iat: number;
  exp: number;
}

/**
 * OAuth connection
 */
export interface OAuthConnection {
  id: string;
  userId: string;
  provider: OAuthProvider;
  providerUserId: string;
  accessToken?: string;
  refreshToken?: string;
  expiresAt?: Date;
  createdAt: Date;
}

/**
 * Password reset request
 */
export interface PasswordResetRequest {
  email: string;
}

/**
 * Password reset confirmation
 */
export interface PasswordResetConfirmation {
  token: string;
  newPassword: string;
}

/**
 * User update request
 */
export interface UserUpdateRequest {
  username?: string;
  firstName?: string;
  lastName?: string;
  bio?: string;
  location?: string;
  website?: string;
  avatarUrl?: string;
}
