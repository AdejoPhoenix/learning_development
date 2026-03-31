// Content Service Types
// Shared types for courses, modules, and learning content

export enum Difficulty {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
  EXPERT = 'expert',
}

export enum ContentType {
  VIDEO = 'video',
  TEXT = 'text',
  CHALLENGE = 'challenge',
  QUIZ = 'quiz',
  LAB = 'lab',
  ASSESSMENT = 'assessment',
}

export enum EnrollmentStatus {
  ACTIVE = 'active',
  COMPLETED = 'completed',
  DROPPED = 'dropped',
  PAUSED = 'paused',
}

export enum ModuleProgressStatus {
  NOT_STARTED = 'not_started',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
}

// ==================== COURSE TYPES ====================

export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  shortDescription?: string;
  difficulty: Difficulty;
  technologyStack: string;
  estimatedHours: number;
  thumbnailUrl?: string;
  bannerUrl?: string;
  objectives: string[];
  prerequisites: string[];
  tags: string[];
  instructorId: string;
  instructorName: string;
  instructorBio?: string;
  enrolledCount: number;
  completedCount: number;
  ratingAverage: number;
  ratingCount: number;
  isPublished: boolean;
  isFeatured: boolean;
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  modules?: Module[];
}

export interface CourseListItem {
  id: string;
  title: string;
  slug: string;
  shortDescription?: string;
  difficulty: Difficulty;
  technologyStack: string;
  estimatedHours: number;
  thumbnailUrl?: string;
  instructorName: string;
  enrolledCount: number;
  ratingAverage: number;
  ratingCount: number;
  tags: string[];
  moduleCount?: number;
}

export interface CourseCreateRequest {
  title: string;
  description: string;
  shortDescription?: string;
  difficulty: Difficulty;
  technologyStack: string;
  estimatedHours: number;
  objectives: string[];
  prerequisites: string[];
  tags: string[];
  instructorId: string;
  instructorName: string;
  instructorBio?: string;
}

export interface CourseUpdateRequest {
  title?: string;
  description?: string;
  shortDescription?: string;
  difficulty?: Difficulty;
  technologyStack?: string;
  estimatedHours?: number;
  thumbnailUrl?: string;
  bannerUrl?: string;
  objectives?: string[];
  prerequisites?: string[];
  tags?: string[];
  instructorName?: string;
  instructorBio?: string;
  isPublished?: boolean;
  isFeatured?: boolean;
}

export interface CourseFilters {
  difficulty?: Difficulty;
  technologyStack?: string;
  tags?: string[];
  isPublished?: boolean;
  isFeatured?: boolean;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: 'title' | 'createdAt' | 'enrolledCount' | 'ratingAverage';
  sortOrder?: 'asc' | 'desc';
}

// ==================== MODULE TYPES ====================

export interface Module {
  id: string;
  courseId: string;
  title: string;
  slug: string;
  description?: string;
  orderIndex: number;
  contentType: ContentType;
  contentUrl?: string;
  durationMinutes: number;
  videoDuration?: number;
  textContent?: string;
  externalUrl?: string;
  isPublished: boolean;
  isOptional: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ModuleCreateRequest {
  courseId: string;
  title: string;
  description?: string;
  orderIndex: number;
  contentType: ContentType;
  contentUrl?: string;
  durationMinutes: number;
  videoDuration?: number;
  textContent?: string;
  externalUrl?: string;
  isOptional?: boolean;
}

export interface ModuleUpdateRequest {
  title?: string;
  description?: string;
  orderIndex?: number;
  contentType?: ContentType;
  contentUrl?: string;
  durationMinutes?: number;
  videoDuration?: number;
  textContent?: string;
  externalUrl?: string;
  isPublished?: boolean;
  isOptional?: boolean;
}

// ==================== ENROLLMENT TYPES ====================

export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  status: EnrollmentStatus;
  progressPercent: number;
  modulesCompleted: number;
  totalModules: number;
  currentModuleId?: string;
  timeSpentMinutes: number;
  lastAccessedAt?: Date;
  startedAt: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  course?: Course;
}

export interface EnrollmentCreateRequest {
  userId: string;
  courseId: string;
}

export interface EnrollmentUpdateRequest {
  status?: EnrollmentStatus;
  currentModuleId?: string;
  lastAccessedAt?: Date;
}

// ==================== MODULE PROGRESS TYPES ====================

export interface ModuleProgress {
  id: string;
  enrollmentId: string;
  moduleId: string;
  status: ModuleProgressStatus;
  progressPercent: number;
  timeSpentMinutes: number;
  attemptsCount: number;
  score?: number;
  passed: boolean;
  startedAt?: Date;
  completedAt?: Date;
  lastAccessedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
  module?: Module;
}

export interface ModuleProgressUpdateRequest {
  status?: ModuleProgressStatus;
  progressPercent?: number;
  timeSpentMinutes?: number;
  score?: number;
  passed?: boolean;
  completedAt?: Date;
}

// ==================== COURSE RATING TYPES ====================

export interface CourseRating {
  id: string;
  courseId: string;
  userId: string;
  rating: number;
  review?: string;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CourseRatingCreateRequest {
  courseId: string;
  userId: string;
  rating: number;
  review?: string;
}

export interface CourseRatingUpdateRequest {
  rating?: number;
  review?: string;
}

// ==================== LEARNING PATH TYPES ====================

export interface LearningPath {
  id: string;
  title: string;
  slug: string;
  description: string;
  shortDescription?: string;
  thumbnailUrl?: string;
  difficulty: Difficulty;
  estimatedHours: number;
  technologyStack: string;
  enrolledCount: number;
  completedCount: number;
  isPublished: boolean;
  isFeatured: boolean;
  createdAt: Date;
  updatedAt: Date;
  courses?: LearningPathCourse[];
}

export interface LearningPathCourse {
  id: string;
  learningPathId: string;
  courseId: string;
  orderIndex: number;
  isOptional: boolean;
  createdAt: Date;
  course?: Course;
}

export interface LearningPathCreateRequest {
  title: string;
  description: string;
  shortDescription?: string;
  difficulty: Difficulty;
  estimatedHours: number;
  technologyStack: string;
}

// ==================== CONTENT ASSET TYPES ====================

export interface ContentAsset {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  s3Key: string;
  s3Url: string;
  contentType: string;
  duration?: number;
  dimensions?: string;
  referenceCount: number;
  lastAccessedAt?: Date;
  uploadedAt: Date;
}

export interface ContentAssetUploadRequest {
  file: File | Buffer;
  filename: string;
  mimeType: string;
  contentType: string;
}

export interface PresignedUploadUrl {
  uploadUrl: string;
  assetId: string;
  expiresIn: number;
}

// ==================== RESPONSE TYPES ====================

export interface CourseListResponse {
  courses: CourseListItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface EnrollmentWithProgress {
  enrollment: Enrollment;
  moduleProgress: ModuleProgress[];
  nextModule?: Module;
  recommendedModules?: Module[];
}
