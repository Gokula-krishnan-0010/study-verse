import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { 
  Plus, 
  Target, 
  Calendar, 
  Clock, 
  TrendingUp, 
  Edit3, 
  Trash2, 
  CheckCircle2,
  Pause,
  Play,
  AlertTriangle,
  Filter,
  Search,
  MoreVertical,
  Flame,
  Award,
  BookOpen,
  Star,
  Zap,
  BarChart3,
  PieChart,
  Settings,
  Eye,
  Timer,
  Brain,
  ChevronRight,
  Layout,
  Grid,
  List
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface StudyGoal {
  id: string;
  title: string;
  description: string;
  category: string;
  target_hours: number;
  deadline: string;
  priority: number;
  status: 'active' | 'completed' | 'paused' | 'cancelled';
  progress_percentage: number;
  created_at: string;
}

const categories = [
  { 
    value: 'academic', 
    label: 'Academic', 
    icon: BookOpen,
    gradient: 'from-blue-500 to-blue-700',
    bgClass: 'bg-blue-50 dark:bg-blue-950/20',
    textClass: 'text-blue-700 dark:text-blue-300',
    borderClass: 'border-blue-200 dark:border-blue-800'
  },
  { 
    value: 'language', 
    label: 'Language', 
    icon: Brain,
    gradient: 'from-green-500 to-green-700',
    bgClass: 'bg-green-50 dark:bg-green-950/20',
    textClass: 'text-green-700 dark:text-green-300',
    borderClass: 'border-green-200 dark:border-green-800'
  },
  { 
    value: 'programming', 
    label: 'Programming', 
    icon: Zap,
    gradient: 'from-purple-500 to-purple-700',
    bgClass: 'bg-purple-50 dark:bg-purple-950/20',
    textClass: 'text-purple-700 dark:text-purple-300',
    borderClass: 'border-purple-200 dark:border-purple-800'
  },
  { 
    value: 'certification', 
    label: 'Certification', 
    icon: Award,
    gradient: 'from-orange-500 to-orange-700',
    bgClass: 'bg-orange-50 dark:bg-orange-950/20',
    textClass: 'text-orange-700 dark:text-orange-300',
    borderClass: 'border-orange-200 dark:border-orange-800'
  },
  { 
    value: 'personal', 
    label: 'Personal', 
    icon: Target,
    gradient: 'from-pink-500 to-pink-700',
    bgClass: 'bg-pink-50 dark:bg-pink-950/20',
    textClass: 'text-pink-700 dark:text-pink-300',
    borderClass: 'border-pink-200 dark:border-pink-800'
  },
  { 
    value: 'general', 
    label: 'General', 
    icon: Star,
    gradient: 'from-gray-500 to-gray-700',
    bgClass: 'bg-gray-50 dark:bg-gray-950/20',
    textClass: 'text-gray-700 dark:text-gray-300',
    borderClass: 'border-gray-200 dark:border-gray-800'
  },
];

const priorities = [
  { value: 1, label: 'Low', color: 'bg-gray-100 text-gray-700', dotColor: 'bg-gray-400' },
  { value: 2, label: 'Medium', color: 'bg-blue-100 text-blue-700', dotColor: 'bg-blue-500' },
  { value: 3, label: 'High', color: 'bg-yellow-100 text-yellow-700', dotColor: 'bg-yellow-500' },
  { value: 4, label: 'Very High', color: 'bg-orange-100 text-orange-700', dotColor: 'bg-orange-500' },
  { value: 5, label: 'Critical', color: 'bg-red-100 text-red-700', dotColor: 'bg-red-500' },
];

export default function EnhancedGoalsManager() {
  const [goals, setGoals] = useState<StudyGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<StudyGoal | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'created' | 'deadline' | 'progress' | 'priority'>('created');
  const [showFilters, setShowFilters] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'general',
    target_hours: 10,
    deadline: '',
    priority: 2,
  });

  useEffect(() => {
    loadGoals();
  }, []);

  const loadGoals = async () => {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user?.user) return;

      const { data, error } = await supabase
        .from('study_goals')
        .select('*')
        .eq('user_id', user.user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setGoals((data || []) as StudyGoal[]);
    } catch (error) {
      console.error('Error loading goals:', error);
      toast.error('Failed to load goals');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user?.user) throw new Error('Not authenticated');

      if (editingGoal) {
        const { error } = await supabase
          .from('study_goals')
          .update(formData)
          .eq('id', editingGoal.id);
        
        if (error) throw error;
        toast.success('Goal updated successfully!');
      } else {
        const { error } = await supabase
          .from('study_goals')
          .insert([{
            ...formData,
            user_id: user.user.id,
            progress_percentage: 0,
            status: 'active'
          }]);
        
        if (error) throw error;
        toast.success('Goal created successfully!');
      }

      setIsDialogOpen(false);
      setEditingGoal(null);
      resetForm();
      loadGoals();
    } catch (error) {
      console.error('Error saving goal:', error);
      toast.error('Failed to save goal');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      category: 'general',
      target_hours: 10,
      deadline: '',
      priority: 2,
    });
  };

  const editGoal = (goal: StudyGoal) => {
    setEditingGoal(goal);
    setFormData({
      title: goal.title,
      description: goal.description,
      category: goal.category,
      target_hours: goal.target_hours,
      deadline: goal.deadline,
      priority: goal.priority,
    });
    setIsDialogOpen(true);
  };

  const deleteGoal = async (goalId: string) => {
    try {
      const { error } = await supabase
        .from('study_goals')
        .delete()
        .eq('id', goalId);
      
      if (error) throw error;
      toast.success('Goal deleted successfully!');
      loadGoals();
    } catch (error) {
      console.error('Error deleting goal:', error);
      toast.error('Failed to delete goal');
    }
  };

  const updateGoalStatus = async (goalId: string, status: StudyGoal['status']) => {
    try {
      const updates: any = { status };
      if (status === 'completed') {
        updates.progress_percentage = 100;
      }

      const { error } = await supabase
        .from('study_goals')
        .update(updates)
        .eq('id', goalId);
      
      if (error) throw error;
      toast.success(`Goal ${status} successfully!`);
      loadGoals();
    } catch (error) {
      console.error('Error updating goal status:', error);
      toast.error('Failed to update goal status');
    }
  };

  const updateProgress = async (goalId: string, progress: number) => {
    try {
      const updates: any = { progress_percentage: progress };
      if (progress >= 100) {
        updates.status = 'completed';
      }

      const { error } = await supabase
        .from('study_goals')
        .update(updates)
        .eq('id', goalId);
      
      if (error) throw error;
      toast.success('Progress updated!');
      loadGoals();
    } catch (error) {
      console.error('Error updating progress:', error);
      toast.error('Failed to update progress');
    }
  };

  const filteredGoals = goals
    .filter(goal => {
      const statusMatch = filterStatus === 'all' || goal.status === filterStatus;
      const categoryMatch = filterCategory === 'all' || goal.category === filterCategory;
      const searchMatch = searchTerm === '' || 
        goal.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        goal.description.toLowerCase().includes(searchTerm.toLowerCase());
      return statusMatch && categoryMatch && searchMatch;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'deadline':
          if (!a.deadline && !b.deadline) return 0;
          if (!a.deadline) return 1;
          if (!b.deadline) return -1;
          return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
        case 'progress':
          return b.progress_percentage - a.progress_percentage;
        case 'priority':
          return b.priority - a.priority;
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

  const statsData = {
    total: goals.length,
    active: goals.filter(g => g.status === 'active').length,
    completed: goals.filter(g => g.status === 'completed').length,
    overdue: goals.filter(g => {
      if (!g.deadline || g.status === 'completed') return false;
      return new Date(g.deadline) < new Date();
    }).length,
    avgProgress: goals.length > 0 ? Math.round(goals.reduce((acc, g) => acc + g.progress_percentage, 0) / goals.length) : 0
  };

  const getDaysUntilDeadline = (deadline: string) => {
    const days = Math.ceil((new Date(deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    return days;
  };

  const getCategoryInfo = (category: string) => {
    return categories.find(c => c.value === category) || categories[categories.length - 1];
  };

  const getPriorityInfo = (priority: number) => {
    return priorities.find(p => p.value === priority) || priorities[1];
  };

  if (loading) {
    return <div className="flex items-center justify-center p-8">Loading goals...</div>;
  }

  return (
    <div ref={containerRef} className="min-h-screen bg-gradient-mesh">
      {/* Floating Header */}
      <div className="sticky top-0 z-40 backdrop-blur-xl bg-background/80 border-b border-border/50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-primary rounded-xl shadow-glow">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gradient">Study Goals</h1>
                  <p className="text-muted-foreground">Master your learning journey with intelligent goal tracking</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button 
                    onClick={() => {
                      setEditingGoal(null);
                      resetForm();
                    }}
                    className="btn-gradient"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Create Goal
                  </Button>
                </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editingGoal ? 'Edit Goal' : 'Create New Goal'}</DialogTitle>
              <DialogDescription>
                {editingGoal ? 'Update your study goal details' : 'Set a new learning objective to track your progress'}
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label htmlFor="title">Goal Title</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., Complete React Course"
                    required
                  />
                </div>
                
                <div className="col-span-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe what you want to achieve..."
                    rows={3}
                  />
                </div>
                
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="priority">Priority</Label>
                  <Select value={formData.priority.toString()} onValueChange={(value) => setFormData({ ...formData, priority: parseInt(value) })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {priorities.map((priority) => (
                        <SelectItem key={priority.value} value={priority.value.toString()}>
                          {priority.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="target_hours">Target Hours</Label>
                  <Input
                    id="target_hours"
                    type="number"
                    min="1"
                    max="1000"
                    value={formData.target_hours}
                    onChange={(e) => setFormData({ ...formData, target_hours: parseInt(e.target.value) || 1 })}
                  />
                </div>
                
                <div>
                  <Label htmlFor="deadline">Deadline</Label>
                  <Input
                    id="deadline"
                    type="date"
                    value={formData.deadline}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                  />
                </div>
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button type="submit" className="flex-1">
                  {editingGoal ? 'Update Goal' : 'Create Goal'}
                </Button>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 space-y-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <Card className="card-modern">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-950/50 rounded-lg">
                  <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{statsData.total}</p>
                  <p className="text-sm text-muted-foreground">Total Goals</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-modern">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 dark:bg-green-950/50 rounded-lg">
                  <Play className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{statsData.active}</p>
                  <p className="text-sm text-muted-foreground">Active</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-modern">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 dark:bg-purple-950/50 rounded-lg">
                  <CheckCircle2 className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{statsData.completed}</p>
                  <p className="text-sm text-muted-foreground">Completed</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-modern">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 dark:bg-red-950/50 rounded-lg">
                  <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{statsData.overdue}</p>
                  <p className="text-sm text-muted-foreground">Overdue</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-modern">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 dark:bg-orange-950/50 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{statsData.avgProgress}%</p>
                  <p className="text-sm text-muted-foreground">Avg Progress</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Advanced Controls */}
        <Card className="card-modern">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              {/* Search */}
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search goals..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-background/50 border-border/50"
                />
              </div>

              <div className="flex items-center gap-2">
                {/* Filter Toggle */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFilters(!showFilters)}
                  className={cn("glass-hover", showFilters && "bg-primary/10 border-primary/30")}
                >
                  <Filter className="w-4 h-4 mr-2" />
                  Filters
                </Button>

                {/* Sort */}
                <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                  <SelectTrigger className="w-40 glass border-border/50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="created">Latest First</SelectItem>
                    <SelectItem value="deadline">By Deadline</SelectItem>
                    <SelectItem value="progress">By Progress</SelectItem>
                    <SelectItem value="priority">By Priority</SelectItem>
                  </SelectContent>
                </Select>

                {/* View Mode */}
                <div className="flex items-center bg-background/50 rounded-lg p-1 border border-border/50">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setViewMode('grid')}
                    className={cn("h-8 w-8 p-0", viewMode === 'grid' && "bg-primary/10 text-primary")}
                  >
                    <Grid className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setViewMode('list')}
                    className={cn("h-8 w-8 p-0", viewMode === 'list' && "bg-primary/10 text-primary")}
                  >
                    <List className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Expandable Filters */}
            {showFilters && (
              <div className="mt-6 pt-6 border-t border-border/50">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <Label className="text-sm font-medium">Status</Label>
                    <Select value={filterStatus} onValueChange={setFilterStatus}>
                      <SelectTrigger className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="paused">Paused</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-sm font-medium">Category</Label>
                    <Select value={filterCategory} onValueChange={setFilterCategory}>
                      <SelectTrigger className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {categories.map((category) => (
                          <SelectItem key={category.value} value={category.value}>
                            <div className="flex items-center gap-2">
                              <category.icon className="w-4 h-4" />
                              {category.label}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-end">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setFilterStatus('all');
                        setFilterCategory('all');
                        setSearchTerm('');
                      }}
                      className="w-full"
                    >
                      Clear Filters
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Goals Display */}
        {filteredGoals.length === 0 ? (
          <Card className="card-modern">
            <CardContent className="p-12 text-center">
              <div className="space-y-4">
                <div className="p-4 bg-muted/50 rounded-full w-fit mx-auto">
                  <Target className="w-8 h-8 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold">No Goals Found</h3>
                  <p className="text-muted-foreground mt-2">
                    {searchTerm || filterStatus !== 'all' || filterCategory !== 'all' 
                      ? "Try adjusting your filters or search terms."
                      : "Create your first learning goal to get started on your journey."
                    }
                  </p>
                </div>
                {(!searchTerm && filterStatus === 'all' && filterCategory === 'all') && (
                  <Button 
                    onClick={() => {
                      setEditingGoal(null);
                      resetForm();
                      setIsDialogOpen(true);
                    }}
                    className="btn-gradient"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Create Your First Goal
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className={cn(
            "grid gap-6",
            viewMode === 'grid' 
              ? "grid-cols-1 md:grid-cols-2 xl:grid-cols-3" 
              : "grid-cols-1"
          )}>
            {filteredGoals.map((goal, index) => {
              const categoryInfo = getCategoryInfo(goal.category);
              const priorityInfo = getPriorityInfo(goal.priority);
              const daysUntilDeadline = goal.deadline ? getDaysUntilDeadline(goal.deadline) : null;
              
              return (
                <Card 
                  key={goal.id} 
                  className={cn(
                    "card-modern group cursor-pointer border-border/50",
                    viewMode === 'list' && "flex-row items-center p-4"
                  )}
                  style={{ 
                    animationDelay: `${index * 100}ms`,
                    animation: 'fade-in 0.5s ease-out forwards'
                  }}
                >
                  {viewMode === 'grid' ? (
                    <>
                      {/* Card Header */}
                      <CardHeader className="pb-3 relative">
                        {/* Priority Indicator */}
                        <div className={cn(
                          "absolute top-0 left-0 w-full h-1 rounded-t-xl",
                          `bg-gradient-to-r ${categoryInfo.gradient}`
                        )} />
                        
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                              <div className={cn("p-1.5 rounded-lg", categoryInfo.bgClass)}>
                                <categoryInfo.icon className={cn("w-4 h-4", categoryInfo.textClass)} />
                              </div>
                              <div className={cn("w-2 h-2 rounded-full", priorityInfo.dotColor)} />
                            </div>
                            <CardTitle className="text-lg line-clamp-2 group-hover:text-gradient transition-all">
                              {goal.title}
                            </CardTitle>
                            {goal.description && (
                              <CardDescription className="line-clamp-2 mt-1">
                                {goal.description}
                              </CardDescription>
                            )}
                          </div>
                          
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                editGoal(goal);
                              }}
                              className="h-8 w-8 p-0 hover:bg-primary/10"
                            >
                              <Edit3 className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteGoal(goal.id);
                              }}
                              className="h-8 w-8 p-0 text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                        
                        <div className="flex flex-wrap gap-2 mt-3">
                          <Badge className={priorityInfo.color} variant="secondary">
                            {priorityInfo.label}
                          </Badge>
                          <Badge 
                            variant="outline"
                            className={cn(
                              goal.status === 'completed' && 'bg-success/10 text-success border-success/20',
                              goal.status === 'paused' && 'bg-warning/10 text-warning border-warning/20',
                              goal.status === 'active' && 'bg-primary/10 text-primary border-primary/20'
                            )}
                          >
                            {goal.status === 'active' && <Play className="w-3 h-3 mr-1" />}
                            {goal.status === 'completed' && <CheckCircle2 className="w-3 h-3 mr-1" />}
                            {goal.status === 'paused' && <Pause className="w-3 h-3 mr-1" />}
                            {goal.status.charAt(0).toUpperCase() + goal.status.slice(1)}
                          </Badge>
                        </div>
                      </CardHeader>
              
                      <CardContent className="space-y-4">
                        {/* Progress Section */}
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">Progress</span>
                            <div className="flex items-center gap-2">
                              <span className="text-2xl font-bold text-gradient">{goal.progress_percentage}%</span>
                              {goal.progress_percentage >= 100 && (
                                <div className="animate-pulse-glow">
                                  <Flame className="w-5 h-5 text-orange-500" />
                                </div>
                              )}
                            </div>
                          </div>
                          <Progress 
                            value={goal.progress_percentage} 
                            className="h-3 bg-muted/50" 
                          />
                        </div>
                        
                        {/* Goal Details */}
                        <div className="grid grid-cols-2 gap-4">
                          <div className="flex items-center gap-2 text-sm">
                            <div className="p-1 bg-muted/50 rounded">
                              <Clock className="w-4 h-4 text-muted-foreground" />
                            </div>
                            <span>{goal.target_hours}h target</span>
                          </div>
                          {goal.deadline && (
                            <div className="flex items-center gap-2 text-sm">
                              <div className="p-1 bg-muted/50 rounded">
                                <Calendar className="w-4 h-4 text-muted-foreground" />
                              </div>
                              <span className={cn(
                                daysUntilDeadline !== null && daysUntilDeadline < 0 && 'text-destructive font-medium',
                                daysUntilDeadline !== null && daysUntilDeadline >= 0 && daysUntilDeadline <= 7 && 'text-warning font-medium'
                              )}>
                                {daysUntilDeadline !== null ? (
                                  daysUntilDeadline > 0 ? `${daysUntilDeadline} days left` : 
                                  daysUntilDeadline === 0 ? 'Due today!' : 'Overdue!'
                                ) : 'No deadline'}
                              </span>
                            </div>
                          )}
                        </div>
                
                        {/* Quick Actions */}
                        <div className="flex gap-2 pt-2">
                          {goal.status === 'active' && (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateGoalStatus(goal.id, 'completed');
                                }}
                                className="flex-1"
                              >
                                <CheckCircle2 className="w-4 h-4 mr-1" />
                                Complete
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateGoalStatus(goal.id, 'paused');
                                }}
                              >
                                <Pause className="w-4 h-4" />
                              </Button>
                            </>
                          )}
                          {goal.status === 'paused' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                updateGoalStatus(goal.id, 'active');
                              }}
                              className="flex-1"
                            >
                              <Play className="w-4 h-4 mr-1" />
                              Resume
                            </Button>
                          )}
                          {goal.status === 'active' && goal.progress_percentage < 100 && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                const newProgress = Math.min(100, goal.progress_percentage + 10);
                                updateProgress(goal.id, newProgress);
                              }}
                            >
                              <TrendingUp className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                        
                        {/* Deadline Warning */}
                        {daysUntilDeadline !== null && daysUntilDeadline <= 3 && daysUntilDeadline >= 0 && goal.status === 'active' && (
                          <div className="flex items-center gap-2 p-2 bg-warning/10 border border-warning/20 rounded-lg">
                            <AlertTriangle className="w-4 h-4 text-warning" />
                            <span className="text-sm text-warning font-medium">
                              {daysUntilDeadline === 0 ? 'Due today!' : `${daysUntilDeadline} days left!`}
                            </span>
                          </div>
                        )}
                      </CardContent>
                    </>
                  ) : (
                    // List View Layout
                    <div className="flex items-center gap-4 w-full">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className={cn("p-2 rounded-lg", categoryInfo.bgClass)}>
                          <categoryInfo.icon className={cn("w-5 h-5", categoryInfo.textClass)} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-base truncate">{goal.title}</h3>
                          <p className="text-sm text-muted-foreground truncate">{goal.description}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className="text-center">
                          <p className="text-sm font-medium">{goal.progress_percentage}%</p>
                          <Progress value={goal.progress_percentage} className="w-20 h-2" />
                        </div>
                        
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              editGoal(goal);
                            }}
                            className="h-8 w-8 p-0"
                          >
                            <Edit3 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteGoal(goal.id);
                            }}
                            className="h-8 w-8 p-0 text-destructive"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}