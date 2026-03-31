import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { contentApi, type Course, type Enrollment, type Module, type Lesson } from '../api/content-api';

// Query keys
export const courseKeys = {
  all: ['courses'] as const,
  lists: () => [...courseKeys.all, 'list'] as const,
  list: (filters?: any) => [...courseKeys.lists(), filters] as const,
  details: () => [...courseKeys.all, 'detail'] as const,
  detail: (id: string) => [...courseKeys.details(), id] as const,
  enrollments: () => [...courseKeys.all, 'enrollments'] as const,
  enrollment: (id: string) => [...courseKeys.enrollments(), id] as const,
  progress: () => [...courseKeys.all, 'progress'] as const,
  courseProgress: (courseId: string) => [...courseKeys.progress(), courseId] as const,
  modules: () => [...courseKeys.all, 'modules'] as const,
  module: (id: string) => [...courseKeys.modules(), id] as const,
  lessons: () => [...courseKeys.all, 'lessons'] as const,
  lesson: (id: string) => [...courseKeys.lessons(), id] as const,
  lessonAssets: (lessonId: string) => [...courseKeys.lessons(), lessonId, 'assets'] as const,
};

/**
 * Fetch all courses
 */
export function useCourses(params?: {
  level?: string;
  category?: string;
  search?: string;
  limit?: number;
  offset?: number;
}) {
  return useQuery({
    queryKey: courseKeys.list(params),
    queryFn: () => contentApi.listCourses(params),
  });
}

/**
 * Fetch single course
 */
export function useCourse(id: string) {
  return useQuery({
    queryKey: courseKeys.detail(id),
    queryFn: () => contentApi.getCourse(id),
    enabled: !!id,
  });
}

/**
 * Fetch enrolled courses
 */
export function useEnrolledCourses() {
  return useQuery({
    queryKey: courseKeys.enrollments(),
    queryFn: () => contentApi.getEnrolledCourses(),
  });
}

/**
 * Enroll in course
 */
export function useEnrollCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (courseId: string) => contentApi.enrollCourse(courseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: courseKeys.enrollments() });
    },
  });
}

/**
 * Fetch enrollment
 */
export function useEnrollment(enrollmentId: string) {
  return useQuery({
    queryKey: courseKeys.enrollment(enrollmentId),
    queryFn: () => contentApi.getEnrollment(enrollmentId),
    enabled: !!enrollmentId,
  });
}

/**
 * Update progress
 */
export function useUpdateProgress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      enrollmentId,
      lessonId,
      timeSpent,
    }: {
      enrollmentId: string;
      lessonId: string;
      timeSpent: number;
    }) => contentApi.updateProgress(enrollmentId, lessonId, timeSpent),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: courseKeys.enrollment(variables.enrollmentId) });
      queryClient.invalidateQueries({ queryKey: courseKeys.progress() });
    },
  });
}

/**
 * Complete lesson
 */
export function useCompleteLesson() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ enrollmentId, lessonId }: { enrollmentId: string; lessonId: string }) =>
      contentApi.completeLesson(enrollmentId, lessonId),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: courseKeys.enrollment(variables.enrollmentId) });
      queryClient.invalidateQueries({ queryKey: courseKeys.progress() });
      queryClient.invalidateQueries({ queryKey: courseKeys.lesson(variables.lessonId) });
    },
  });
}

/**
 * Fetch course progress
 */
export function useCourseProgress(courseId: string) {
  return useQuery({
    queryKey: courseKeys.courseProgress(courseId),
    queryFn: () => contentApi.getCourseProgress(courseId),
    enabled: !!courseId,
  });
}

/**
 * Fetch module
 */
export function useModule(moduleId: string) {
  return useQuery({
    queryKey: courseKeys.module(moduleId),
    queryFn: () => contentApi.getModule(moduleId),
    enabled: !!moduleId,
  });
}

/**
 * Fetch lesson
 */
export function useLesson(lessonId: string) {
  return useQuery({
    queryKey: courseKeys.lesson(lessonId),
    queryFn: () => contentApi.getLesson(lessonId),
    enabled: !!lessonId,
  });
}

/**
 * Fetch lesson assets
 */
export function useLessonAssets(lessonId: string) {
  return useQuery({
    queryKey: courseKeys.lessonAssets(lessonId),
    queryFn: () => contentApi.getLessonAssets(lessonId),
    enabled: !!lessonId,
  });
}

/**
 * Drop enrollment
 */
export function useDropEnrollment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (enrollmentId: string) => contentApi.dropEnrollment(enrollmentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: courseKeys.enrollments() });
    },
  });
}
