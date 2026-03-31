'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import {
  PlayCircle, CheckCircle2, Clock, FileText, Download,
  ChevronRight, ChevronDown, Lock, BookOpen, Trophy, Loader2
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { VideoPlayer } from '@/components/video-player';
import { getDifficultyColor } from '@/lib/utils';
import {
  useCourse,
  useEnrollment,
  useEnrollCourse,
  useCompleteLesson,
  useUpdateProgress,
  useCourseProgress,
} from '@/lib/hooks/use-courses';
import { useToast } from '@/hooks/use-toast';

export default function CoursePlayerPage() {
  const params = useParams();
  const courseId = params.id as string;
  const { toast } = useToast();

  // State
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [watchTime, setWatchTime] = useState(0);

  // Fetch course data
  const { data: course, isLoading, error } = useCourse(courseId);
  const { data: courseProgress } = useCourseProgress(courseId);

  // Mutations
  const enrollMutation = useEnrollCourse();
  const completeLessonMutation = useCompleteLesson();
  const updateProgressMutation = useUpdateProgress();

  // Initialize first lesson
  useEffect(() => {
    if (course && course.modules.length > 0 && !selectedLessonId) {
      const firstModule = course.modules[0];
      if (firstModule.lessons.length > 0) {
        setSelectedLessonId(firstModule.lessons[0].id);
        setExpandedModules(new Set([firstModule.id]));
      }
    }
  }, [course, selectedLessonId]);

  const toggleModule = (moduleId: string) => {
    const newExpanded = new Set(expandedModules);
    if (newExpanded.has(moduleId)) {
      newExpanded.delete(moduleId);
    } else {
      newExpanded.add(moduleId);
    }
    setExpandedModules(newExpanded);
  };

  const handleLessonClick = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setWatchTime(0);
  };

  const handleMarkComplete = async () => {
    if (!selectedLessonId || !courseProgress) return;

    try {
      // Find enrollment ID (would need to be tracked)
      const enrollmentId = 'enrollment-id'; // This should come from enrollment data

      await completeLessonMutation.mutateAsync({
        enrollmentId,
        lessonId: selectedLessonId,
      });

      toast({
        title: 'Lesson Completed!',
        description: 'Great job! Moving to the next lesson.',
      });

      // Auto-advance to next lesson
      const currentLesson = getCurrentLesson();
      const nextLesson = getNextLesson(currentLesson);
      if (nextLesson) {
        setSelectedLessonId(nextLesson.id);
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to mark lesson as complete',
        variant: 'destructive',
      });
    }
  };

  const getCurrentLesson = () => {
    if (!course || !selectedLessonId) return null;

    for (const module of course.modules) {
      const lesson = module.lessons.find((l) => l.id === selectedLessonId);
      if (lesson) return lesson;
    }
    return null;
  };

  const getNextLesson = (currentLesson: any) => {
    if (!course || !currentLesson) return null;

    let foundCurrent = false;
    for (const module of course.modules) {
      for (const lesson of module.lessons) {
        if (foundCurrent && !lesson.isLocked) {
          return lesson;
        }
        if (lesson.id === currentLesson.id) {
          foundCurrent = true;
        }
      }
    }
    return null;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="container py-8">
        <Card>
          <CardContent className="pt-6">
            <p className="text-destructive">Failed to load course. Please try again later.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentLesson = getCurrentLesson();
  const progressPercentage = courseProgress?.progressPercentage || 0;

  return (
    <div className="h-screen flex flex-col">
      {/* Top Bar */}
      <div className="border-b bg-background px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <a href="/courses">← Back to Courses</a>
            </Button>
            <Separator orientation="vertical" className="h-6" />
            <div>
              <h1 className="font-semibold text-lg">{course.title}</h1>
              <p className="text-sm text-muted-foreground">
                {course.completedModules} of {course.totalModules} modules completed
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Progress value={progressPercentage} className="w-32" />
            <span className="text-sm font-medium">{Math.round(progressPercentage)}%</span>
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Video Player */}
          <div className="bg-black">
            <VideoPlayer
              url={currentLesson.videoUrl}
              onProgress={(progress) => console.log('Progress:', progress)}
              onComplete={handleMarkComplete}
            />
          </div>

          {/* Lesson Info Tabs */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-4xl mx-auto">
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-2xl font-bold">{currentLesson.title}</h2>
                  <Button onClick={handleMarkComplete}>
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Mark as Complete
                  </Button>
                </div>
                <p className="text-muted-foreground">{currentLesson.description}</p>
              </div>

              <Tabs defaultValue="overview" className="w-full">
                <TabsList>
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="transcript">Transcript</TabsTrigger>
                  <TabsTrigger value="notes">Notes</TabsTrigger>
                  <TabsTrigger value="resources">Resources</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>About this Lesson</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <h4 className="font-semibold mb-2">What you'll learn</h4>
                        <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                          <li>Understanding Reflected XSS attacks</li>
                          <li>Identifying Stored XSS vulnerabilities</li>
                          <li>Recognizing DOM-based XSS</li>
                          <li>Best practices for prevention</li>
                        </ul>
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          <span>{currentLesson.duration} minutes</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Trophy className="h-4 w-4 text-yellow-500" />
                          <span>50 XP</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="transcript" className="mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Video Transcript</CardTitle>
                      <CardDescription>Full transcript of this lesson</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="prose prose-sm dark:prose-invert max-w-none">
                        <p className="whitespace-pre-line">{currentLesson.transcript}</p>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="notes" className="mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Lesson Notes</CardTitle>
                      <CardDescription>Key takeaways and important points</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="prose prose-sm dark:prose-invert max-w-none">
                        <pre className="whitespace-pre-line font-sans">{currentLesson.notes}</pre>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="resources" className="mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Course Resources</CardTitle>
                      <CardDescription>Download additional materials</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {course.resources.map((resource) => (
                          <div
                            key={resource.id}
                            className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <FileText className="h-5 w-5 text-muted-foreground" />
                              <div>
                                <p className="font-medium text-sm">{resource.name}</p>
                                <p className="text-xs text-muted-foreground">{resource.size}</p>
                              </div>
                            </div>
                            <Button size="sm" variant="outline">
                              <Download className="h-4 w-4 mr-2" />
                              Download
                            </Button>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>

        {/* Sidebar - Course Curriculum */}
        <div className="w-96 border-l bg-muted/30 flex flex-col overflow-hidden">
          <div className="p-4 border-b">
            <h3 className="font-semibold">Course Content</h3>
            <p className="text-sm text-muted-foreground mt-1">
              {course.totalModules} modules • {course.duration} min
            </p>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {course.modules.map((module) => (
              <div key={module.id} className="rounded-lg border bg-background">
                <button
                  onClick={() => toggleModule(module.id)}
                  className="w-full p-4 flex items-center justify-between text-left hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3 flex-1">
                    {module.isLocked ? (
                      <Lock className="h-5 w-5 text-muted-foreground" />
                    ) : module.isCompleted ? (
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                    ) : (
                      <BookOpen className="h-5 w-5 text-primary" />
                    )}
                    <div className="flex-1">
                      <p className="font-medium text-sm">{module.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {module.lessons.length} lessons • {module.duration} min
                      </p>
                    </div>
                  </div>
                  {expandedModules.has(module.id) ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                </button>

                {expandedModules.has(module.id) && !module.isLocked && (
                  <div className="px-4 pb-4 space-y-1">
                    {module.lessons.map((lesson) => (
                      <button
                        key={lesson.id}
                        onClick={() => handleLessonClick(lesson.id)}
                        className={`w-full p-3 rounded-md flex items-center justify-between text-left transition-colors ${
                          lesson.id === currentLesson.id
                            ? 'bg-primary text-primary-foreground'
                            : 'hover:bg-muted'
                        }`}
                      >
                        <div className="flex items-center gap-3 flex-1">
                          {lesson.isCompleted ? (
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                          ) : lesson.type === 'video' ? (
                            <PlayCircle className="h-4 w-4" />
                          ) : (
                            <Target className="h-4 w-4" />
                          )}
                          <span className="text-sm">{lesson.title}</span>
                        </div>
                        <span className="text-xs opacity-70">{lesson.duration} min</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
