// User types
export * from './user.types';

// Content types
export * from './content.types';

// Challenge types
export * from './challenge.types';

// Gamification types
export * from './gamification.types';

// API types
export * from './api.types';

/**
 * Common utility types
 */

// Make all properties optional
export type PartialBy<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

// Make specific properties required
export type RequiredBy<T, K extends keyof T> = Omit<T, K> & Required<Pick<T, K>>;

// Nullable type
export type Nullable<T> = T | null;

// Optional type
export type Optional<T> = T | undefined;

// Date string (ISO 8601 format)
export type DateString = string;

// UUID string
export type UUID = string;

// ID type (could be number or string depending on database)
export type ID = string | number;
