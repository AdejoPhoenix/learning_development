'use client';

import { useState } from 'react';
import { Trophy, Crown, Medal, TrendingUp, Target, Flame, Zap, Loader2 } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { useLeaderboard, useUserRank, useStreakLeaderboard, useChallengeLeaderboard } from '@/lib/hooks/use-gamification';

type LeaderboardPeriod = 'daily' | 'weekly' | 'monthly' | 'all_time';
type LeaderboardType = 'xp' | 'challenges' | 'streak';

export default function LeaderboardPage() {
  const [period, setPeriod] = useState<LeaderboardPeriod>('all_time');
  const [leaderboardType, setLeaderboardType] = useState<LeaderboardType>('xp');
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch leaderboard data based on type
  const { data: xpLeaderboard, isLoading: xpLoading } = useLeaderboard({
    period,
    limit: 100
  });

  const { data: streakLeaderboard, isLoading: streakLoading } = useStreakLeaderboard({
    limit: 100
  });

  const { data: challengeLeaderboard, isLoading: challengeLoading } = useChallengeLeaderboard({
    limit: 100
  });

  // Fetch user's rank
  const { data: userRank } = useUserRank(period);

  // Select the appropriate leaderboard data
  const leaderboardData =
    leaderboardType === 'xp' ? xpLeaderboard?.leaderboard || [] :
    leaderboardType === 'streak' ? streakLeaderboard?.leaderboard || [] :
    challengeLeaderboard?.leaderboard || [];

  const isLoading =
    leaderboardType === 'xp' ? xpLoading :
    leaderboardType === 'streak' ? streakLoading :
    challengeLoading;

  const filteredData = searchQuery
    ? leaderboardData.filter((user) =>
        user.username.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : leaderboardData;

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="h-5 w-5 text-yellow-500" />;
    if (rank === 2) return <Medal className="h-5 w-5 text-gray-400" />;
    if (rank === 3) return <Medal className="h-5 w-5 text-amber-600" />;
    return null;
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return <Badge className="bg-yellow-500 hover:bg-yellow-600">🥇 1st</Badge>;
    if (rank === 2) return <Badge className="bg-gray-400 hover:bg-gray-500">🥈 2nd</Badge>;
    if (rank === 3) return <Badge className="bg-amber-600 hover:bg-amber-700">🥉 3rd</Badge>;
    return <span className="text-lg font-semibold text-muted-foreground">#{rank}</span>;
  };

  const getScoreLabel = () => {
    if (leaderboardType === 'xp') return 'XP';
    if (leaderboardType === 'challenges') return 'Challenges';
    return 'Day Streak';
  };

  const getScoreIcon = () => {
    if (leaderboardType === 'xp') return <Zap className="h-4 w-4" />;
    if (leaderboardType === 'challenges') return <Target className="h-4 w-4" />;
    return <Flame className="h-4 w-4" />;
  };

  return (
    <div className="container py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Leaderboard</h1>
        <p className="text-xl text-muted-foreground">
          Compete with others and climb the ranks
        </p>
      </div>

      {/* Current User Rank Card */}
      {userRank && (
        <Card className="mb-8 border-primary">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-1">Your Rank</p>
                  <p className="text-3xl font-bold">#{userRank.rank}</p>
                </div>
                <Separator orientation="vertical" className="h-16" />
                <div className="flex items-center gap-3">
                  <div>
                    <p className="font-semibold">Your Position</p>
                    <p className="text-sm text-muted-foreground">
                      Top {userRank.percentile}%
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-1">Score</p>
                  <p className="text-2xl font-bold">{userRank.score.toLocaleString()}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-4">
        {/* Filters Sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Filters</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Time Period */}
              <div>
                <h4 className="font-semibold mb-3">Time Period</h4>
                <div className="space-y-2">
                  {[
                    { value: 'daily', label: 'Daily' },
                    { value: 'weekly', label: 'Weekly' },
                    { value: 'monthly', label: 'Monthly' },
                    { value: 'all_time', label: 'All Time' },
                  ].map((option) => (
                    <Button
                      key={option.value}
                      variant={period === option.value ? 'default' : 'outline'}
                      className="w-full justify-start"
                      onClick={() => setPeriod(option.value as LeaderboardPeriod)}
                    >
                      {option.label}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Leaderboard Type */}
              <div>
                <h4 className="font-semibold mb-3">Rank By</h4>
                <div className="space-y-2">
                  {[
                    { value: 'xp', label: 'Total XP', icon: <Zap className="h-4 w-4 mr-2" /> },
                    { value: 'challenges', label: 'Challenges', icon: <Target className="h-4 w-4 mr-2" /> },
                    { value: 'streak', label: 'Streak', icon: <Flame className="h-4 w-4 mr-2" /> },
                  ].map((option) => (
                    <Button
                      key={option.value}
                      variant={leaderboardType === option.value ? 'default' : 'outline'}
                      className="w-full justify-start"
                      onClick={() => setLeaderboardType(option.value as LeaderboardType)}
                    >
                      {option.icon}
                      {option.label}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Search */}
              <div>
                <h4 className="font-semibold mb-3">Search User</h4>
                <Input
                  placeholder="Enter username..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Leaderboard Table */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-yellow-500" />
                {period === 'daily' && 'Daily Rankings'}
                {period === 'weekly' && 'Weekly Rankings'}
                {period === 'monthly' && 'Monthly Rankings'}
                {period === 'all_time' && 'All-Time Rankings'}
              </CardTitle>
              <CardDescription>
                Top performers by {getScoreLabel().toLowerCase()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : (
              <div className="space-y-3">
                {/* Top 3 Podium */}
                {filteredData.slice(0, 3).length > 0 && (
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    {/* 2nd Place */}
                    {filteredData[1] && (
                      <Card className="bg-gray-50 dark:bg-gray-900">
                        <CardContent className="pt-6 text-center">
                          <div className="mb-3">
                            <Medal className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                            <Badge className="bg-gray-400">2nd</Badge>
                          </div>
                          <Avatar className="h-16 w-16 mx-auto mb-2">
                            <AvatarImage src={filteredData[1].avatar} />
                            <AvatarFallback>{filteredData[1].username.substring(0, 2).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <p className="font-semibold mb-1">{filteredData[1].username}</p>
                          <p className="text-sm text-muted-foreground mb-2">Level {filteredData[1].level}</p>
                          <p className="text-xl font-bold">{filteredData[1].score.toLocaleString()}</p>
                          <p className="text-xs text-muted-foreground">{getScoreLabel()}</p>
                        </CardContent>
                      </Card>
                    )}

                    {/* 1st Place */}
                    {filteredData[0] && (
                      <Card className="bg-yellow-50 dark:bg-yellow-900/20 border-yellow-500">
                        <CardContent className="pt-6 text-center">
                          <div className="mb-3">
                            <Crown className="h-16 w-16 text-yellow-500 mx-auto mb-2" />
                            <Badge className="bg-yellow-500">1st</Badge>
                          </div>
                          <Avatar className="h-20 w-20 mx-auto mb-2 ring-4 ring-yellow-500">
                            <AvatarImage src={filteredData[0].avatar} />
                            <AvatarFallback>{filteredData[0].username.substring(0, 2).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <p className="font-bold text-lg mb-1">{filteredData[0].username}</p>
                          <p className="text-sm text-muted-foreground mb-2">Level {filteredData[0].level}</p>
                          <p className="text-2xl font-bold">{filteredData[0].score.toLocaleString()}</p>
                          <p className="text-xs text-muted-foreground">{getScoreLabel()}</p>
                        </CardContent>
                      </Card>
                    )}

                    {/* 3rd Place */}
                    {filteredData[2] && (
                      <Card className="bg-amber-50 dark:bg-amber-900/20">
                        <CardContent className="pt-6 text-center">
                          <div className="mb-3">
                            <Medal className="h-12 w-12 text-amber-600 mx-auto mb-2" />
                            <Badge className="bg-amber-600">3rd</Badge>
                          </div>
                          <Avatar className="h-16 w-16 mx-auto mb-2">
                            <AvatarImage src={filteredData[2].avatar} />
                            <AvatarFallback>{filteredData[2].username.substring(0, 2).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <p className="font-semibold mb-1">{filteredData[2].username}</p>
                          <p className="text-sm text-muted-foreground mb-2">Level {filteredData[2].level}</p>
                          <p className="text-xl font-bold">{filteredData[2].score.toLocaleString()}</p>
                          <p className="text-xs text-muted-foreground">{getScoreLabel()}</p>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                )}

                {/* Remaining Rankings */}
                <div className="space-y-2">
                  {filteredData.slice(3).map((user) => (
                    <div
                      key={user.rank}
                      className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-8 text-center">
                          <span className="text-lg font-semibold text-muted-foreground">
                            #{user.rank}
                          </span>
                        </div>
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={user.avatar} />
                          <AvatarFallback>{user.username.substring(0, 2).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <p className="font-semibold">{user.username}</p>
                          <p className="text-sm text-muted-foreground">
                            Level {user.level} • {user.title}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="font-bold text-lg">{user.score.toLocaleString()}</p>
                          <p className="text-xs text-muted-foreground flex items-center justify-end gap-1">
                            {getScoreIcon()}
                            {getScoreLabel()}
                          </p>
                        </div>
                        {user.change === 'up' && (
                          <TrendingUp className="h-5 w-5 text-green-500" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {filteredData.length === 0 && (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">No users found matching "{searchQuery}"</p>
                  </div>
                )}
              </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
