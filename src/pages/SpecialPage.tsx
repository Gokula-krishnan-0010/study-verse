import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Crown, 
  Sword, 
  Shield, 
  Zap,
  Flame, 
  Trophy, 
  Users, 
  Video, 
  Mic,
  MicOff,
  VideoOff,
  Phone,
  Plus,
  Search,
  Filter,
  Clock,
  Star,
  Target,
  Brain,
  BookOpen,
  Coffee,
  Lightbulb,
  Heart,
  MessageCircle,
  Share2,
  MoreVertical,
  Settings,
  Volume2,
  VolumeX,
  Monitor,
  MonitorSpeaker,
  Camera,
  CameraOff,
  Sparkles,
  Timer,
  Award,
  TrendingUp,
  ChevronRight,
  Play,
  Pause,
  RotateCcw
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { QuantumWhiteboard } from "@/components/quantum/QuantumWhiteboard";

// Extend Window interface for Jitsi API
declare global {
  interface Window {
    JitsiMeetExternalAPI: any;
  }
}

interface StudyBattle {
  id: string;
  title: string;
  participants: number;
  maxParticipants: number;
  difficulty: "Beginner" | "Intermediate" | "Advanced" | "Expert";
  subject: string;
  duration: number;
  timeRemaining: number;
  prize: number;
  status: "waiting" | "active" | "completed";
  creator: {
    name: string;
    avatar: string;
    level: number;
    reputation: number;
  };
  type: "speed-learning" | "quiz-battle" | "debate" | "collaboration";
}

interface StudyBuddy {
  id: string;
  name: string;
  avatar: string;
  level: number;
  status: "online" | "studying" | "away" | "offline";
  subjects: string[];
  matchPercentage: number;
  studyStreak: number;
  timezone: string;
  commonGoals: string[];
  lastSeen: string;
}

interface LiveRoom {
  id: string;
  name: string;
  participants: number;
  maxParticipants: number;
  subject: string;
  isPublic: boolean;
  hasVideo: boolean;
  hasWhiteboard: boolean;
  difficulty: string;
  description: string;
  creator: {
    name: string;
    avatar: string;
  };
}

const MOCK_BATTLES: StudyBattle[] = [
  {
    id: "1",
    title: "Speed Math Challenge",
    participants: 12,
    maxParticipants: 20,
    difficulty: "Intermediate",
    subject: "Mathematics",
    duration: 30,
    timeRemaining: 1245,
    prize: 500,
    status: "waiting",
    creator: {
      name: "Alex Chen",
      avatar: "/api/placeholder/40/40",
      level: 15,
      reputation: 2840
    },
    type: "speed-learning"
  },
  {
    id: "2",
    title: "Physics Debate Arena",
    participants: 8,
    maxParticipants: 12,
    difficulty: "Advanced",
    subject: "Physics",
    duration: 45,
    timeRemaining: 856,
    prize: 750,
    status: "active",
    creator: {
      name: "Sarah Kim",
      avatar: "/api/placeholder/40/40",
      level: 22,
      reputation: 4120
    },
    type: "debate"
  }
];

const MOCK_BUDDIES: StudyBuddy[] = [
  {
    id: "1",
    name: "Emma Rodriguez",
    avatar: "/api/placeholder/40/40",
    level: 18,
    status: "studying",
    subjects: ["Computer Science", "Mathematics"],
    matchPercentage: 95,
    studyStreak: 12,
    timezone: "PST",
    commonGoals: ["Data Structures", "Algorithm Design"],
    lastSeen: "2 min ago"
  },
  {
    id: "2",
    name: "Marcus Johnson",
    avatar: "/api/placeholder/40/40",
    level: 14,
    status: "online",
    subjects: ["Chemistry", "Biology"],
    matchPercentage: 87,
    studyStreak: 8,
    timezone: "EST",
    commonGoals: ["Organic Chemistry", "Cell Biology"],
    lastSeen: "Online"
  }
];

const MOCK_ROOMS: LiveRoom[] = [
  {
    id: "1",
    name: "Advanced Calculus Study Group",
    participants: 6,
    maxParticipants: 12,
    subject: "Mathematics",
    isPublic: true,
    hasVideo: true,
    hasWhiteboard: true,
    difficulty: "Advanced",
    description: "Deep dive into multivariable calculus and differential equations",
    creator: {
      name: "Dr. Wilson",
      avatar: "/api/placeholder/40/40"
    }
  },
  {
    id: "2",
    name: "Programming Bootcamp",
    participants: 15,
    maxParticipants: 20,
    subject: "Computer Science",
    isPublic: true,
    hasVideo: true,
    hasWhiteboard: true,
    difficulty: "Intermediate",
    description: "Learn React, Node.js, and database design together",
    creator: {
      name: "CodeMaster",
      avatar: "/api/placeholder/40/40"
    }
  }
];

export default function SpecialPage() {
  const [activeTab, setActiveTab] = useState("battles");
  const [selectedBattle, setSelectedBattle] = useState<StudyBattle | null>(null);
  const [joinedRooms, setJoinedRooms] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterSubject, setFilterSubject] = useState("all");
  const [sortBy, setSortBy] = useState("participants");
  const [showJitsiRoom, setShowJitsiRoom] = useState(false);
  const [currentRoom, setCurrentRoom] = useState<LiveRoom | null>(null);
  const [jitsiLoaded, setJitsiLoaded] = useState(false);
  const [jitsiError, setJitsiError] = useState<string | null>(null);
  const jitsiContainerRef = useRef<HTMLDivElement>(null);
  const [showQuantumWhiteboard, setShowQuantumWhiteboard] = useState(false);
  const [currentRoomId, setCurrentRoomId] = useState<string | null>(null);

  // Load Jitsi script
  useEffect(() => {
    const loadJitsiScript = () => {
      if (window.JitsiMeetExternalAPI) {
        setJitsiLoaded(true);
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://meet.jit.si/external_api.js';
      script.async = true;
      script.onload = () => {
        setJitsiLoaded(true);
        console.log('Jitsi Meet API loaded successfully');
      };
      script.onerror = () => {
        setJitsiError('Failed to load Jitsi Meet API');
        console.error('Failed to load Jitsi Meet API');
      };
      document.head.appendChild(script);
    };

    loadJitsiScript();
  }, []);

  // Real-time battle updates
  useEffect(() => {
    const channel = supabase
      .channel('study-battles')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'study_battles' },
        (payload) => {
          console.log('Battle update:', payload);
          toast.success('Battle status updated!');
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const initializeJitsi = (roomName: string) => {
    if (!jitsiContainerRef.current) {
      console.error('Jitsi container not found');
      return;
    }

    if (!window.JitsiMeetExternalAPI) {
      setJitsiError('Jitsi Meet API not loaded');
      toast.error('Jitsi Meet API not loaded. Please try again.');
      return;
    }

    try {
      // Clear existing Jitsi instance
      jitsiContainerRef.current.innerHTML = '';

      const domain = "meet.jit.si";
      const roomNameSafe = `StudyVerse-${roomName.replace(/[^a-zA-Z0-9]/g, '-')}`;
      
      const options = {
        roomName: roomNameSafe,
        width: "100%",
        height: "100%",
        parentNode: jitsiContainerRef.current,
        configOverwrite: {
          prejoinPageEnabled: false,
          disableThirdPartyRequests: true,
          enableWelcomePage: false,
          enableClosePage: false,
        },
        interfaceConfigOverwrite: {
          TOOLBAR_BUTTONS: [
            'microphone', 'camera', 'closedcaptions', 'desktop', 'fullscreen',
            'fodeviceselection', 'hangup', 'profile', 'chat', 'livestreaming',
            'settings', 'raisehand', 'videoquality', 'filmstrip', 'invite', 
            'feedback', 'stats', 'shortcuts', 'tileview', 'help'
          ],
          SHOW_JITSI_WATERMARK: false,
          SHOW_WATERMARK_FOR_GUESTS: false,
        },
      };

      console.log('Initializing Jitsi with options:', options);
      
      // @ts-ignore - JitsiMeetExternalAPI is loaded dynamically
      const api = new window.JitsiMeetExternalAPI(domain, options);
      
      api.addEventListener('videoConferenceJoined', () => {
        console.log('Successfully joined video conference');
        toast.success('Successfully joined the study room!');
      });

      api.addEventListener('videoConferenceLeft', () => {
        console.log('Left video conference');
        setShowJitsiRoom(false);
        setCurrentRoom(null);
      });

      api.addEventListener('readyToClose', () => {
        console.log('Jitsi ready to close');
        setShowJitsiRoom(false);
        setCurrentRoom(null);
      });

    } catch (error) {
      console.error('Error initializing Jitsi:', error);
      setJitsiError('Failed to initialize video conference');
      toast.error('Failed to start video conference. Please try again.');
    }
  };

  const joinRoom = (room: LiveRoom) => {
    if (!jitsiLoaded) {
      toast.error('Video conferencing is still loading. Please wait a moment and try again.');
      return;
    }

    if (jitsiError) {
      toast.error('Video conferencing is unavailable. Please refresh the page and try again.');
      return;
    }

    setCurrentRoom(room);
    setCurrentRoomId(room.id);
    setShowJitsiRoom(true);
    setJoinedRooms(prev => [...prev, room.id]);
    
    // Initialize Jitsi after DOM update
    setTimeout(() => initializeJitsi(room.name), 200);
  };

  const leaveRoom = () => {
    setShowJitsiRoom(false);
    setCurrentRoom(null);
    setCurrentRoomId(null);
    toast.info("Left the study room");
  };

  const joinBattle = (battle: StudyBattle) => {
    setSelectedBattle(battle);
    toast.success(`Joined ${battle.title}! Get ready to compete!`);
  };

  const createBattle = () => {
    toast.info("Create Battle feature coming soon!");
  };

  const sendBuddyRequest = (buddy: StudyBuddy) => {
    toast.success(`Study buddy request sent to ${buddy.name}!`);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Beginner": return "text-green-500 bg-green-500/10";
      case "Intermediate": return "text-yellow-500 bg-yellow-500/10";
      case "Advanced": return "text-orange-500 bg-orange-500/10";
      case "Expert": return "text-red-500 bg-red-500/10";
      default: return "text-gray-500 bg-gray-500/10";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online": return "text-green-500 bg-green-500";
      case "studying": return "text-blue-500 bg-blue-500";
      case "away": return "text-yellow-500 bg-yellow-500";
      case "offline": return "text-gray-500 bg-gray-500";
      default: return "text-gray-500 bg-gray-500";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-mesh relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-r from-rose-500/20 to-pink-500/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute top-40 right-20 w-24 h-24 bg-gradient-to-r from-purple-500/20 to-indigo-500/20 rounded-full blur-2xl animate-pulse delay-1000"></div>
          <div className="absolute bottom-20 left-1/3 w-40 h-40 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-full blur-3xl animate-pulse delay-2000"></div>
        </div>

        <div className="relative z-10 p-8 max-w-7xl mx-auto">
          {/* Hero Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12"
          >
            <div className="flex justify-center items-center mb-6">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="w-20 h-20 bg-gradient-to-r from-rose-500 via-pink-500 to-purple-500 rounded-3xl flex items-center justify-center shadow-2xl shadow-rose-500/50"
              >
                <Sparkles className="w-10 h-10 text-white" />
              </motion.div>
            </div>
            <h1 className="text-6xl font-bold bg-gradient-to-r from-rose-500 via-pink-500 to-purple-500 bg-clip-text text-transparent mb-4">
              Special Arena
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Where learning becomes an epic adventure! Battle minds, forge alliances, and conquer knowledge together in real-time study experiences.
            </p>
            <div className="flex justify-center items-center gap-6 mt-8">
              <Badge className="bg-gradient-to-r from-rose-500 to-pink-500 text-white px-6 py-2 text-lg font-semibold shadow-lg">
                🔥 Live Battles: 127
              </Badge>
              <Badge className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white px-6 py-2 text-lg font-semibold shadow-lg">
                👥 Active Users: 2,840
              </Badge>
              <Badge className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white px-6 py-2 text-lg font-semibold shadow-lg">
                🏆 Daily Winners: 42
              </Badge>
              <Button 
                onClick={() => {
                  setCurrentRoomId('test-room');
                  setShowQuantumWhiteboard(true);
                  toast.success('Opening Quantum Whiteboard!');
                }}
                className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-6 py-2 text-lg font-semibold shadow-lg hover:shadow-xl transition-all"
              >
                <Zap className="w-5 h-5 mr-2" />
                Test Quantum Board
              </Button>
            </div>
          </motion.div>

          {/* Main Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
            <div className="flex justify-center">
              <TabsList className="grid w-full max-w-2xl grid-cols-4 bg-card/80 backdrop-blur-xl border border-border/50 shadow-2xl">
                <TabsTrigger value="battles" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-rose-500 data-[state=active]:to-pink-500 data-[state=active]:text-white">
                  <Sword className="w-5 h-5 mr-2" />
                  Study Battles
                </TabsTrigger>
                <TabsTrigger value="rooms" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-indigo-500 data-[state=active]:text-white">
                  <Video className="w-5 h-5 mr-2" />
                  Live Rooms
                </TabsTrigger>
                <TabsTrigger value="buddies" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500 data-[state=active]:to-blue-500 data-[state=active]:text-white">
                  <Users className="w-5 h-5 mr-2" />
                  Study Buddies
                </TabsTrigger>
                <TabsTrigger value="leaderboard" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-yellow-500 data-[state=active]:to-orange-500 data-[state=active]:text-white">
                  <Trophy className="w-5 h-5 mr-2" />
                  Leaderboard
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Study Battles Tab */}
            <TabsContent value="battles" className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                {/* Battle Controls */}
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between mb-8">
                  <div className="flex gap-3 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-80">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <Input
                        placeholder="Search battles..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 bg-card/80 backdrop-blur-xl border-border/50"
                      />
                    </div>
                    <Select value={filterSubject} onValueChange={setFilterSubject}>
                      <SelectTrigger className="w-48 bg-card/80 backdrop-blur-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Subjects</SelectItem>
                        <SelectItem value="math">Mathematics</SelectItem>
                        <SelectItem value="science">Science</SelectItem>
                        <SelectItem value="cs">Computer Science</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button 
                    onClick={createBattle}
                    className="bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white shadow-lg whitespace-nowrap"
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    Create Battle
                  </Button>
                </div>

                {/* Active Battles Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {MOCK_BATTLES.map((battle, index) => (
                    <motion.div
                      key={battle.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: index * 0.1 }}
                    >
                      <Card className="group relative overflow-hidden bg-card/80 backdrop-blur-xl border-border/50 hover:shadow-2xl hover:shadow-rose-500/20 transition-all duration-500 hover:scale-[1.02]">
                        <div className="absolute inset-0 bg-gradient-to-br from-rose-500/5 via-transparent to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                        <CardHeader className="relative">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center space-x-3">
                              <div className="w-12 h-12 bg-gradient-to-r from-rose-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
                                {battle.type === "speed-learning" && <Zap className="w-6 h-6 text-white" />}
                                {battle.type === "quiz-battle" && <Brain className="w-6 h-6 text-white" />}
                                {battle.type === "debate" && <MessageCircle className="w-6 h-6 text-white" />}
                                {battle.type === "collaboration" && <Users className="w-6 h-6 text-white" />}
                              </div>
                              <div>
                                <CardTitle className="text-lg font-bold text-foreground group-hover:text-rose-500 transition-colors">
                                  {battle.title}
                                </CardTitle>
                                <p className="text-sm text-muted-foreground">{battle.subject}</p>
                              </div>
                            </div>
                            <Badge className={`${getDifficultyColor(battle.difficulty)} font-semibold`}>
                              {battle.difficulty}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="relative space-y-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <Avatar className="w-8 h-8 ring-2 ring-rose-500/30">
                                <AvatarImage src={battle.creator.avatar} />
                                <AvatarFallback className="bg-gradient-to-r from-rose-500 to-pink-500 text-white text-xs">
                                  {battle.creator.name[0]}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="text-sm font-medium">{battle.creator.name}</p>
                                <p className="text-xs text-muted-foreground">Level {battle.creator.level}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="flex items-center space-x-1 text-yellow-500">
                                <Trophy className="w-4 h-4" />
                                <span className="text-sm font-bold">{battle.prize} XP</span>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-3">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">Participants</span>
                              <span className="font-semibold">{battle.participants}/{battle.maxParticipants}</span>
                            </div>
                            <Progress 
                              value={(battle.participants / battle.maxParticipants) * 100} 
                              className="h-2 bg-muted/30"
                            />
                            
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">Time remaining</span>
                              <span className="font-semibold text-rose-500">
                                {Math.floor(battle.timeRemaining / 60)}:{(battle.timeRemaining % 60).toString().padStart(2, '0')}
                              </span>
                            </div>
                          </div>

                          <Button
                            onClick={() => joinBattle(battle)}
                            className="w-full bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white shadow-lg group-hover:shadow-xl transition-all duration-300"
                            disabled={battle.participants >= battle.maxParticipants}
                          >
                            {battle.status === "waiting" && <Play className="w-4 h-4 mr-2" />}
                            {battle.status === "active" && <Flame className="w-4 h-4 mr-2" />}
                            {battle.status === "waiting" ? "Join Battle" : "Battle Active"}
                          </Button>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </TabsContent>

            {/* Live Rooms Tab */}
            <TabsContent value="rooms" className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {MOCK_ROOMS.map((room, index) => (
                    <motion.div
                      key={room.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: index * 0.1 }}
                    >
                      <Card className="group relative overflow-hidden bg-card/80 backdrop-blur-xl border-border/50 hover:shadow-2xl hover:shadow-purple-500/20 transition-all duration-500 hover:scale-[1.02]">
                        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                        <CardHeader className="relative">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center space-x-3">
                              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-2xl flex items-center justify-center shadow-lg">
                                <Video className="w-6 h-6 text-white" />
                              </div>
                              <div>
                                <CardTitle className="text-lg font-bold text-foreground group-hover:text-purple-500 transition-colors">
                                  {room.name}
                                </CardTitle>
                                <p className="text-sm text-muted-foreground">{room.subject}</p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              {room.hasVideo && <Video className="w-4 h-4 text-green-500" />}
                              {room.hasWhiteboard && <Monitor className="w-4 h-4 text-blue-500" />}
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="relative space-y-4">
                          <p className="text-sm text-muted-foreground">{room.description}</p>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <Avatar className="w-8 h-8 ring-2 ring-purple-500/30">
                                <AvatarImage src={room.creator.avatar} />
                                <AvatarFallback className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white text-xs">
                                  {room.creator.name[0]}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="text-sm font-medium">{room.creator.name}</p>
                                <p className="text-xs text-muted-foreground">Host</p>
                              </div>
                            </div>
                            <Badge className={getDifficultyColor(room.difficulty)}>
                              {room.difficulty}
                            </Badge>
                          </div>

                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Participants</span>
                            <span className="font-semibold">{room.participants}/{room.maxParticipants}</span>
                          </div>
                          
                          <Progress 
                            value={(room.participants / room.maxParticipants) * 100} 
                            className="h-2 bg-muted/30"
                          />

                          <div className="flex gap-2">
                            <Button
                              onClick={() => joinRoom(room)}
                              className="flex-1 bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white shadow-lg group-hover:shadow-xl transition-all duration-300"
                              disabled={room.participants >= room.maxParticipants || !jitsiLoaded}
                            >
                              <Video className="w-4 h-4 mr-2" />
                              {!jitsiLoaded ? 'Loading...' : 'Join Room'}
                            </Button>
                            <Button 
                              variant="outline" 
                              onClick={() => {
                                setCurrentRoomId(room.id);
                                setShowQuantumWhiteboard(true);
                              }}
                              className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border-cyan-500/30 hover:bg-gradient-to-r hover:from-cyan-500/20 hover:to-blue-500/20"
                            >
                              <Zap className="h-4 w-4 mr-2" />
                              Quantum Board
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </TabsContent>

            {/* Study Buddies Tab */}
            <TabsContent value="buddies" className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {MOCK_BUDDIES.map((buddy, index) => (
                    <motion.div
                      key={buddy.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: index * 0.1 }}
                    >
                      <Card className="group relative overflow-hidden bg-card/80 backdrop-blur-xl border-border/50 hover:shadow-2xl hover:shadow-cyan-500/20 transition-all duration-500 hover:scale-[1.02]">
                        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                        <CardHeader className="relative">
                          <div className="flex items-center space-x-4">
                            <div className="relative">
                              <Avatar className="w-16 h-16 ring-4 ring-cyan-500/30 shadow-lg">
                                <AvatarImage src={buddy.avatar} />
                                <AvatarFallback className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-lg font-bold">
                                  {buddy.name[0]}
                                </AvatarFallback>
                              </Avatar>
                              <div className={`absolute -bottom-1 -right-1 w-5 h-5 ${getStatusColor(buddy.status)} rounded-full border-2 border-background shadow-lg`}></div>
                            </div>
                            <div className="flex-1">
                              <CardTitle className="text-lg font-bold text-foreground group-hover:text-cyan-500 transition-colors">
                                {buddy.name}
                              </CardTitle>
                              <p className="text-sm text-muted-foreground capitalize">{buddy.status} • Level {buddy.level}</p>
                              <div className="flex items-center space-x-2 mt-1">
                                <div className="flex items-center space-x-1">
                                  <Flame className="w-4 h-4 text-orange-500" />
                                  <span className="text-sm font-semibold text-orange-500">{buddy.studyStreak}</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                  <Heart className="w-4 h-4 text-rose-500" />
                                  <span className="text-sm font-semibold text-rose-500">{buddy.matchPercentage}%</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="relative space-y-4">
                          <div>
                            <p className="text-sm font-medium text-muted-foreground mb-2">Subjects</p>
                            <div className="flex flex-wrap gap-1">
                              {buddy.subjects.map((subject) => (
                                <Badge key={subject} variant="secondary" className="text-xs">
                                  {subject}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          
                          <div>
                            <p className="text-sm font-medium text-muted-foreground mb-2">Common Goals</p>
                            <div className="flex flex-wrap gap-1">
                              {buddy.commonGoals.map((goal) => (
                                <Badge key={goal} className="text-xs bg-cyan-500/10 text-cyan-600 border-cyan-500/20">
                                  {goal}
                                </Badge>
                              ))}
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Timezone</span>
                            <span className="font-semibold">{buddy.timezone}</span>
                          </div>

                          <Button
                            onClick={() => sendBuddyRequest(buddy)}
                            className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white shadow-lg group-hover:shadow-xl transition-all duration-300"
                          >
                            <Users className="w-4 h-4 mr-2" />
                            Send Buddy Request
                          </Button>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </TabsContent>

            {/* Leaderboard Tab */}
            <TabsContent value="leaderboard" className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-center p-12"
              >
                <Trophy className="w-24 h-24 text-yellow-500 mx-auto mb-6" />
                <h3 className="text-3xl font-bold text-foreground mb-4">Global Leaderboard</h3>
                <p className="text-xl text-muted-foreground mb-8">
                  Compete with learners worldwide and climb the ranks!
                </p>
                <Badge className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-6 py-3 text-lg font-semibold shadow-lg">
                  🚀 Coming Very Soon!
                </Badge>
              </motion.div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Quantum Whiteboard */}
        {showQuantumWhiteboard && (
          <div className="fixed inset-0 z-50 bg-background">
            <div className="absolute top-4 right-4 z-10">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowQuantumWhiteboard(false);
                  setCurrentRoomId(null);
                }}
              >
                Close Whiteboard
              </Button>
            </div>
            <QuantumWhiteboard roomId={currentRoomId || ''} />
          </div>
        )}

        {/* Jitsi Meeting Room Modal */}
        <Dialog open={showJitsiRoom} onOpenChange={setShowJitsiRoom}>
          <DialogContent 
            className="max-w-6xl w-full h-[80vh] p-0 bg-black border-0"
            aria-describedby="jitsi-room-description"
          >
            <DialogHeader className="absolute top-4 left-4 z-50 bg-black/80 backdrop-blur-sm rounded-lg p-3">
              <DialogTitle className="text-white flex items-center gap-2">
                {currentRoom?.name || "Study Room"}
                <Button 
                  variant="outline" 
                  size="sm"
                  className="ml-auto bg-cyan-500/10 border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20"
                  onClick={() => {
                    if (currentRoom) {
                      setCurrentRoomId(currentRoom.id);
                      setShowQuantumWhiteboard(true);
                    }
                  }}
                >
                  <Zap className="h-4 w-4 mr-2" />
                  Open Quantum Board
                </Button>
              </DialogTitle>
              <p id="jitsi-room-description" className="text-sm text-gray-300 mt-1">
                Video conference room for collaborative studying
              </p>
              <Button
                onClick={leaveRoom}
                variant="destructive"
                size="sm"
                className="mt-2"
              >
                <Phone className="w-4 h-4 mr-2" />
                Leave Room
              </Button>
            </DialogHeader>
            {jitsiError ? (
              <div className="flex items-center justify-center h-full text-white bg-gray-900">
                <div className="text-center">
                  <p className="text-lg mb-4">Failed to load video conference</p>
                  <Button onClick={() => window.location.reload()} variant="outline">
                    Refresh Page
                  </Button>
                </div>
              </div>
            ) : (
              <div ref={jitsiContainerRef} className="w-full h-full rounded-lg" />
            )}
          </DialogContent>
        </Dialog>
      </div>
    );
  }