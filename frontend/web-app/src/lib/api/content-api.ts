import { ApiResponse } from '@securecode/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_CONTENT_API_URL || 'http://localhost:4001';

function getAuthHeader(): HeadersInit {
  const token = localStorage.getItem('accessToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...getAuthHeader(),
    ...options.headers,
  };

  const response = await fetch(url, { ...options, headers });
  const data: ApiResponse<T> = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || 'An error occurred');
  }

  return data.data!;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  instructor: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  duration: number;
  rating: number;
  studentsEnrolled: number;
  category: string;
  tags: string[];
  modules: Module[];
  createdAt: string;
  updatedAt: string;
}

export interface Module {
  id: string;
  courseId: string;
  title: string;
  description: string;
  order: number;
  lessons: Lesson[];
  duration: number;
}

export interface Lesson {
  id: string;
  moduleId: string;
  title: string;
  description: string;
  type: 'video' | 'challenge' | 'reading' | 'quiz';
  order: number;
  duration: number;
  videoUrl?: string;
  content?: string;
  resourceId?: string;
  isLocked: boolean;
  completed?: boolean;
}

export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  status: 'active' | 'completed' | 'dropped';
  progress: number;
  lastAccessedAt: string;
  enrolledAt: string;
  completedAt?: string;
}

export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  timeSpent: number;
  lastAccessedAt: string;
}

export interface CourseProgress {
  courseId: string;
  completedLessons: number;
  totalLessons: number;
  progressPercentage: number;
  timeSpent: number;
  currentModuleId?: string;
  currentLessonId?: string;
}

export interface Asset {
  id: string;
  title: string;
  description: string;
  type: 'pdf' | 'video' | 'document' | 'code' | 'other';
  url: string;
  size: number;
}

export const contentApi = {
  /**
   * List all courses
   */
  async listCourses(params?: {
    level?: string;
    category?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }) {
    const query = new URLSearchParams(params as any).toString();
    return request<{ courses: Course[]; total: number }>(
      `/api/v1/courses${query ? `?${query}` : ''}`
    );
  },

  /**
   * Get course by ID
   */
  async getCourse(id: string) {
    return request<Course>(`/api/v1/courses/${id}`);
  },

  /**
   * Get user's enrolled courses
   */
  async getEnrolledCourses() {
    return request<{ enrollments: Enrollment[] }>(`/api/v1/enrollments`);
  },

  /**
   * Enroll in a course
   */
  async enrollCourse(courseId: string) {
    return request<Enrollment>(`/api/v1/enrollments`, {
      method: 'POST',
      body: JSON.stringify({ courseId }),
    });
  },

  /**
   * Get enrollment details
   */
  async getEnrollment(enrollmentId: string) {
    return request<Enrollment>(`/api/v1/enrollments/${enrollmentId}`);
  },

  /**
   * Update enrollment progress
   */
  async updateProgress(enrollmentId: string, lessonId: string, timeSpent: number) {
    return request<{ progress: LessonProgress }>(
      `/api/v1/enrollments/${enrollmentId}/progress`,
      {
        method: 'POST',
        body: JSON.stringify({ lessonId, timeSpent }),
      }
    );
  },

  /**
   * Mark lesson as complete
   */
  async completeLesson(enrollmentId: string, lessonId: string) {
    return request<{ lesson: LessonProgress }>(
      `/api/v1/enrollments/${enrollmentId}/lessons/${lessonId}/complete`,
      {
        method: 'POST',
      }
    );
  },

  /**
   * Get course progress
   */
  async getCourseProgress(courseId: string) {
    return request<CourseProgress>(`/api/v1/progress/course/${courseId}`);
  },

  /**
   * Get module details
   */
  async getModule(moduleId: string) {
    return request<Module>(`/api/v1/modules/${moduleId}`);
  },

  /**
   * Get lesson details
   */
  async getLesson(lessonId: string) {
    return request<Lesson>(`/api/v1/lessons/${lessonId}`);
  },

  /**
   * Get lesson assets
   */
  async getLessonAssets(lessonId: string) {
    return request<{ assets: Asset[] }>(`/api/v1/lessons/${lessonId}/assets`);
  },

  /**
   * Download asset
   */
  async downloadAsset(assetId: string) {
    const token = localStorage.getItem('accessToken');
    const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};

    const response = await fetch(`${API_BASE_URL}/api/v1/assets/${assetId}/download`, {
      headers,
    });

    if (!response.ok) {
      throw new Error('Failed to download asset');
    }

    return response.blob();
  },

  /**
   * Drop enrollment
   */
  async dropEnrollment(enrollmentId: string) {
    return request<{ message: string }>(`/api/v1/enrollments/${enrollmentId}`, {
      method: 'DELETE',
    });
  },
};
