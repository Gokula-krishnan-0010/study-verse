import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { format, addDays, startOfWeek, endOfWeek, isSameDay, startOfMonth, endOfMonth, addMonths, subMonths, isToday, isPast, isFuture } from "date-fns";
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Plus, 
  Edit, 
  Trash2, 
  BookOpen, 
  Target, 
  Users,
  Bell,
  MapPin,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Download,
  Share,
  Check,
  X,
  AlertCircle,
  Star,
  Copy,
  Repeat,
  Video,
  Link2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface StudyEvent {
  id: string;
  title: string;
  description: string;
  date: Date;
  startTime: string;
  endTime: string;
  duration: number;
  type: 'study' | 'exam' | 'assignment' | 'group' | 'lecture' | 'break' | 'review';
  subject: string;
  location?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'scheduled' | 'completed' | 'cancelled' | 'in-progress';
  color: string;
  reminder: boolean;
  reminderTime: number; // minutes before
  recurring?: 'none' | 'daily' | 'weekly' | 'monthly';
  attendees?: string[];
  notes?: string;
  attachments?: string[];
}

interface CalendarView {
  type: 'month' | 'week' | 'day' | 'agenda';
  date: Date;
}

const eventTypes = [
  { value: 'study', label: 'Study Session', color: 'bg-blue-500', icon: BookOpen },
  { value: 'exam', label: 'Exam', color: 'bg-red-500', icon: AlertCircle },
  { value: 'assignment', label: 'Assignment Due', color: 'bg-orange-500', icon: Target },
  { value: 'group', label: 'Group Study', color: 'bg-purple-500', icon: Users },
  { value: 'lecture', label: 'Lecture', color: 'bg-green-500', icon: BookOpen },
  { value: 'break', label: 'Break', color: 'bg-gray-500', icon: Clock },
  { value: 'review', label: 'Review', color: 'bg-cyan-500', icon: Repeat },
];

const priorityColors = {
  low: 'bg-gray-500',
  medium: 'bg-yellow-500',
  high: 'bg-orange-500',
  urgent: 'bg-red-500'
};

const subjects = [
  'Mathematics', 'Science', 'History', 'Literature', 'Physics', 'Chemistry', 
  'Biology', 'Programming', 'Psychology', 'Philosophy', 'Economics', 'Art'
];

export default function StudyCalendar() {
  const [events, setEvents] = useState<StudyEvent[]>([]);
  const [view, setView] = useState<CalendarView>({ type: 'month', date: new Date() });
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isEventDialogOpen, setIsEventDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<StudyEvent | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterSubject, setFilterSubject] = useState<string>('all');
  const [showCompleted, setShowCompleted] = useState(true);

  // Form state
  const [formData, setFormData] = useState<{
    title: string;
    description: string;
    date: Date;
    startTime: string;
    endTime: string;
    type: 'study' | 'exam' | 'assignment' | 'group' | 'lecture' | 'break' | 'review';
    subject: string;
    location: string;
    priority: 'low' | 'medium' | 'high' | 'urgent';
    reminder: boolean;
    reminderTime: number;
    recurring: 'none' | 'daily' | 'weekly' | 'monthly';
    notes: string;
  }>({
    title: '',
    description: '',
    date: new Date(),
    startTime: '09:00',
    endTime: '10:00',
    type: 'study',
    subject: '',
    location: '',
    priority: 'medium',
    reminder: true,
    reminderTime: 15,
    recurring: 'none',
    notes: ''
  });

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      // Sample events for demo
      const sampleEvents: StudyEvent[] = [
        {
          id: '1',
          title: 'Calculus Study Session',
          description: 'Review derivatives and integrals',
          date: new Date(),
          startTime: '14:00',
          endTime: '16:00',
          duration: 120,
          type: 'study',
          subject: 'Mathematics',
          location: 'Library Room 202',
          priority: 'high',
          status: 'scheduled',
          color: 'bg-blue-500',
          reminder: true,
          reminderTime: 15,
          recurring: 'none',
          notes: 'Focus on integration by parts'
        },
        {
          id: '2',
          title: 'Physics Midterm',
          description: 'Chapters 1-8, Mechanics and Thermodynamics',
          date: addDays(new Date(), 3),
          startTime: '10:00',
          endTime: '12:00',
          duration: 120,
          type: 'exam',
          subject: 'Physics',
          location: 'Science Building A101',
          priority: 'urgent',
          status: 'scheduled',
          color: 'bg-red-500',
          reminder: true,
          reminderTime: 60,
          recurring: 'none',
          notes: 'Bring calculator and ID'
        },
        {
          id: '3',
          title: 'Literature Essay Due',
          description: 'Analysis of Shakespeare\'s Hamlet',
          date: addDays(new Date(), 5),
          startTime: '23:59',
          endTime: '23:59',
          duration: 0,
          type: 'assignment',
          subject: 'Literature',
          priority: 'high',
          status: 'scheduled',
          color: 'bg-orange-500',
          reminder: true,
          reminderTime: 1440, // 24 hours
          recurring: 'none',
          notes: '2000 words minimum'
        },
        {
          id: '4',
          title: 'Study Group - Chemistry',
          description: 'Organic chemistry review session',
          date: addDays(new Date(), 1),
          startTime: '18:00',
          endTime: '20:00',
          duration: 120,
          type: 'group',
          subject: 'Chemistry',
          location: 'Student Center Room 301',
          priority: 'medium',
          status: 'scheduled',
          color: 'bg-purple-500',
          reminder: true,
          reminderTime: 30,
          recurring: 'weekly',
          attendees: ['Alice', 'Bob', 'Charlie'],
          notes: 'Bring molecular models'
        }
      ];
      setEvents(sampleEvents);
    } catch (error) {
      console.error('Error loading events:', error);
    }
  };

  const navigateDate = (direction: 'prev' | 'next') => {
    const { type, date } = view;
    let newDate: Date;

    switch (type) {
      case 'month':
        newDate = direction === 'prev' ? subMonths(date, 1) : addMonths(date, 1);
        break;
      case 'week':
        newDate = direction === 'prev' ? addDays(date, -7) : addDays(date, 7);
        break;
      case 'day':
        newDate = direction === 'prev' ? addDays(date, -1) : addDays(date, 1);
        break;
      default:
        newDate = date;
    }

    setView({ ...view, date: newDate });
  };

  const getEventsForDate = (date: Date) => {
    return events.filter(event => 
      isSameDay(event.date, date) &&
      (showCompleted || event.status !== 'completed') &&
      (filterType === 'all' || event.type === filterType) &&
      (filterSubject === 'all' || event.subject === filterSubject) &&
      (searchQuery === '' || 
        event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        event.subject.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  };

  const getEventsForWeek = (date: Date) => {
    const start = startOfWeek(date);
    const end = endOfWeek(date);
    return events.filter(event => event.date >= start && event.date <= end);
  };

  const handleCreateEvent = async () => {
    try {
      const newEvent: StudyEvent = {
        id: Date.now().toString(),
        ...formData,
        duration: calculateDuration(formData.startTime, formData.endTime),
        status: 'scheduled' as const,
        color: eventTypes.find(t => t.value === formData.type)?.color || 'bg-blue-500',
      };

      setEvents(prev => [...prev, newEvent]);
      setIsEventDialogOpen(false);
      resetForm();
      toast.success('Event created successfully!');
    } catch (error) {
      console.error('Error creating event:', error);
      toast.error('Failed to create event');
    }
  };

  const handleUpdateEvent = async () => {
    if (!editingEvent) return;

    try {
      const updatedEvent: StudyEvent = {
        ...editingEvent,
        ...formData,
        duration: calculateDuration(formData.startTime, formData.endTime),
        color: eventTypes.find(t => t.value === formData.type)?.color || editingEvent.color,
      };

      setEvents(prev => prev.map(event => event.id === editingEvent.id ? updatedEvent : event));
      setIsEventDialogOpen(false);
      setEditingEvent(null);
      resetForm();
      toast.success('Event updated successfully!');
    } catch (error) {
      console.error('Error updating event:', error);
      toast.error('Failed to update event');
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    try {
      setEvents(prev => prev.filter(event => event.id !== eventId));
      toast.success('Event deleted successfully!');
    } catch (error) {
      console.error('Error deleting event:', error);
      toast.error('Failed to delete event');
    }
  };

  const handleCompleteEvent = (eventId: string) => {
    setEvents(prev => prev.map(event => 
      event.id === eventId 
        ? { ...event, status: event.status === 'completed' ? 'scheduled' : 'completed' }
        : event
    ));
    toast.success('Event status updated!');
  };

  const calculateDuration = (startTime: string, endTime: string) => {
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);
    return (endHour * 60 + endMin) - (startHour * 60 + startMin);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      date: selectedDate,
      startTime: '09:00',
      endTime: '10:00',
      type: 'study',
      subject: '',
      location: '',
      priority: 'medium',
      reminder: true,
      reminderTime: 15,
      recurring: 'none',
      notes: ''
    });
  };

  const openEditDialog = (event: StudyEvent) => {
    setEditingEvent(event);
    setFormData({
      title: event.title,
      description: event.description,
      date: event.date,
      startTime: event.startTime,
      endTime: event.endTime,
      type: event.type,
      subject: event.subject,
      location: event.location || '',
      priority: event.priority,
      reminder: event.reminder,
      reminderTime: event.reminderTime,
      recurring: event.recurring || 'none',
      notes: event.notes || ''
    });
    setIsEventDialogOpen(true);
  };

  const renderCalendarHeader = () => {
    const formatString = view.type === 'month' ? 'MMMM yyyy' : 
                        view.type === 'week' ? "'Week of' MMM d, yyyy" :
                        'EEEE, MMMM d, yyyy';

    return (
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-bold text-gradient">Study Calendar</h1>
          <Badge className="bg-gradient-primary text-white">
            {events.filter(e => e.status === 'scheduled').length} upcoming
          </Badge>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-white/10 rounded-lg p-1">
            {(['month', 'week', 'day', 'agenda'] as const).map((type) => (
              <Button
                key={type}
                variant={view.type === type ? "default" : "ghost"}
                size="sm"
                onClick={() => setView({ ...view, type })}
                className="capitalize"
              >
                {type}
              </Button>
            ))}
          </div>
          
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" onClick={() => navigateDate('prev')}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <div className="px-4 py-2 text-sm font-medium min-w-[200px] text-center">
              {format(view.date, formatString)}
            </div>
            <Button variant="outline" size="sm" onClick={() => navigateDate('next')}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
          
          <Button variant="outline" size="sm" onClick={() => setView({ ...view, date: new Date() })}>
            Today
          </Button>
          
          <Dialog open={isEventDialogOpen} onOpenChange={setIsEventDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-primary" onClick={resetForm}>
                <Plus className="w-4 h-4 mr-2" />
                Add Event
              </Button>
            </DialogTrigger>
          </Dialog>
        </div>
      </div>
    );
  };

  const renderFilters = () => (
    <Card className="card-glass mb-6">
      <CardContent className="p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search events..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          
          <Select value={filterType} onValueChange={setFilterType}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Event Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {eventTypes.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value={filterSubject} onValueChange={setFilterSubject}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Subject" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Subjects</SelectItem>
              {subjects.map((subject) => (
                <SelectItem key={subject} value={subject}>
                  {subject}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <div className="flex items-center space-x-2">
            <Switch
              id="show-completed"
              checked={showCompleted}
              onCheckedChange={setShowCompleted}
            />
            <Label htmlFor="show-completed" className="text-sm">Show completed</Label>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const renderMonthView = () => {
    const monthStart = startOfMonth(view.date);
    const monthEnd = endOfMonth(view.date);
    const days = [];
    
    for (let date = monthStart; date <= monthEnd; date = addDays(date, 1)) {
      days.push(date);
    }

    return (
      <div className="grid grid-cols-7 gap-1">
        {/* Header */}
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div key={day} className="p-3 text-center text-sm font-medium text-muted-foreground">
            {day}
          </div>
        ))}
        
        {/* Days */}
        {days.map((date) => {
          const dayEvents = getEventsForDate(date);
          const isSelected = isSameDay(date, selectedDate);
          const isCurrentDay = isToday(date);
          
          return (
            <motion.div
              key={date.toISOString()}
              whileHover={{ scale: 1.02 }}
              className={`min-h-[120px] p-2 border border-white/10 rounded-lg cursor-pointer transition-all ${
                isSelected ? 'ring-2 ring-primary bg-primary/10' : 
                isCurrentDay ? 'bg-accent/20' : 'hover:bg-white/5'
              }`}
              onClick={() => setSelectedDate(date)}
            >
              <div className={`text-sm font-medium mb-2 ${
                isCurrentDay ? 'text-accent font-bold' : 
                isPast(date) ? 'text-muted-foreground' : 'text-foreground'
              }`}>
                {format(date, 'd')}
              </div>
              
              <div className="space-y-1">
                {dayEvents.slice(0, 3).map((event) => {
                  const eventType = eventTypes.find(t => t.value === event.type);
                  return (
                    <div
                      key={event.id}
                      className={`text-xs p-1 rounded text-white truncate ${eventType?.color || 'bg-gray-500'} ${
                        event.status === 'completed' ? 'opacity-60 line-through' : ''
                      }`}
                      title={event.title}
                    >
                      {event.startTime} {event.title}
                    </div>
                  );
                })}
                {dayEvents.length > 3 && (
                  <div className="text-xs text-muted-foreground">
                    +{dayEvents.length - 3} more
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    );
  };

  const renderEventCard = (event: StudyEvent) => {
    const eventType = eventTypes.find(t => t.value === event.type);
    const Icon = eventType?.icon || BookOpen;
    
    return (
      <motion.div
        key={event.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`p-4 rounded-xl border transition-all duration-300 ${
          event.status === 'completed' 
            ? 'bg-white/5 border-white/10 opacity-60' 
            : 'glass border-white/20 hover:border-white/40'
        }`}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 flex-1">
            <div className={`p-2 rounded-lg ${eventType?.color || 'bg-gray-500'}`}>
              <Icon className="w-4 h-4 text-white" />
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className={`font-semibold ${event.status === 'completed' ? 'line-through' : ''}`}>
                  {event.title}
                </h3>
                <Badge className={`${priorityColors[event.priority]} text-white text-xs`}>
                  {event.priority}
                </Badge>
                {event.recurring !== 'none' && (
                  <Badge variant="outline" className="text-xs">
                    <Repeat className="w-3 h-3 mr-1" />
                    {event.recurring}
                  </Badge>
                )}
              </div>
              
              <p className="text-sm text-muted-foreground mb-2">{event.description}</p>
              
              <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {event.startTime} - {event.endTime}
                </span>
                <span className="flex items-center gap-1">
                  <BookOpen className="w-3 h-3" />
                  {event.subject}
                </span>
                {event.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {event.location}
                  </span>
                )}
                {event.attendees && event.attendees.length > 0 && (
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {event.attendees.length} attendees
                  </span>
                )}
              </div>
            </div>
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleCompleteEvent(event.id)}>
                <Check className="w-4 h-4 mr-2" />
                {event.status === 'completed' ? 'Mark Incomplete' : 'Mark Complete'}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => openEditDialog(event)}>
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => {
                navigator.clipboard.writeText(`${event.title} - ${format(event.date, 'MMM d, yyyy')} at ${event.startTime}`);
                toast.success('Event details copied!');
              }}>
                <Copy className="w-4 h-4 mr-2" />
                Copy Details
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={() => handleDeleteEvent(event.id)}
                className="text-red-500"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </motion.div>
    );
  };

  const renderDayView = () => {
    const dayEvents = getEventsForDate(view.date).sort((a, b) => a.startTime.localeCompare(b.startTime));
    
    return (
      <div className="space-y-4">
        <Card className="card-glass">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5" />
              {format(view.date, 'EEEE, MMMM d, yyyy')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {dayEvents.length > 0 ? (
              <div className="space-y-4">
                {dayEvents.map(renderEventCard)}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <CalendarIcon className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg mb-2">No events scheduled</p>
                <p className="text-sm">Click "Add Event" to schedule something new</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderWeekView = () => {
    const weekStart = startOfWeek(view.date);
    const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
    
    return (
      <div className="grid grid-cols-7 gap-4">
        {weekDays.map((day) => {
          const dayEvents = getEventsForDate(day).sort((a, b) => a.startTime.localeCompare(b.startTime));
          const isCurrentDay = isToday(day);
          
          return (
            <Card key={day.toISOString()} className={`card-glass ${isCurrentDay ? 'ring-2 ring-primary' : ''}`}>
              <CardHeader className="pb-3">
                <CardTitle className={`text-center text-sm ${isCurrentDay ? 'text-primary font-bold' : ''}`}>
                  <div>{format(day, 'EEE')}</div>
                  <div className="text-2xl">{format(day, 'd')}</div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {dayEvents.slice(0, 4).map((event) => {
                  const eventType = eventTypes.find(t => t.value === event.type);
                  return (
                    <div
                      key={event.id}
                      className={`p-2 rounded-lg text-xs text-white cursor-pointer ${
                        eventType?.color || 'bg-gray-500'
                      } ${event.status === 'completed' ? 'opacity-60 line-through' : ''}`}
                      onClick={() => openEditDialog(event)}
                      title={event.description}
                    >
                      <div className="font-medium truncate">{event.title}</div>
                      <div className="opacity-80">{event.startTime}</div>
                    </div>
                  );
                })}
                {dayEvents.length > 4 && (
                  <div className="text-xs text-muted-foreground text-center">
                    +{dayEvents.length - 4} more
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  };

  const renderAgendaView = () => {
    const upcomingEvents = events
      .filter(event => 
        isFuture(event.date) || isToday(event.date) &&
        (showCompleted || event.status !== 'completed') &&
        (filterType === 'all' || event.type === filterType) &&
        (filterSubject === 'all' || event.subject === filterSubject)
      )
      .sort((a, b) => a.date.getTime() - b.date.getTime() || a.startTime.localeCompare(b.startTime))
      .slice(0, 20);

    return (
      <Card className="card-glass">
        <CardHeader>
          <CardTitle>Upcoming Events</CardTitle>
        </CardHeader>
        <CardContent>
          {upcomingEvents.length > 0 ? (
            <div className="space-y-4">
              {upcomingEvents.map((event) => (
                <div key={event.id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-white/5 transition-colors">
                  <div className="text-center min-w-[60px]">
                    <div className="text-sm font-medium">{format(event.date, 'MMM')}</div>
                    <div className="text-2xl font-bold">{format(event.date, 'd')}</div>
                    <div className="text-xs text-muted-foreground">{format(event.date, 'EEE')}</div>
                  </div>
                  <Separator orientation="vertical" className="h-16" />
                  <div className="flex-1">
                    {renderEventCard(event)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <CalendarIcon className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p>No upcoming events</p>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="p-6 space-y-6">
      {renderCalendarHeader()}
      {renderFilters()}
      
      <AnimatePresence mode="wait">
        <motion.div
          key={view.type}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {view.type === 'month' && renderMonthView()}
          {view.type === 'week' && renderWeekView()}
          {view.type === 'day' && renderDayView()}
          {view.type === 'agenda' && renderAgendaView()}
        </motion.div>
      </AnimatePresence>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-glass">
          <CardContent className="p-4 text-center">
            <BookOpen className="w-8 h-8 mx-auto mb-2 text-blue-500" />
            <div className="text-2xl font-bold">{events.filter(e => e.type === 'study').length}</div>
            <div className="text-sm text-muted-foreground">Study Sessions</div>
          </CardContent>
        </Card>
        <Card className="card-glass">
          <CardContent className="p-4 text-center">
            <AlertCircle className="w-8 h-8 mx-auto mb-2 text-red-500" />
            <div className="text-2xl font-bold">{events.filter(e => e.type === 'exam').length}</div>
            <div className="text-sm text-muted-foreground">Upcoming Exams</div>
          </CardContent>
        </Card>
        <Card className="card-glass">
          <CardContent className="p-4 text-center">
            <Target className="w-8 h-8 mx-auto mb-2 text-orange-500" />
            <div className="text-2xl font-bold">{events.filter(e => e.type === 'assignment').length}</div>
            <div className="text-sm text-muted-foreground">Assignments Due</div>
          </CardContent>
        </Card>
        <Card className="card-glass">
          <CardContent className="p-4 text-center">
            <Users className="w-8 h-8 mx-auto mb-2 text-purple-500" />
            <div className="text-2xl font-bold">{events.filter(e => e.type === 'group').length}</div>
            <div className="text-sm text-muted-foreground">Group Sessions</div>
          </CardContent>
        </Card>
      </div>

      {/* Event Creation/Edit Dialog */}
      <Dialog open={isEventDialogOpen} onOpenChange={setIsEventDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingEvent ? 'Edit Event' : 'Create New Event'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Event Title *</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Enter event title"
                />
              </div>
              <div>
                <Label>Subject</Label>
                <Select value={formData.subject} onValueChange={(value) => setFormData({ ...formData, subject: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.map((subject) => (
                      <SelectItem key={subject} value={subject}>
                        {subject}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label>Description</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Event description"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>Event Type</Label>
                <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value as "study" | "exam" | "assignment" | "group" | "lecture" | "break" | "review" })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {eventTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        <div className="flex items-center gap-2">
                          <type.icon className="w-4 h-4" />
                          {type.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Priority</Label>
                <Select value={formData.priority} onValueChange={(value) => setFormData({ ...formData, priority: value as "low" | "medium" | "high" | "urgent" })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Recurring</Label>
                <Select value={formData.recurring} onValueChange={(value) => setFormData({ ...formData, recurring: value as "none" | "daily" | "weekly" | "monthly" })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>Date</Label>
                <Input
                  type="date"
                  value={format(formData.date, 'yyyy-MM-dd')}
                  onChange={(e) => setFormData({ ...formData, date: new Date(e.target.value) })}
                />
              </div>
              <div>
                <Label>Start Time</Label>
                <Input
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                />
              </div>
              <div>
                <Label>End Time</Label>
                <Input
                  type="time"
                  value={formData.endTime}
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                />
              </div>
            </div>

            <div>
              <Label>Location</Label>
              <Input
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="Event location (optional)"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="reminder"
                  checked={formData.reminder}
                  onCheckedChange={(checked) => setFormData({ ...formData, reminder: checked })}
                />
                <Label htmlFor="reminder">Set Reminder</Label>
              </div>
              {formData.reminder && (
                <div>
                  <Label>Reminder Time (minutes before)</Label>
                  <Select 
                    value={formData.reminderTime.toString()} 
                    onValueChange={(value) => setFormData({ ...formData, reminderTime: parseInt(value) })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">5 minutes</SelectItem>
                      <SelectItem value="15">15 minutes</SelectItem>
                      <SelectItem value="30">30 minutes</SelectItem>
                      <SelectItem value="60">1 hour</SelectItem>
                      <SelectItem value="1440">1 day</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <div>
              <Label>Notes</Label>
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Additional notes (optional)"
                rows={2}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => setIsEventDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={editingEvent ? handleUpdateEvent : handleCreateEvent}
                className="bg-gradient-primary"
                disabled={!formData.title.trim()}
              >
                {editingEvent ? 'Update Event' : 'Create Event'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}