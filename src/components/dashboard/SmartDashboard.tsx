import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Brain, 
  Target, 
  Timer, 
  TrendingUp, 
  Calendar,
  Award,
  Zap,
  Users,
  BarChart3,
  Sparkles,
  Clock,
  CheckCircle2
} from "lucide-react";
import { toast } from "sonner";
import MoodTracker from "../MoodTracker";
import PomodoroTimer from "../PomodoroTimer";
import QuotesFeed from "../QuotesFeed";
import EnhancedGoalsManager from "./EnhancedGoalsManager";

interface DashboardStats {
  totalStudyTime: number;
  weeklyGoal: number;
  currentStreak: number;
  completedGoals: number;
  focusScore: number;
  weeklyProgress: number;
}

interface RecentActivity {
  id: string;
  type: 'mood' | 'pomodoro' | 'goal' | 'achievement';
  title: string;
  description: string;
  timestamp: string;
  icon: string;
}

export default function SmartDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalStudyTime: 0,
    weeklyGoal: 10,
    currentStreak: 0,
    completedGoals: 0,
    focusScore: 0,
    weeklyProgress: 0
  });
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user?.user) return;

      // Load stats in parallel
      const [statsData, activityData] = await Promise.all([
        loadUserStats(user.user.id),
        loadRecentActivity(user.user.id)
      ]);

      setStats(statsData);
      setRecentActivity(activityData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const loadUserStats = async (userId: string): Promise<DashboardStats> => {
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    weekStart.setHours(0, 0, 0, 0);

    // Get pomodoro sessions for this week
    const { data: pomodoroSessions } = await supabase
      .from('pomodoro_sessions')
      .select('total_focus_time, completed_at')
      .eq('user_id', userId)
      .gte('created_at', weekStart.toISOString())
      .not('completed_at', 'is', null);

    // Get completed goals
    const { data: goals } = await supabase
      .from('study_goals')
      .select('status, progress_percentage')
      .eq('user_id', userId);

    // Get current streak
    const { data: streaks } = await supabase
      .from('study_streaks')
      .select('current_count')
      .eq('user_id', userId)
      .eq('streak_type', 'daily')
      .single();

    // Get focus sessions for focus score
    const { data: focusSessions } = await supabase
      .from('focus_sessions')
      .select('focus_score')
      .eq('user_id', userId)
      .gte('start_time', weekStart.toISOString())
      .not('focus_score', 'is', null);

    const totalStudyTime = pomodoroSessions?.reduce((sum, session) => sum + (session.total_focus_time || 0), 0) || 0;
    const completedGoals = goals?.filter(goal => goal.status === 'completed').length || 0;
    const currentStreak = streaks?.current_count || 0;
    const avgFocusScore = focusSessions?.length 
      ? focusSessions.reduce((sum, session) => sum + (session.focus_score || 0), 0) / focusSessions.length 
      : 0;

    const weeklyGoal = 10; // hours, could be user preference
    const weeklyProgress = Math.min(100, (totalStudyTime / 60 / weeklyGoal) * 100);

    return {
      totalStudyTime: Math.round(totalStudyTime / 60), // convert to hours
      weeklyGoal,
      currentStreak,
      completedGoals,
      focusScore: Math.round(avgFocusScore * 10) / 10,
      weeklyProgress: Math.round(weeklyProgress)
    };
  };

  const loadRecentActivity = async (userId: string): Promise<RecentActivity[]> => {
    const activities: RecentActivity[] = [];

    // Get recent mood entries
    const { data: moods } = await supabase
      .from('mood_entries')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(3);

    moods?.forEach(mood => {
      activities.push({
        id: mood.id,
        type: 'mood',
        title: 'Mood Entry',
        description: `Logged mood: ${mood.mood_label}`,
        timestamp: mood.created_at,
        icon: mood.mood_label.split(' ')[0] // Get emoji
      });
    });

    // Get recent pomodoro sessions
    const { data: pomodoros } = await supabase
      .from('pomodoro_sessions')
      .select('*')
      .eq('user_id', userId)
      .not('completed_at', 'is', null)
      .order('completed_at', { ascending: false })
      .limit(3);

    pomodoros?.forEach(session => {
      activities.push({
        id: session.id,
        type: 'pomodoro',
        title: 'Study Session',
        description: `Completed ${session.cycles_completed} cycles (${session.total_focus_time}min)`,
        timestamp: session.completed_at,
        icon: '🍅'
      });
    });

    // Get recent achievements
    const { data: achievements } = await supabase
      .from('achievements')
      .select('*')
      .eq('user_id', userId)
      .order('unlocked_at', { ascending: false })
      .limit(2);

    achievements?.forEach(achievement => {
      activities.push({
        id: achievement.id,
        type: 'achievement',
        title: 'Achievement Unlocked',
        description: achievement.title,
        timestamp: achievement.unlocked_at,
        icon: achievement.icon || '🏆'
      });
    });

    // Sort by timestamp and limit
    return activities
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 8);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse">Loading your dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back! 👋
          </h1>
          <p className="text-gray-600">
            Ready to make today productive? Let's check your progress.
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            title="Study Time This Week"
            value={`${stats.totalStudyTime}h`}
            description={`${stats.weeklyProgress}% of ${stats.weeklyGoal}h goal`}
            icon={<Clock className="w-6 h-6" />}
            progress={stats.weeklyProgress}
          />
          <StatCard
            title="Current Streak"
            value={`${stats.currentStreak} days`}
            description="Keep it going!"
            icon={<Zap className="w-6 h-6" />}
            color="text-orange-600"
            bgColor="bg-orange-100"
          />
          <StatCard
            title="Focus Score"
            value={stats.focusScore > 0 ? `${stats.focusScore}/10` : 'N/A'}
            description="This week's average"
            icon={<Brain className="w-6 h-6" />}
            color="text-purple-600"
            bgColor="bg-purple-100"
          />
          <StatCard
            title="Goals Completed"
            value={stats.completedGoals.toString()}
            description="Great progress!"
            icon={<CheckCircle2 className="w-6 h-6" />}
            color="text-green-600"
            bgColor="bg-green-100"
          />
        </div>

        {/* Main Dashboard Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6 lg:w-auto lg:grid-cols-6">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="goals" className="flex items-center gap-2">
              <Target className="w-4 h-4" />
              Goals
            </TabsTrigger>
            <TabsTrigger value="focus" className="flex items-center gap-2">
              <Timer className="w-4 h-4" />
              Focus
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="achievements" className="flex items-center gap-2">
              <Award className="w-4 h-4" />
              Achievements
            </TabsTrigger>
            <TabsTrigger value="insights" className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              AI Insights
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column - Main Activities */}
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Timer className="w-5 h-5" />
                      Pomodoro Timer
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <PomodoroTimer />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Brain className="w-5 h-5" />
                      Mood Tracker
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <MoodTracker />
                  </CardContent>
                </Card>
              </div>

              {/* Right Column - Side Panels */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5" />
                      Daily Inspiration
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <QuotesFeed />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="w-5 h-5" />
                      Recent Activity
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {recentActivity.length > 0 ? (
                      recentActivity.map((activity) => (
                        <div key={activity.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                          <div className="text-lg">{activity.icon}</div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm">{activity.title}</p>
                            <p className="text-xs text-gray-600 truncate">{activity.description}</p>
                            <p className="text-xs text-gray-400">
                              {new Date(activity.timestamp).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 text-sm">No recent activity yet. Start studying to see your progress!</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="goals">
            <EnhancedGoalsManager />
          </TabsContent>

          <TabsContent value="focus">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Focus Mode</CardTitle>
                  <CardDescription>Minimize distractions and maximize productivity</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">Focus mode features coming soon!</p>
                </CardContent>
              </Card>
              <PomodoroTimer />
            </div>
          </TabsContent>

          <TabsContent value="analytics">
            <Card>
              <CardHeader>
                <CardTitle>Study Analytics</CardTitle>
                <CardDescription>Detailed insights into your study patterns</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Advanced analytics coming soon!</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="achievements">
            <Card>
              <CardHeader>
                <CardTitle>Achievement Center</CardTitle>
                <CardDescription>Track your accomplishments and milestones</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Achievement system coming soon!</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="insights">
            <Card>
              <CardHeader>
                <CardTitle>AI Insights</CardTitle>
                <CardDescription>Personalized recommendations powered by AI</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">AI insights coming soon!</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: string;
  description: string;
  icon: React.ReactNode;
  progress?: number;
  color?: string;
  bgColor?: string;
}

function StatCard({ title, value, description, icon, progress, color = "text-blue-600", bgColor = "bg-blue-100" }: StatCardProps) {
  return (
    <Card className="relative overflow-hidden border-0 shadow-lg bg-white/70 backdrop-blur-sm">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className={`p-2 rounded-lg ${bgColor}`}>
            <div className={color}>{icon}</div>
          </div>
          {progress !== undefined && (
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900">{value}</div>
            </div>
          )}
        </div>
        <div>
          <h3 className="font-medium text-gray-900 mb-1">{title}</h3>
          {progress === undefined && (
            <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
          )}
          <p className="text-sm text-gray-600">{description}</p>
          {progress !== undefined && (
            <div className="mt-3">
              <Progress value={progress} className="h-2" />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}