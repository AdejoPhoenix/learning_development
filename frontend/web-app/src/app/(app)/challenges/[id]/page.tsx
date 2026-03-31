'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import {
  Trophy, Clock, Users, Target, Lightbulb, CheckCircle2,
  XCircle, Play, RotateCcw, ChevronDown, ChevronUp, Loader2
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { getDifficultyColor } from '@/lib/utils';
import { CodeEditor } from '@/components/code-editor';
import { useChallenge, useSubmitSolution, useUnlockHint } from '@/lib/hooks/use-challenges';
import { useToast } from '@/hooks/use-toast';

/**
 * Challenge Detail Page
 */
export default function ChallengeDetailPage() {
  const params = useParams();
  const challengeId = params.id as string;
  const { toast } = useToast();

  // Fetch challenge data
  const { data: challenge, isLoading, error } = useChallenge(challengeId);

  // Mutations
  const submitSolutionMutation = useSubmitSolution();
  const unlockHintMutation = useUnlockHint();

  const [code, setCode] = useState('');
  const [unlockedHints, setUnlockedHints] = useState<Set<string>>(new Set());
  const [showHints, setShowHints] = useState(false);

  // Update code when challenge loads
  useEffect(() => {
    if (challenge?.starterCode) {
      setCode(challenge.starterCode);
    }
  }, [challenge]);

  // Update unlocked hints from challenge data
  useEffect(() => {
    if (challenge?.hints) {
      const unlocked = challenge.hints
        .filter(h => h.unlocked)
        .map(h => h.id);
      setUnlockedHints(new Set(unlocked));
    }
  }, [challenge]);

  const handleUnlockHint = async (hintId: string, cost: number) => {
    try {
      await unlockHintMutation.mutateAsync(hintId);
      setUnlockedHints(new Set(unlockedHints).add(hintId));
      toast({
        title: 'Hint Unlocked',
        description: `Hint unlocked for ${cost} XP`,
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to unlock hint',
        variant: 'destructive',
      });
    }
  };

  const handleSubmit = async () => {
    try {
      const result = await submitSolutionMutation.mutateAsync({
        challengeId,
        code,
      });

      const allPassed = result.testResults.every(t => t.passed);

      toast({
        title: allPassed ? 'Success!' : 'Some tests failed',
        description: allPassed
          ? '🎉 Congratulations! You successfully solved the challenge!'
          : 'Keep trying! Check the test results below.',
        variant: allPassed ? 'default' : 'destructive',
      });
    } catch (error: any) {
      toast({
        title: 'Submission Error',
        description: error.message || 'Failed to submit solution',
        variant: 'destructive',
      });
    }
  };

  const handleReset = () => {
    if (challenge?.starterCode) {
      setCode(challenge.starterCode);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !challenge) {
    return (
      <div className="container py-8">
        <Card>
          <CardContent className="pt-6">
            <p className="text-destructive">Failed to load challenge. Please try again later.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const submission = submitSolutionMutation.data;

  return (
    <div className="container py-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Badge className={getDifficultyColor(challenge.difficulty)}>
              {challenge.difficulty}
            </Badge>
            <Badge variant="outline">{challenge.category}</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            <span className="font-semibold text-lg">{challenge.points} XP</span>
          </div>
        </div>

        <h1 className="text-3xl font-bold mb-3">{challenge.title}</h1>

        {/* Meta Info */}
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          <div className="flex items-center">
            <Clock className="h-4 w-4 mr-1" />
            <span>{challenge.estimatedTime} min</span>
          </div>
          <div className="flex items-center">
            <Users className="h-4 w-4 mr-1" />
            <span>{challenge.completionRate}% success rate</span>
          </div>
          <div className="flex items-center">
            <Target className="h-4 w-4 mr-1" />
            <span>{challenge.successfulSolves.toLocaleString()} solved</span>
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mt-3">
          {challenge.tags.map((tag) => (
            <Badge key={tag} variant="secondary">
              {tag}
            </Badge>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Editor */}
        <div className="lg:col-span-2 space-y-6">
          {/* Code Editor */}
          <Card>
            <CardHeader>
              <CardTitle>Code Editor</CardTitle>
              <CardDescription>
                Write your exploit code below and submit when ready
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CodeEditor
                value={code}
                onChange={(value) => setCode(value || '')}
                language="javascript"
                height="500px"
              />

              <div className="flex gap-3 mt-4">
                <Button
                  onClick={handleSubmit}
                  disabled={submitSolutionMutation.isPending}
                  className="flex-1"
                >
                  {submitSolutionMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 mr-2" />
                      Submit Solution
                    </>
                  )}
                </Button>
                <Button
                  onClick={handleReset}
                  variant="outline"
                  disabled={submitSolutionMutation.isPending}
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Reset
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Submission Results */}
          {submission && (
            <Card className={submission.status === 'passed' ? 'border-green-500' : 'border-red-500'}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {submission.status === 'passed' ? (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                      Success!
                    </>
                  ) : (
                    <>
                      <XCircle className="h-5 w-5 text-red-500" />
                      Failed
                    </>
                  )}
                </CardTitle>
                <CardDescription>
                  Score: {submission.score} points | Execution time: {submission.executionTime}ms
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <h4 className="font-semibold">Test Results:</h4>
                  {submission.testResults.map((test, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-muted">
                      {test.passed ? (
                        <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-500 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <p className="font-medium">{test.name}</p>
                        <p className="text-sm text-muted-foreground">{test.message}</p>
                        {test.output && (
                          <pre className="mt-2 p-2 bg-background rounded text-xs overflow-x-auto">
                            {test.output}
                          </pre>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column - Info */}
        <div className="space-y-6">
          {/* Challenge Info Tabs */}
          <Tabs defaultValue="description">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="description">Description</TabsTrigger>
              <TabsTrigger value="tests">Tests</TabsTrigger>
              <TabsTrigger value="hints">Hints</TabsTrigger>
            </TabsList>

            <TabsContent value="description" className="mt-4">
              <Card>
                <CardContent className="pt-6 prose prose-sm dark:prose-invert max-w-none">
                  <div dangerouslySetInnerHTML={{ __html: challenge.description.replace(/\n/g, '<br>') }} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="tests" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Test Cases</CardTitle>
                  <CardDescription>
                    Your solution must pass all test cases
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {challenge.testCases.map((test, index) => (
                      <div key={test.id} className="p-3 rounded-lg border">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-sm">{test.name}</span>
                          {test.isHidden && (
                            <Badge variant="secondary" className="text-xs">Hidden</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{test.description}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="hints" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Hints</CardTitle>
                  <CardDescription>
                    Unlock hints to help solve the challenge (costs XP)
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {challenge.hints.map((hint, index) => (
                      <div key={hint.id} className="p-4 rounded-lg border">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-sm">Hint {index + 1}</span>
                          {!unlockedHints.has(hint.id) ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleUnlockHint(hint.id, hint.cost)}
                            >
                              <Lightbulb className="h-3 w-3 mr-1" />
                              Unlock ({hint.cost} XP)
                            </Button>
                          ) : (
                            <Badge variant="secondary">Unlocked</Badge>
                          )}
                        </div>
                        {unlockedHints.has(hint.id) ? (
                          <p className="text-sm text-muted-foreground">{hint.content}</p>
                        ) : (
                          <p className="text-sm text-muted-foreground italic">
                            Unlock this hint to reveal helpful information
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Challenge Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Challenge Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Success Rate</span>
                  <span className="font-medium">{challenge.completionRate}%</span>
                </div>
                <Progress value={challenge.completionRate} />
              </div>

              <Separator />

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Technology</span>
                  <span className="font-medium">{challenge.technology}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Environment</span>
                  <span className="font-medium">{challenge.environment}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Attempts</span>
                  <span className="font-medium">{challenge.totalAttempts.toLocaleString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
