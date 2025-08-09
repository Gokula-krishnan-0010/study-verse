import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { 
  Brain, 
  Target, 
  Timer, 
  TrendingUp, 
  Clock,
  CheckCircle2,
  Activity,
  Heart,
  Star,
  Trophy,
  Flame,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  ArrowUp,
  ArrowDown
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";

interface DashboardStats {
  totalStudyTime: number;
  weeklyGoal: number;
  currentStreak: number;
  completedGoals: number;
  focusScore: number;
  weeklyProgress: number;
  todayStudyTime: number;
  averageMood: number;
  achievementsCount: number;
  studyRank: number;
}

const motivationalQuotes = [
  "The expert in anything was once a beginner. 🌟",
  "Progress, not perfection. Keep going! 💪",
  "Every master was once a disaster. 🎯",
  "Small steps lead to big changes. 🚀",
  "Your potential is endless. 🌈"
];

export default function HyperDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalStudyTime: 0,
    weeklyGoal: 10,
    currentStreak: 0,
    completedGoals: 0,
    focusScore: 0,
    weeklyProgress: 0,
    todayStudyTime: 0,
    averageMood: 0,
    achievementsCount: 0,
    studyRank: 1
  });
  
  const [loading, setLoading] = useState(true);
  const [currentQuote, setCurrentQuote] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerMinutes, setTimerMinutes] = useState(25);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  useEffect(() => {
    loadDashboardData();
    
    // Quote rotation
    const quoteInterval = setInterval(() => {
      setCurrentQuote((prev) => (prev + 1) % motivationalQuotes.length);
    }, 10000);

    // Timer countdown
    const timerInterval = setInterval(() => {
      if (isTimerRunning) {
        if (timerSeconds > 0) {
          setTimerSeconds(prev => prev - 1);
        } else if (timerMinutes > 0) {
          setTimerMinutes(prev => prev - 1);
          setTimerSeconds(59);
        } else {
          setIsTimerRunning(false);
          toast.success("Focus session complete! 🎉");
        }
      }
    }, 1000);

    return () => {
      clearInterval(quoteInterval);
      clearInterval(timerInterval);
    };
  }, [isTimerRunning, timerMinutes, timerSeconds]);

  const loadDashboardData = async () => {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user?.user) return;

      // Simplified stats loading
      setStats({
        totalStudyTime: 15,
        weeklyGoal: 20,
        currentStreak: 5,
        completedGoals: 3,
        focusScore: 8.5,
        weeklyProgress: 75,
        todayStudyTime: 2.5,
        averageMood: 8.2,
        achievementsCount: 12,
        studyRank: 1
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const startTimer = () => {
    setIsTimerRunning(true);
    toast.success("Focus session started! 🎯");
  };

  const pauseTimer = () => {
    setIsTimerRunning(false);
    toast.info("Timer paused");
  };

  const resetTimer = () => {
    setIsTimerRunning(false);
    setTimerMinutes(25);
    setTimerSeconds(0);
    toast.info("Timer reset");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 space-y-8 max-w-7xl mx-auto">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-primary p-8 text-white shadow-glow"
      >
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative z-10">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-4">
              <motion.h1
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="text-4xl lg:text-6xl font-bold"
              >
                Welcome back! 👋
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="text-xl lg:text-2xl opacity-90"
              >
                {motivationalQuotes[currentQuote]}
              </motion.p>
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
                className="flex flex-wrap gap-4"
              >
                <Badge className="bg-white/20 text-white text-lg px-4 py-2">
                  🔥 {stats.currentStreak} day streak
                </Badge>
                <Badge className="bg-white/20 text-white text-lg px-4 py-2">
                  ⭐ Rank #{stats.studyRank}
                </Badge>
                <Badge className="bg-white/20 text-white text-lg px-4 py-2">
                  🎯 {stats.completedGoals} goals completed
                </Badge>
              </motion.div>
            </div>

            {/* Quick Timer */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8 }}
              className="glass rounded-2xl p-6 text-center min-w-[200px]"
            >
              <h3 className="text-lg font-semibold mb-4">Quick Focus Timer</h3>
              <div className="text-4xl font-bold font-mono mb-4">
                {String(timerMinutes).padStart(2, '0')}:{String(timerSeconds).padStart(2, '0')}
              </div>
              <div className="flex justify-center gap-2">
                {!isTimerRunning ? (
                  <Button onClick={startTimer} size="sm" className="bg-white/20 hover:bg-white/30">
                    <Play className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button onClick={pauseTimer} size="sm" className="bg-white/20 hover:bg-white/30">
                    <Pause className="w-4 h-4" />
                  </Button>
                )}
                <Button onClick={resetTimer} size="sm" className="bg-white/20 hover:bg-white/30">
                  <RotateCcw className="w-4 h-4" />
                </Button>
                <Button 
                  onClick={() => setSoundEnabled(!soundEnabled)} 
                  size="sm" 
                  className="bg-white/20 hover:bg-white/30"
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          {
            title: "Today's Study Time",
            value: `${stats.todayStudyTime}h`,
            change: "+12%",
            trend: "up",
            icon: Clock,
            color: "text-blue-500",
            bgColor: "bg-blue-500/10"
          },
          {
            title: "Focus Score",
            value: `${stats.focusScore}/10`,
            change: "+5%",
            trend: "up",
            icon: Brain,
            color: "text-purple-500",
            bgColor: "bg-purple-500/10"
          },
          {
            title: "Average Mood",
            value: `${stats.averageMood}/10`,
            change: "+8%",
            trend: "up",
            icon: Heart,
            color: "text-red-500",
            bgColor: "bg-red-500/10"
          },
          {
            title: "Achievements",
            value: stats.achievementsCount.toString(),
            change: "+2",
            trend: "up",
            icon: Trophy,
            color: "text-yellow-500",
            bgColor: "bg-yellow-500/10"
          }
        ].map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="glass hover:shadow-glow transition-all duration-300 border-glass-border">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                    <stat.icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                  <div className={`flex items-center text-sm ${
                    stat.trend === 'up' ? 'text-green-500' : 'text-red-500'
                  }`}>
                    {stat.trend === 'up' ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                    {stat.change}
                  </div>
                </div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1">{stat.title}</h3>
                <p className="text-3xl font-bold">{stat.value}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Weekly Progress */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card className="glass border-glass-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              Weekly Progress
            </CardTitle>
            <CardDescription>
              {stats.totalStudyTime}h / {stats.weeklyGoal}h this week
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between text-sm">
                <span>Progress</span>
                <span>{stats.weeklyProgress}%</span>
              </div>
              <Progress value={stats.weeklyProgress} className="h-3" />
              <p className="text-sm text-muted-foreground">
                Keep it up! You're {stats.weeklyProgress >= 100 ? 'ahead of' : 'making great progress towards'} your weekly goal.
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <Card className="glass border-glass-border">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Jump into your study session</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button className="bg-gradient-primary text-white h-16 text-lg">
                <Timer className="w-5 h-5 mr-2" />
                Start Focus Session
              </Button>
              <Button variant="outline" className="h-16 text-lg glass-hover">
                <Target className="w-5 h-5 mr-2" />
                Set New Goal
              </Button>
              <Button variant="outline" className="h-16 text-lg glass-hover">
                <Brain className="w-5 h-5 mr-2" />
                AI Study Help
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}