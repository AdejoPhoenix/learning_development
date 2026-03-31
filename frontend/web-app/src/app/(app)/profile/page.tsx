'use client';

import { useState } from 'react';
import {
  Trophy, Target, Flame, Calendar, TrendingUp, Award,
  CheckCircle2, Clock, Star, Zap, BookOpen, Code, Loader2
} from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  useUserProgress,
  useUserBadges,
  useUserAchievements,
  useStreakInfo,
  useUserRank,
} from '@/lib/hooks/use-gamification';
import { useUserMetrics, useUserActivities } from '@/lib/hooks/use-analytics';

const rarityColors: Record<string, string> = {
  common: 'bg-gray-500',
  uncommon: 'bg-green-500',
  rare: 'bg-blue-500',
  epic: 'bg-purple-500',
  legendary: 'bg-orange-500',
};

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState('overview');

  // Fetch user data from APIs
  const { data: userProgress, isLoading: progressLoading } = useUserProgress();
  const { data: badgesData, isLoading: badgesLoading } = useUserBadges();
  const { data: achievementsData, isLoading: achievementsLoading } = useUserAchievements();
  const { data: streakInfo, isLoading: streakLoading } = useStreakInfo();
  const { data: userRank } = useUserRank('all_time');
  const { data: userMetrics } = useUserMetrics();
  const { data: activitiesData } = useUserActivities({ limit: 10 });

  const isLoading = progressLoading || badgesLoading || achievementsLoading || streakLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const badges = badgesData?.badges || [];
  const achievements = achievementsData?.achievements || [];
  const activities = activitiesData?.activities || [];

  // Mock user data (would come from auth context in production)
  const mockUser = {
    id: '1',
    username: 'securitypro',
    email: 'user@example.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=securitypro',
    joinedDate: '2024-01-15',
    bio: 'Passionate about web security and ethical hacking. Always learning!',
  };

  const progressToNextLevel = userProgress
    ? ((userProgress.totalXp % userProgress.xpToNextLevel) / userProgress.xpToNextLevel) * 100
    : 0;

  return (
    <div className="container py-8">
      {/* Profile Header */}
      <Card className="mb-8">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Avatar & Basic Info */}
            <div className="flex flex-col items-center md:items-start gap-4">
              <Avatar className="h-32 w-32">
                <AvatarImage src={mockUser.avatar} alt={mockUser.username} />
                <AvatarFallback>{mockUser.username.substring(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="text-center md:text-left">
                <h1 className="text-3xl font-bold mb-1">{mockUser.username}</h1>
                <p className="text-muted-foreground">{mockUser.email}</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Joined {new Date(mockUser.joinedDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </p>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="flex items-center justify-center h-12 w-12 rounded-full bg-primary/10 mx-auto mb-2">
                  <Trophy className="h-6 w-6 text-primary" />
                </div>
                <p className="text-2xl font-bold">{userProgress?.currentLevel || 1}</p>
                <p className="text-sm text-muted-foreground">{userProgress?.levelTitle || 'Beginner'}</p>
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center h-12 w-12 rounded-full bg-yellow-500/10 mx-auto mb-2">
                  <Zap className="h-6 w-6 text-yellow-500" />
                </div>
                <p className="text-2xl font-bold">{userProgress?.totalXp?.toLocaleString() || 0}</p>
                <p className="text-sm text-muted-foreground">Total XP</p>
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center h-12 w-12 rounded-full bg-orange-500/10 mx-auto mb-2">
                  <Flame className="h-6 w-6 text-orange-500" />
                </div>
                <p className="text-2xl font-bold">{userProgress?.currentStreakDays || 0}</p>
                <p className="text-sm text-muted-foreground">Day Streak</p>
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center h-12 w-12 rounded-full bg-purple-500/10 mx-auto mb-2">
                  <TrendingUp className="h-6 w-6 text-purple-500" />
                </div>
                <p className="text-2xl font-bold">#{userRank?.rank || '-'}</p>
                <p className="text-sm text-muted-foreground">Global Rank</p>
              </div>
            </div>
          </div>

          {/* Level Progress */}
          {userProgress && (
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">
                  Level {userProgress.currentLevel} → Level {userProgress.currentLevel + 1}
                </span>
                <span className="text-sm text-muted-foreground">
                  {(userProgress.totalXp % userProgress.xpToNextLevel).toLocaleString()} /{' '}
                  {userProgress.xpToNextLevel.toLocaleString()} XP
                </span>
              </div>
              <Progress value={progressToNextLevel} className="h-3" />
            </div>
          )}

          {/* Bio */}
          {mockUser.bio && (
            <p className="mt-4 text-sm text-muted-foreground">{mockUser.bio}</p>
          )}
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="badges">Badges</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="mt-6 space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Stats Card */}
            <Card>
              <CardHeader>
                <CardTitle>Performance Stats</CardTitle>
                <CardDescription>Your learning progress overview</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Challenges Completed</span>
                  </div>
                  <span className="font-semibold">{userProgress?.challengesCompleted || 0}</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Success Rate</span>
                  </div>
                  <span className="font-semibold">
                    {userMetrics
                      ? ((userMetrics.totalChallengesCompleted / userMetrics.totalChallengesAttempted) * 100).toFixed(1)
                      : 0}%
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Courses Completed</span>
                  </div>
                  <span className="font-semibold">
                    {userMetrics?.totalCoursesCompleted || 0} / {userMetrics?.totalCoursesEnrolled || 0}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Total Study Time</span>
                  </div>
                  <span className="font-semibold">
                    {userMetrics
                      ? `${Math.floor(userMetrics.totalTimeSpent / 60)}h ${userMetrics.totalTimeSpent % 60}m`
                      : '0h 0m'}
                  </span>
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Badges Earned</span>
                  </div>
                  <span className="font-semibold">{badges.length}</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Achievements Unlocked</span>
                  </div>
                  <span className="font-semibold">{achievements.filter(a => a.completed).length}</span>
                </div>
              </CardContent>
            </Card>

            {/* Streak Card */}
            <Card>
              <CardHeader>
                <CardTitle>Streak Stats</CardTitle>
                <CardDescription>Keep learning every day!</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center h-24 w-24 rounded-full bg-orange-500/10 mb-3">
                    <Flame className="h-12 w-12 text-orange-500" />
                  </div>
                  <p className="text-4xl font-bold mb-1">{streakInfo?.currentStreak || 0}</p>
                  <p className="text-sm text-muted-foreground">Current Streak</p>
                </div>

                <Separator />

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Longest Streak</span>
                    <span className="font-semibold">{streakInfo?.longestStreak || 0} days</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Streak Bonus</span>
                    <span className="font-semibold text-green-500">
                      +{streakInfo?.streakBonus || 0} XP/day
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-muted">
                  <p className="text-sm text-muted-foreground">
                    <strong>Keep it up!</strong> Come back tomorrow to continue your streak and earn bonus XP.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Skill Progress - Mock data (skills API not implemented yet) */}
          <Card>
            <CardHeader>
              <CardTitle>Skill Progress</CardTitle>
              <CardDescription>Your expertise in different security areas</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { name: 'SQL Injection', level: Math.min(userProgress?.challengesCompleted || 0, 10), maxLevel: 10, color: 'bg-blue-500' },
                { name: 'XSS', level: Math.min((userProgress?.challengesCompleted || 0) * 0.7, 10), maxLevel: 10, color: 'bg-green-500' },
                { name: 'Authentication', level: Math.min((userProgress?.challengesCompleted || 0) * 0.6, 10), maxLevel: 10, color: 'bg-purple-500' },
                { name: 'Cryptography', level: Math.min((userProgress?.challengesCompleted || 0) * 0.4, 10), maxLevel: 10, color: 'bg-yellow-500' },
                { name: 'API Security', level: Math.min((userProgress?.challengesCompleted || 0) * 0.5, 10), maxLevel: 10, color: 'bg-red-500' },
              ].map((skill) => (
                <div key={skill.name}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">{skill.name}</span>
                    <span className="text-sm text-muted-foreground">
                      Level {Math.floor(skill.level)} / {skill.maxLevel}
                    </span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full ${skill.color}`}
                      style={{ width: `${(skill.level / skill.maxLevel) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Badges Tab */}
        <TabsContent value="badges" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Badge Collection</CardTitle>
              <CardDescription>
                {badges.length} badges earned
              </CardDescription>
            </CardHeader>
            <CardContent>
              {badges.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No badges earned yet. Complete challenges to earn badges!
                </p>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {badges.map((userBadge) => (
                    <div
                      key={userBadge.id}
                      className="flex flex-col items-center p-4 rounded-lg border hover:shadow-lg transition-shadow cursor-pointer"
                    >
                      <div className="text-5xl mb-2">{userBadge.badge.icon || '🏆'}</div>
                      <p className="font-medium text-sm text-center mb-1">{userBadge.badge.name}</p>
                      <Badge variant="secondary" className={`text-xs ${rarityColors[userBadge.badge.rarity]}`}>
                        {userBadge.badge.rarity}
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-2">
                        {new Date(userBadge.unlockedAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Achievements Tab */}
        <TabsContent value="achievements" className="mt-6">
          {achievements.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-muted-foreground py-8">
                  No achievements tracked yet. Keep learning to unlock achievements!
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {achievements.map((userAchievement) => (
                <Card
                  key={userAchievement.id}
                  className={userAchievement.completed ? 'border-green-500' : ''}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="text-3xl">{userAchievement.achievement.icon || '🎯'}</div>
                        <div>
                          <CardTitle className="text-lg">{userAchievement.achievement.name}</CardTitle>
                          <CardDescription>{userAchievement.achievement.description}</CardDescription>
                        </div>
                      </div>
                      <Badge variant="secondary" className={rarityColors[userAchievement.achievement.category]}>
                        {userAchievement.achievement.category}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-medium">
                          {Math.min(userAchievement.progress, userAchievement.achievement.targetValue)} /{' '}
                          {userAchievement.achievement.targetValue}
                        </span>
                      </div>
                      <Progress
                        value={Math.min(
                          (userAchievement.progress / userAchievement.achievement.targetValue) * 100,
                          100
                        )}
                        className="h-2"
                      />
                      {userAchievement.completed && (
                        <div className="flex items-center gap-2 text-green-500 text-sm mt-2">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Completed!</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Activity Tab */}
        <TabsContent value="activity" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Your latest achievements and milestones</CardDescription>
            </CardHeader>
            <CardContent>
              {activities.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No activity yet. Start completing challenges to see your activity!
                </p>
              ) : (
                <div className="space-y-4">
                  {activities.map((activity, index) => (
                    <div key={activity.id}>
                      <div className="flex items-start gap-4">
                        <div className="flex items-center justify-center h-10 w-10 rounded-full bg-primary/10 flex-shrink-0">
                          {activity.eventType === 'challenge_completed' && <Target className="h-5 w-5 text-primary" />}
                          {activity.eventType === 'badge_earned' && <Award className="h-5 w-5 text-yellow-500" />}
                          {activity.eventType === 'achievement_unlocked' && <Trophy className="h-5 w-5 text-purple-500" />}
                          {activity.eventType === 'lesson_completed' && <BookOpen className="h-5 w-5 text-green-500" />}
                          {activity.eventType === 'course_enrolled' && <BookOpen className="h-5 w-5 text-blue-500" />}
                          {activity.eventType === 'login' && <Code className="h-5 w-5 text-gray-500" />}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium capitalize">{activity.eventCategory}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(activity.timestamp).toLocaleString()}
                          </p>
                          {activity.resourceType && activity.resourceId && (
                            <p className="text-xs text-muted-foreground mt-1">
                              {activity.resourceType}: {activity.resourceId}
                            </p>
                          )}
                        </div>
                      </div>
                      {index < activities.length - 1 && <Separator className="mt-4" />}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
