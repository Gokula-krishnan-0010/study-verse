import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bell, Settings, LogOut, Zap } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import MoodTracker from "@/components/MoodTracker";
import ProgressDashboard from "@/components/ProgressDashboard";
import PomodoroTimer from "@/components/PomodoroTimer";
import QuotesFeed from "@/components/QuotesFeed";
import AISupport from "@/components/AISupport";
import { supabase } from "@/integrations/supabase/untyped";

export default function AppDashboard() {
  const title = "Dashboard – Study Goals, Pomodoro, Mood | StudyFlow";
  const description = "Track mood, manage study goals, run Pomodoro, and get AI tips.";

  const logout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={typeof window!=="undefined"?window.location.href:""} />
      </Helmet>

      <header className="sticky top-0 z-50 border-b glass-effect">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-4 h-16">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center">
              <Zap className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-lg">StudyFlow</span>
              <span className="text-muted-foreground text-sm ml-2">Dashboard</span>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" className="relative">
              <Bell className="h-4 w-4" />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full"></span>
            </Button>
            <ThemeToggle />
            <Button variant="ghost" size="sm">
              <Settings className="h-4 w-4" />
            </Button>
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs bg-primary text-primary-foreground">SU</AvatarFallback>
            </Avatar>
            <Button variant="secondary" size="sm" onClick={logout}>
              <LogOut className="h-4 w-4 mr-1" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-8 animate-fade-in">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Good morning! 👋</h1>
          <p className="text-muted-foreground">Let's make today productive and focused.</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Main Content */}
          <section className="lg:col-span-8 grid gap-6">
            <div className="grid gap-6 md:grid-cols-2">
              <Card className="enhanced-card animate-scale-in hover-lift">
                <CardContent className="p-6">
                  <MoodTracker />
                </CardContent>
              </Card>
              
              <Card className="enhanced-card animate-scale-in hover-lift" style={{ animationDelay: "0.1s" }}>
                <CardContent className="p-6">
                  <PomodoroTimer />
                </CardContent>
              </Card>
            </div>
            
            <Card className="enhanced-card animate-slide-up hover-lift" style={{ animationDelay: "0.2s" }}>
              <CardContent className="p-6">
                <ProgressDashboard />
              </CardContent>
            </Card>
          </section>

          {/* Sidebar */}
          <aside className="lg:col-span-4 grid gap-6">
            <Card className="enhanced-card animate-scale-in hover-lift" style={{ animationDelay: "0.3s" }}>
              <CardContent className="p-6">
                <QuotesFeed />
              </CardContent>
            </Card>
            
            <Card className="enhanced-card animate-scale-in hover-lift glow-effect" style={{ animationDelay: "0.4s" }}>
              <CardContent className="p-6">
                <AISupport />
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card className="enhanced-card animate-scale-in" style={{ animationDelay: "0.5s" }}>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4">Today's Progress</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Focus Time</span>
                    <span className="font-medium">2h 15m</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Tasks Completed</span>
                    <span className="font-medium">7/10</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Study Streak</span>
                    <span className="font-medium">🔥 5 days</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>
      </main>

      <footer className="border-t bg-muted/20 mt-12">
        <div className="max-w-7xl mx-auto px-4 h-12 flex items-center justify-between text-sm text-muted-foreground">
          <span>© {new Date().getFullYear()} StudyFlow</span>
          <div className="flex items-center gap-4">
            <a href="/" className="hover:text-foreground transition-colors">Home</a>
            <a href="#" className="hover:text-foreground transition-colors">Help</a>
            <a href="#" className="hover:text-foreground transition-colors">Feedback</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
