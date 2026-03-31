'use client';

import { useState } from 'react';
import { BookOpen, Clock, Users, Star, Loader2, Search, TrendingUp } from 'lucide-react';
import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { useCourses, useEnrolledCourses } from '@/lib/hooks/use-courses';

/**
 * Courses Page
 */
export default function CoursesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');

  // Fetch courses with filters
  const { data: coursesData, isLoading } = useCourses({
    search: searchQuery || undefined,
    level: levelFilter || undefined,
    category: categoryFilter || undefined,
    limit: 100,
  });

  // Fetch enrolled courses
  const { data: enrolledData } = useEnrolledCourses();

  const courses = coursesData?.courses || [];
  const enrollments = enrolledData?.enrollments || [];

  // Check if user is enrolled in a course
  const isEnrolled = (courseId: string) => {
    return enrollments.some((e) => e.courseId === courseId);
  };

  // Get enrollment for a course
  const getEnrollment = (courseId: string) => {
    return enrollments.find((e) => e.courseId === courseId);
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'beginner':
        return 'bg-green-500 hover:bg-green-600';
      case 'intermediate':
        return 'bg-yellow-500 hover:bg-yellow-600';
      case 'advanced':
        return 'bg-red-500 hover:bg-red-600';
      default:
        return 'bg-gray-500 hover:bg-gray-600';
    }
  };

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Security Courses</h1>
        <p className="text-xl text-muted-foreground">
          Learn secure coding practices through comprehensive video courses
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Courses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{coursesData?.total || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Enrolled
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{enrollments.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              In Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {enrollments.filter((e) => e.status === 'active' && e.progress < 100).length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Completed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {enrollments.filter((e) => e.status === 'completed').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search courses..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <select
                className="px-4 py-2 border rounded-md bg-background"
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
              >
                <option value="">All Levels</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
              <select
                className="px-4 py-2 border rounded-md bg-background"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="">All Categories</option>
                <option value="web-security">Web Security</option>
                <option value="api-security">API Security</option>
                <option value="cryptography">Cryptography</option>
                <option value="secure-coding">Secure Coding</option>
                <option value="devsecops">DevSecOps</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      )}

      {/* Courses Grid */}
      {!isLoading && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => {
            const enrolled = isEnrolled(course.id);
            const enrollment = getEnrollment(course.id);

            return (
              <Card key={course.id} className="flex flex-col hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="aspect-video relative mb-4 rounded-md overflow-hidden bg-muted">
                    <img
                      src={course.thumbnail || '/placeholder-course.jpg'}
                      alt={course.title}
                      className="object-cover w-full h-full"
                    />
                    {enrolled && enrollment && enrollment.progress > 0 && (
                      <div className="absolute top-2 right-2">
                        <Badge className="bg-primary">
                          {Math.round(enrollment.progress)}% Complete
                        </Badge>
                      </div>
                    )}
                  </div>
                  <div className="flex items-start justify-between mb-2">
                    <Badge className={getLevelColor(course.level)}>
                      {course.level}
                    </Badge>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Star className="h-4 w-4 mr-1 text-yellow-500 fill-yellow-500" />
                      <span className="font-semibold">{course.rating.toFixed(1)}</span>
                    </div>
                  </div>
                  <CardTitle className="text-xl line-clamp-2">{course.title}</CardTitle>
                  <CardDescription className="line-clamp-2">{course.description}</CardDescription>
                </CardHeader>

                <CardContent className="flex-1">
                  <div className="space-y-3">
                    <div className="flex items-center text-sm text-muted-foreground">
                      <BookOpen className="h-4 w-4 mr-2" />
                      <span>{course.instructor}</span>
                    </div>

                    <div className="flex items-center text-sm text-muted-foreground">
                      <Clock className="h-4 w-4 mr-2" />
                      <span>{Math.floor(course.duration / 60)}h {course.duration % 60}m</span>
                    </div>

                    <div className="flex items-center text-sm text-muted-foreground">
                      <Users className="h-4 w-4 mr-2" />
                      <span>{course.studentsEnrolled.toLocaleString()} students</span>
                    </div>

                    {enrolled && enrollment && enrollment.progress > 0 && (
                      <div>
                        <Progress value={enrollment.progress} className="h-2" />
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      {course.tags.slice(0, 2).map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      {course.tags.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{course.tags.length - 2}
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>

                <CardFooter>
                  <Button className="w-full" asChild variant={enrolled ? 'default' : 'outline'}>
                    <Link href={`/courses/${course.id}`}>
                      {enrolled ? 'Continue Learning' : 'View Course'}
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && courses.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            No courses found. Try adjusting your filters.
          </p>
        </div>
      )}

      {/* Coming Soon */}
      {!isLoading && courses.length > 0 && (
        <div className="mt-12 text-center">
          <p className="text-muted-foreground">
            More courses coming soon! We're building comprehensive security training content.
          </p>
        </div>
      )}
    </div>
  );
}
