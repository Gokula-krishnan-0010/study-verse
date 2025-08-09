import { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate, NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Brain, 
  Target, 
  Timer, 
  TrendingUp, 
  Calendar,
  Award,
  Users,
  Settings,
  Home,
  Search,
  Bell,
  User,
  LogOut,
  Sparkles,
  Menu,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import ThemeToggle from "@/components/ThemeToggle";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const navigation = [
  { name: 'Dashboard', href: '/', icon: Home, color: 'text-blue-500', description: 'Overview and analytics' },
  { name: 'Study Goals', href: '/goals', icon: Target, color: 'text-green-500', description: 'Set and track goals' },
  { name: 'Focus Timer', href: '/focus', icon: Timer, color: 'text-purple-500', description: 'Pomodoro & deep work' },
  { name: 'AI Tutor', href: '/ai-tutor', icon: Brain, color: 'text-indigo-500', description: 'AI-powered learning' },
  { name: 'Special', href: '/special', icon: Sparkles, color: 'text-rose-500', description: 'Social learning battles' },
  { name: 'Analytics', href: '/analytics', icon: TrendingUp, color: 'text-orange-500', description: 'Progress insights' },
  { name: 'Study Groups', href: '/groups', icon: Users, color: 'text-pink-500', description: 'Collaborate & learn' },
  { name: 'Achievements', href: '/achievements', icon: Award, color: 'text-yellow-500', description: 'Badges & rewards' },
  { name: 'Calendar', href: '/calendar', icon: Calendar, color: 'text-cyan-500', description: 'Schedule & events' },
];

interface User {
  id: string;
  email?: string;
  user_metadata?: {
    full_name?: string;
    avatar_url?: string;
  };
}

export default function AppLayout() {
  const [user, setUser] = useState<User | null>(null);
  const [notifications, setNotifications] = useState(3);
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    getUser();
  }, []);

  const getUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/auth');
    toast.success('Signed out successfully');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      toast.info(`Searching for: ${searchQuery}`);
    }
  };

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === path;
    return location.pathname.startsWith(path);
  };

  return (
    <div className="flex h-screen bg-gradient-mesh overflow-hidden">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50 w-80 transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        glass border-r border-glass-border bg-background/95 backdrop-blur-xl
        flex flex-col
      `}>
        {/* Logo Header */}
        <div className="flex h-16 items-center justify-between px-6 border-b border-glass-border">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-primary rounded-2xl flex items-center justify-center shadow-glow">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold text-gradient">StudyVerse</span>
              <span className="text-xs text-muted-foreground">AI Study Platform</span>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto custom-scrollbar">
          <div className="px-2 mb-4">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Navigation
            </h3>
          </div>
          {navigation.map((item, index) => (
            <NavLink
              key={item.name}
              to={item.href}
              end={item.href === '/'}
              onClick={() => setSidebarOpen(false)}
              className={`
                group relative flex items-center space-x-4 px-4 py-4 rounded-2xl transition-all duration-300 transform hover:scale-[1.02]
                ${isActive(item.href) 
                  ? "bg-gradient-primary text-white shadow-colored shadow-lg" 
                  : "text-muted-foreground hover:text-foreground glass-hover"
                }
              `}
            >
              <div className={`p-2 rounded-xl transition-all duration-300 ${
                isActive(item.href) 
                  ? 'bg-white/20' 
                  : 'bg-muted/50 group-hover:bg-accent/20'
              }`}>
                <item.icon className={`w-5 h-5 transition-all duration-300 ${
                  isActive(item.href) ? 'text-white' : item.color
                }`} />
              </div>
              <div className="flex-1 text-left">
                <div className={`font-semibold text-sm transition-all duration-300 ${
                  isActive(item.href) ? 'text-white' : 'text-foreground group-hover:text-foreground'
                }`}>
                  {item.name}
                </div>
                <div className={`text-xs transition-all duration-300 ${
                  isActive(item.href) ? 'text-white/80' : 'text-muted-foreground/70 group-hover:text-muted-foreground'
                }`}>
                  {item.description}
                </div>
              </div>
              {(item.name === 'AI Tutor' || item.name === 'Special') && (
                <Badge className={`ml-auto text-white text-xs font-medium px-2 py-1 rounded-lg shadow-sm animate-pulse ${
                  item.name === 'Special' ? 'bg-gradient-to-r from-rose-500 to-pink-500' : 'bg-accent'
                }`}>
                  {item.name === 'Special' ? '🔥 Hot' : 'New'}
                </Badge>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User Profile */}
        <div className="border-t border-glass-border p-4">
          <div className="flex items-center space-x-3 p-3 rounded-2xl glass hover:bg-white/10 transition-all duration-300">
            <Avatar className="w-12 h-12 ring-2 ring-primary/30 shadow-glow">
              <AvatarImage src={user?.user_metadata?.avatar_url} />
              <AvatarFallback className="bg-gradient-primary text-white font-semibold">
                {user?.user_metadata?.full_name?.[0] || user?.email?.[0] || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">
                {user?.user_metadata?.full_name || 'User'}
              </p>
              <p className="text-xs text-muted-foreground/80 truncate">{user?.email}</p>
              <div className="flex items-center space-x-1 mt-1">
                <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
                <span className="text-xs text-success font-medium">Online</span>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="w-8 h-8 p-0 hover:bg-accent/20 rounded-xl">
                  <Settings className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" className="w-52 glass border-glass-border">
                <DropdownMenuItem className="hover:bg-white/10">
                  <User className="mr-3 h-4 w-4" />
                  <span>Profile Settings</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-white/10">
                  <Settings className="mr-3 h-4 w-4" />
                  <span>Preferences</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-glass-border" />
                <DropdownMenuItem onClick={handleSignOut} className="hover:bg-error/10 text-error">
                  <LogOut className="mr-3 h-4 w-4" />
                  <span>Sign Out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:ml-0">
        {/* Header */}
        <header className="h-16 glass border-b border-glass-border shadow-elegant px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden glass-hover rounded-xl"
            >
              <Menu className="w-5 h-5" />
            </Button>
            
            {/* Search */}
            <form onSubmit={handleSearch} className="relative hidden sm:block">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
              <Input
                placeholder="Search anything..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 w-96 h-11 glass border-glass-border placeholder:text-muted-foreground/60 focus:ring-2 focus:ring-primary/30 focus:border-primary/50 rounded-2xl"
              />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <kbd className="px-2 py-1 text-xs bg-muted/50 rounded-lg border border-muted">⌘K</kbd>
              </div>
            </form>
          </div>

          {/* Header Actions */}
          <div className="flex items-center space-x-3">
            <Button variant="ghost" size="sm" className="sm:hidden glass-hover rounded-xl">
              <Search className="w-5 h-5" />
            </Button>

            <Button variant="ghost" size="sm" className="relative glass-hover rounded-xl">
              <Bell className="w-5 h-5" />
              {notifications > 0 && (
                <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 flex items-center justify-center bg-error text-white text-xs font-semibold shadow-glow animate-bounce">
                  {notifications}
                </Badge>
              )}
            </Button>

            <div className="glass-hover rounded-xl">
              <ThemeToggle />
            </div>

            <Button 
              variant="ghost" 
              size="sm" 
              className="glass-hover rounded-xl text-primary hover:text-white hover:bg-gradient-primary transition-all duration-300"
              onClick={() => navigate('/ai-tutor')}
            >
              <Sparkles className="w-5 h-5" />
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="relative glass-hover rounded-xl p-2">
                  <Avatar className="w-8 h-8 ring-2 ring-primary/30 shadow-glow">
                    <AvatarImage src={user?.user_metadata?.avatar_url} />
                    <AvatarFallback className="bg-gradient-primary text-white text-xs font-semibold">
                      {user?.user_metadata?.full_name?.[0] || user?.email?.[0] || 'U'}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 glass border-glass-border shadow-elegant">
                <DropdownMenuLabel className="p-4">
                  <div className="flex items-center space-x-3">
                    <Avatar className="w-12 h-12 ring-2 ring-primary/30">
                      <AvatarImage src={user?.user_metadata?.avatar_url} />
                      <AvatarFallback className="bg-gradient-primary text-white font-semibold">
                        {user?.user_metadata?.full_name?.[0] || user?.email?.[0] || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{user?.user_metadata?.full_name || 'User'}</p>
                      <p className="text-xs text-muted-foreground">{user?.email}</p>
                      <div className="flex items-center space-x-1 mt-1">
                        <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
                        <span className="text-xs text-success font-medium">Online</span>
                      </div>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-glass-border" />
                <DropdownMenuItem className="hover:bg-white/10 mx-2 rounded-xl">
                  <User className="mr-3 h-4 w-4" />
                  <span>Profile Settings</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-white/10 mx-2 rounded-xl">
                  <Settings className="mr-3 h-4 w-4" />
                  <span>Preferences</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-glass-border" />
                <DropdownMenuItem onClick={handleSignOut} className="hover:bg-error/10 text-error mx-2 rounded-xl">
                  <LogOut className="mr-3 h-4 w-4" />
                  <span>Sign Out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="h-full"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}