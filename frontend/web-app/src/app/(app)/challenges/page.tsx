'use client';

import { useState } from 'react';
import { Target, Clock, Trophy, Users, Loader2, Search, Filter } from 'lucide-react';
import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { getDifficultyColor } from '@/lib/utils';
import { useChallenges } from '@/lib/hooks/use-challenges';
import { useUserProgress } from '@/lib/hooks/use-gamification';
import { useUserRank } from '@/lib/hooks/use-gamification';

/**
 * Challenges Page
 */
export default function ChallengesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');

  // Fetch challenges with filters
  const { data: challengesData, isLoading } = useChallenges({
    search: searchQuery || undefined,
    difficulty: difficultyFilter || undefined,
    category: categoryFilter || undefined,
    limit: 100,
  });

  // Fetch user progress for stats
  const { data: userProgress } = useUserProgress();
  const { data: userRank } = useUserRank('all_time');

  const challenges = challengesData?.challenges || [];
  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Security Challenges</h1>
        <p className="text-xl text-muted-foreground">
          Master secure coding by exploiting and fixing real vulnerabilities
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Challenges
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{challengesData?.total || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Completed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userProgress?.challengesCompleted || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Your XP</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userProgress?.totalXp?.toLocaleString() || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Global Rank
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {userRank ? `#${userRank.rank}` : '-'}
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
                  placeholder="Search challenges..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <select
                className="px-4 py-2 border rounded-md bg-background"
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
              >
                <option value="">All Difficulties</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
                <option value="expert">Expert</option>
              </select>
              <select
                className="px-4 py-2 border rounded-md bg-background"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="">All Categories</option>
                <option value="injection">SQL Injection</option>
                <option value="xss">Cross-Site Scripting</option>
                <option value="broken-auth">Broken Authentication</option>
                <option value="sensitive-data">Sensitive Data Exposure</option>
                <option value="xxe">XML External Entities</option>
                <option value="access-control">Broken Access Control</option>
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

      {/* Challenges Grid */}
      {!isLoading && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {challenges.map((challenge) => (
            <Card key={challenge.id} className="flex flex-col hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between mb-2">
                  <Badge className={getDifficultyColor(challenge.difficulty)}>
                    {challenge.difficulty}
                  </Badge>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Trophy className="h-4 w-4 mr-1 text-yellow-500" />
                    <span className="font-semibold">{challenge.points} XP</span>
                  </div>
                </div>
                <CardTitle className="text-xl">{challenge.title}</CardTitle>
                <CardDescription className="line-clamp-2">{challenge.description}</CardDescription>
              </CardHeader>

              <CardContent className="flex-1">
                <div className="space-y-3">
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Clock className="h-4 w-4 mr-2" />
                    <span>{challenge.estimatedTime} min</span>
                  </div>

                  {challenge.stats && (
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Users className="h-4 w-4 mr-2" />
                      <span>{Math.round(challenge.stats.completionRate * 100)}% success rate</span>
                    </div>
                  )}

                  <div className="flex items-center text-sm text-muted-foreground">
                    <Target className="h-4 w-4 mr-2" />
                    <span className="capitalize">{challenge.technology}</span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {challenge.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {challenge.tags.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{challenge.tags.length - 3}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>

              <CardFooter>
                <Button className="w-full" asChild>
                  <Link href={`/challenges/${challenge.id}`}>Start Challenge</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && challenges.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            No challenges found. Try adjusting your filters.
          </p>
        </div>
      )}

      {/* Coming Soon */}
      {!isLoading && challenges.length > 0 && (
        <div className="mt-12 text-center">
          <p className="text-muted-foreground">
            More challenges coming soon! We're building 150+ challenges covering OWASP Top 10 and SANS
            Top 25.
          </p>
        </div>
      )}
    </div>
  );
}
