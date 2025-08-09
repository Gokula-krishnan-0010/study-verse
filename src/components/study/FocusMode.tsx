import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Settings, 
  Timer, 
  Coffee, 
  Target,
  Brain,
  Waves,
  Cloud,
  Zap,
  Moon,
  Sun,
  Music,
  TreePine,
  Droplets,
  Wind,
  Flame,
  MoreHorizontal,
  Mountain,
  Car,
  Plane,
  Bird,
  Home,
  CloudRain,
  Snowflake,
  Sunrise,
  Sunset,
  Headphones,
  Radio,
  Heart,
  Leaf,
  Fish,
  Sparkles,
  Bolt
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAmbientAudio } from "@/hooks/useAmbientAudio";

interface FocusSession {
  id: string;
  duration: number;
  technique: string;
  status: 'active' | 'paused' | 'completed';
  started_at: Date;
  ambient_sound?: string;
  goal?: string;
}

interface AmbientSound {
  id: string;
  name: string;
  icon: any;
  url: string;
  description: string;
  color: string;
  category: string;
  visualizer?: string;
}

interface SoundMix {
  id: string;
  name: string;
  sounds: { soundId: string; volume: number }[];
  description: string;
}

const focusTechniques = [
  { 
    id: 'pomodoro', 
    name: 'Pomodoro (25min)', 
    duration: 25, 
    breakDuration: 5,
    description: 'Classic 25-minute focus sessions with 5-minute breaks',
    color: 'bg-red-500'
  },
  { 
    id: 'deep-work', 
    name: 'Deep Work (90min)', 
    duration: 90, 
    breakDuration: 15,
    description: 'Extended focus sessions for complex tasks',
    color: 'bg-blue-500'
  },
  { 
    id: 'ultradian', 
    name: 'Ultradian (120min)', 
    duration: 120, 
    breakDuration: 20,
    description: 'Natural 2-hour focus cycles matching your body rhythm',
    color: 'bg-purple-500'
  },
  { 
    id: 'custom', 
    name: 'Custom', 
    duration: 30, 
    breakDuration: 10,
    description: 'Set your own focus and break durations',
    color: 'bg-green-500'
  }
];

// Curated melodious and calm sounds perfect for deep focus
const ambientSounds: AmbientSound[] = [
  // Silence
  { id: 'none', name: 'Silent', icon: VolumeX, url: '', description: 'Pure silence for maximum focus', color: 'bg-gray-500', category: 'silence', visualizer: 'none' },
  
  // Gentle Nature Sounds
  { id: 'rain-gentle', name: 'Gentle Rain', icon: Cloud, url: 'rain-gentle', description: 'Soft rainfall for peaceful focus', color: 'bg-blue-400', category: 'nature', visualizer: 'rain' },
  { id: 'forest-birds', name: 'Forest Birds', icon: TreePine, url: 'forest-birds', description: 'Peaceful forest with distant birds', color: 'bg-green-500', category: 'nature', visualizer: 'forest' },
  { id: 'ocean-waves', name: 'Ocean Waves', icon: Waves, url: 'ocean-waves', description: 'Rhythmic ocean waves', color: 'bg-cyan-500', category: 'nature', visualizer: 'ocean' },
  { id: 'wind-leaves', name: 'Wind in Leaves', icon: Leaf, url: 'wind-leaves', description: 'Gentle breeze through trees', color: 'bg-green-400', category: 'nature', visualizer: 'wind' },
  
  // Melodious Tones
  { id: 'tibetan-bowls', name: 'Tibetan Bowls', icon: Music, url: 'tibetan-bowls', description: 'Resonant singing bowls for meditation', color: 'bg-amber-500', category: 'melodic', visualizer: 'bowls' },
  { id: 'piano-ambient', name: 'Ambient Piano', icon: Music, url: 'piano-ambient', description: 'Soft ambient piano notes', color: 'bg-purple-500', category: 'melodic', visualizer: 'piano' },
  { id: 'water-drops', name: 'Water Drops', icon: Droplets, url: 'water-drops', description: 'Gentle water droplets', color: 'bg-blue-300', category: 'nature', visualizer: 'drops' },
  { id: 'crystal-chimes', name: 'Crystal Chimes', icon: Sparkles, url: 'crystal-chimes', description: 'Ethereal crystal wind chimes', color: 'bg-indigo-400', category: 'melodic', visualizer: 'chimes' },
  
  // Focus-Enhancing Frequencies
  { id: 'brown-noise', name: 'Brown Noise', icon: Waves, url: 'brown-noise', description: 'Deep, warm noise for concentration', color: 'bg-amber-700', category: 'focus', visualizer: 'wave' },
  { id: 'pink-noise', name: 'Pink Noise', icon: Waves, url: 'pink-noise', description: 'Balanced noise for mental clarity', color: 'bg-pink-400', category: 'focus', visualizer: 'wave' },
  { id: 'alpha-waves', name: 'Alpha Waves', icon: Brain, url: 'alpha-waves', description: '8-12Hz frequencies for relaxed focus', color: 'bg-violet-500', category: 'focus', visualizer: 'brain' },
  { id: 'theta-waves', name: 'Theta Waves', icon: Brain, url: 'theta-waves', description: '4-8Hz for deep concentration', color: 'bg-indigo-600', category: 'focus', visualizer: 'brain' },
  
  // Ambient Melodies
  { id: 'space-ambient', name: 'Space Ambient', icon: Sparkles, url: 'space-ambient', description: 'Cosmic ambient soundscape', color: 'bg-slate-800', category: 'ambient', visualizer: 'space' },
  { id: 'soft-humming', name: 'Soft Humming', icon: Music, url: 'soft-humming', description: 'Gentle harmonic humming', color: 'bg-rose-400', category: 'melodic', visualizer: 'hum' }
];

const soundCategories = [
  { id: 'all', name: 'All Sounds', icon: Music },
  { id: 'nature', name: 'Nature', icon: TreePine },
  { id: 'melodic', name: 'Melodic', icon: Music },
  { id: 'focus', name: 'Focus', icon: Brain },
  { id: 'ambient', name: 'Ambient', icon: Sparkles },
  { id: 'silence', name: 'Silence', icon: VolumeX }
];

const predefinedMixes: SoundMix[] = [
  {
    id: 'nature-harmony',
    name: 'Nature Harmony',
    description: 'Forest birds with gentle rain for peaceful focus',
    sounds: [
      { soundId: 'forest-birds', volume: 70 },
      { soundId: 'rain-gentle', volume: 30 }
    ]
  },
  {
    id: 'meditation-mix',
    name: 'Meditation Mix',
    description: 'Tibetan bowls with soft humming for deep meditation',
    sounds: [
      { soundId: 'tibetan-bowls', volume: 60 },
      { soundId: 'soft-humming', volume: 40 }
    ]
  },
  {
    id: 'focus-flow',
    name: 'Focus Flow',
    description: 'Brown noise with water drops for concentration',
    sounds: [
      { soundId: 'brown-noise', volume: 50 },
      { soundId: 'water-drops', volume: 30 }
    ]
  },
  {
    id: 'cosmic-calm',
    name: 'Cosmic Calm',
    description: 'Space ambient with crystal chimes for creative work',
    sounds: [
      { soundId: 'space-ambient', volume: 65 },
      { soundId: 'crystal-chimes', volume: 35 }
    ]
  }
];

const motivationalMessages = [
  "You're in the zone! Keep going! 🔥",
  "Great focus! Your brain is working at peak performance 🧠",
  "You're building incredible concentration skills! 💪",
  "This session is making you stronger! 🚀",
  "Excellence is a habit. You're forming it right now! ⭐",
  "Deep work in progress. Your future self will thank you! 🎯",
  "Flow state activated! You're unstoppable! ⚡",
  "Every second counts. You're making progress! 📈",
  "Distractions are temporary. Your focus is powerful! 🛡️",
  "You're training your mind like an athlete! 🏆"
];

export default function FocusMode() {
  const [currentSession, setCurrentSession] = useState<FocusSession | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [selectedTechnique, setSelectedTechnique] = useState(focusTechniques[0]);
  const [selectedSounds, setSelectedSounds] = useState<{ [key: string]: number }>({});
  const [masterVolume, setMasterVolume] = useState([70]);
  const [customDuration, setCustomDuration] = useState([25]);
  const [customBreak, setCustomBreak] = useState([5]);
  const [isBreak, setIsBreak] = useState(false);
  const [completedCycles, setCompletedCycles] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [distractionCount, setDistractionCount] = useState(0);
  const [currentMessage, setCurrentMessage] = useState(0);
  const [showMotivation, setShowMotivation] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedMix, setSelectedMix] = useState<string | null>(null);
  const [visualizerEnabled, setVisualizerEnabled] = useState(true);
  const [breathingGuide, setBreathingGuide] = useState(false);
  const [autoBreak, setAutoBreak] = useState(true);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const breathingRef = useRef<NodeJS.Timeout | null>(null);
  const { getSound, cleanup } = useAmbientAudio();
  const activeSoundsRef = useRef<Map<string, any>>(new Map());

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      cleanup();
      activeSoundsRef.current.clear();
    };
  }, [cleanup]);

  // Motivational messages
  useEffect(() => {
    const messageInterval = setInterval(() => {
      if (isActive && !isBreak) {
        setCurrentMessage((prev) => (prev + 1) % motivationalMessages.length);
        setShowMotivation(true);
        setTimeout(() => setShowMotivation(false), 4000);
      }
    }, 180000); // Every 3 minutes

    return () => clearInterval(messageInterval);
  }, [isActive, isBreak]);

  // Timer logic
  useEffect(() => {
    if (isActive && timeRemaining > 0) {
      timerRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isActive, timeRemaining]);

  // Enhanced audio management with Web Audio API
  useEffect(() => {
    const handleSounds = async () => {
      try {
        // Stop removed sounds
        activeSoundsRef.current.forEach((sound, soundId) => {
          if (!selectedSounds[soundId]) {
            sound.stop();
            activeSoundsRef.current.delete(soundId);
          }
        });

        // Start/update active sounds
        for (const [soundId, volume] of Object.entries(selectedSounds)) {
          if (volume > 0 && isActive && soundId !== 'none') {
            const soundType = ambientSounds.find(s => s.id === soundId)?.url || soundId;
            
            if (!activeSoundsRef.current.has(soundId)) {
              const sound = getSound(soundId, soundType);
              activeSoundsRef.current.set(soundId, sound);
              sound.start();
            }
            
            const sound = activeSoundsRef.current.get(soundId);
            if (sound) {
              const finalVolume = (volume / 100) * (masterVolume[0] / 100);
              sound.setVolume(finalVolume * 100);
            }
          }
        }

        // Stop all sounds if not active
        if (!isActive) {
          activeSoundsRef.current.forEach(sound => sound.stop());
          activeSoundsRef.current.clear();
        }
      } catch (error) {
        console.error('Audio management error:', error);
        toast.error('Audio playback error. Please try again.');
      }
    };

    handleSounds();
  }, [selectedSounds, isActive, masterVolume, getSound]);

  const startSession = () => {
    const duration = selectedTechnique.id === 'custom' ? customDuration[0] : selectedTechnique.duration;
    
    const session: FocusSession = {
      id: Date.now().toString(),
      duration: duration * 60,
      technique: selectedTechnique.name,
      status: 'active',
      started_at: new Date(),
      ambient_sound: Object.keys(selectedSounds).join(', '),
    };

    setCurrentSession(session);
    setTimeRemaining(duration * 60);
    setIsActive(true);
    setIsBreak(false);
    
    toast.success(`${selectedTechnique.name} session started! 🎯`);
    
    // Show motivational message after 30 seconds
    setTimeout(() => {
      setShowMotivation(true);
      setTimeout(() => setShowMotivation(false), 4000);
    }, 30000);
  };

  const pauseSession = () => {
    setIsActive(false);
    if (currentSession) {
      setCurrentSession({ ...currentSession, status: 'paused' });
    }
    toast.info("Session paused ⏸️");
  };

  const resumeSession = () => {
    setIsActive(true);
    if (currentSession) {
      setCurrentSession({ ...currentSession, status: 'active' });
    }
    toast.success("Session resumed! 🚀");
  };

  const stopSession = () => {
    setIsActive(false);
    setCurrentSession(null);
    setTimeRemaining(0);
    setIsBreak(false);
    setCompletedCycles(0);
    setDistractionCount(0);
    
    // Stop all active sounds
    activeSoundsRef.current.forEach(sound => sound.stop());
    activeSoundsRef.current.clear();
    
    toast.info("Session stopped");
  };

  const handleTimerComplete = async () => {
    setIsActive(false);
    
    if (!isBreak) {
      // Focus session completed
      setCompletedCycles(prev => prev + 1);
      
      // Save session to database
      try {
        const { data: user } = await supabase.auth.getUser();
        if (user?.user && currentSession) {
          await supabase.from('focus_sessions').insert({
            user_id: user.user.id,
            duration_minutes: Math.round(currentSession.duration / 60),
            focus_score: Math.max(1, 10 - (distractionCount * 0.5)),
            distraction_count: distractionCount,
            environment_type: currentSession.ambient_sound,
            start_time: currentSession.started_at.toISOString(),
            end_time: new Date().toISOString()
          });
        }
      } catch (error) {
        console.error('Error saving focus session:', error);
      }
      
      toast.success("🎉 Focus session complete! Time for a break!");
      
      if (autoBreak) {
        // Start break
        const breakDuration = selectedTechnique.id === 'custom' ? customBreak[0] : selectedTechnique.breakDuration;
        setTimeRemaining(breakDuration * 60);
        setIsBreak(true);
        setIsActive(true);
      }
      
    } else {
      // Break completed
      toast.success("Break's over! Ready for another focus session?");
      setIsBreak(false);
      setCurrentSession(null);
      setTimeRemaining(0);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = () => {
    if (!currentSession) return 0;
    const totalDuration = isBreak 
      ? (selectedTechnique.id === 'custom' ? customBreak[0] : selectedTechnique.breakDuration) * 60
      : currentSession.duration;
    return ((totalDuration - timeRemaining) / totalDuration) * 100;
  };

  const addDistraction = () => {
    setDistractionCount(prev => prev + 1);
    toast.warning("Distraction noted. Try to refocus! 🎯");
  };

  const toggleSound = (soundId: string) => {
    // Handle audio context user interaction requirement
    const handleSoundToggle = async () => {
      try {
        // Resume audio context if needed
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        if (audioContext.state === 'suspended') {
          await audioContext.resume();
        }
        
        setSelectedSounds(prev => {
          const newSounds = { ...prev };
          if (newSounds[soundId]) {
            delete newSounds[soundId];
          } else {
            newSounds[soundId] = 50;
          }
          return newSounds;
        });
        
        // Show success message for first sound
        if (!Object.keys(selectedSounds).length) {
          toast.success("Audio enabled! Sounds will play when session starts");
        }
      } catch (error) {
        console.error('Audio initialization error:', error);
        toast.error("Audio not supported on this device");
      }
    };

    handleSoundToggle();
  };

  const updateSoundVolume = (soundId: string, volume: number) => {
    setSelectedSounds(prev => ({
      ...prev,
      [soundId]: volume
    }));
  };

  const applyMix = (mix: SoundMix) => {
    const newSounds: { [key: string]: number } = {};
    mix.sounds.forEach(({ soundId, volume }) => {
      newSounds[soundId] = volume;
    });
    setSelectedSounds(newSounds);
    setSelectedMix(mix.id);
    toast.success(`Applied ${mix.name} mix! 🎵`);
  };

  const filteredSounds = selectedCategory === 'all' 
    ? ambientSounds 
    : ambientSounds.filter(sound => sound.category === selectedCategory);

  const activeSoundCount = Object.keys(selectedSounds).length;

  return (
    <div className="min-h-screen p-4 space-y-6 relative">
      {/* Background Visualizer */}
      {visualizerEnabled && isActive && (
        <div className="fixed inset-0 pointer-events-none z-0 opacity-20">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-secondary/20 to-accent/30 animate-pulse" />
          {Object.keys(selectedSounds).map(soundId => (
            <div
              key={soundId}
              className={`absolute rounded-full animate-ping ${
                ambientSounds.find(s => s.id === soundId)?.color || 'bg-primary'
              }`}
              style={{
                left: `${Math.random() * 80 + 10}%`,
                top: `${Math.random() * 80 + 10}%`,
                width: `${Math.random() * 100 + 50}px`,
                height: `${Math.random() * 100 + 50}px`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${3 + Math.random() * 4}s`
              }}
            />
          ))}
        </div>
      )}

      {/* Motivational Overlay */}
      <AnimatePresence>
        {showMotivation && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -50 }}
            className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
          >
            <div className="bg-gradient-primary text-white px-12 py-6 rounded-3xl shadow-glow backdrop-blur-xl border border-white/20 max-w-md text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2 }}
                className="w-16 h-16 mx-auto mb-4 bg-white/20 rounded-full flex items-center justify-center"
              >
                <Heart className="w-8 h-8 text-white animate-pulse" />
              </motion.div>
              <p className="text-xl font-semibold">
                {motivationalMessages[currentMessage]}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Timer Card */}
      <Card className={`card-glass mx-auto max-w-4xl transition-all duration-1000 relative z-10 ${
        isActive ? (isBreak ? 'ring-4 ring-green-500/50 shadow-green-500/20' : 'ring-4 ring-primary/50 shadow-primary/20') : ''
      }`}>
        <CardHeader className="text-center pb-4">
          <CardTitle className="flex items-center justify-center gap-3 text-3xl">
            {isBreak ? (
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Coffee className="w-8 h-8 text-green-500" />
              </motion.div>
            ) : (
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Brain className="w-8 h-8 text-primary" />
              </motion.div>
            )}
            {isBreak ? 'Break Time' : 'Deep Focus'}
          </CardTitle>
          <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
            <Badge className={`${selectedTechnique.color} text-white text-sm px-4 py-1`}>
              {selectedTechnique.name}
            </Badge>
            {activeSoundCount > 0 && (
              <Badge className="bg-gradient-primary text-white text-sm px-4 py-1">
                <Music className="w-3 h-3 mr-1" />
                {activeSoundCount} sound{activeSoundCount > 1 ? 's' : ''}
              </Badge>
            )}
            {completedCycles > 0 && (
              <Badge className="bg-gradient-accent text-white text-sm px-4 py-1">
                <Target className="w-3 h-3 mr-1" />
                {completedCycles} cycle{completedCycles > 1 ? 's' : ''}
              </Badge>
            )}
          </div>
        </CardHeader>
        
        <CardContent className="space-y-8">
          {/* Timer Display */}
          <div className="text-center">
            <motion.div
              key={timeRemaining}
              initial={{ scale: 1.05, opacity: 0.8 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
              className={`text-9xl font-bold font-mono tracking-wider ${
                isBreak ? 'text-green-500' : 'text-primary'
              } drop-shadow-2xl`}
            >
              {formatTime(timeRemaining)}
            </motion.div>
            
            {/* Enhanced Progress Ring */}
            <div className="mt-8 relative w-48 h-48 mx-auto">
              <svg className="w-48 h-48 transform -rotate-90" viewBox="0 0 192 192">
                {/* Background circle */}
                <circle
                  cx="96"
                  cy="96"
                  r="80"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="12"
                  fill="none"
                />
                {/* Progress circle */}
                <circle
                  cx="96"
                  cy="96"
                  r="80"
                  stroke={isBreak ? "#10b981" : "url(#gradient)"}
                  strokeWidth="12"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={502.65}
                  strokeDashoffset={502.65 * (1 - getProgressPercentage() / 100)}
                  className="transition-all duration-1000 ease-out filter drop-shadow-lg"
                />
                {/* Gradient definition */}
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="hsl(var(--primary))" />
                    <stop offset="100%" stopColor="hsl(var(--accent))" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold">
                  {Math.round(getProgressPercentage())}%
                </span>
                <span className="text-sm text-muted-foreground mt-1">
                  {isBreak ? 'Break' : 'Focus'}
                </span>
              </div>
              
              {/* Floating elements around the ring */}
              {isActive && (
                <>
                  <motion.div
                    animate={{ 
                      rotate: 360,
                      scale: [1, 1.2, 1]
                    }}
                    transition={{ 
                      rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                      scale: { duration: 2, repeat: Infinity }
                    }}
                    className="absolute -top-4 left-1/2 transform -translate-x-1/2"
                  >
                    <Sparkles className="w-6 h-6 text-primary" />
                  </motion.div>
                  <motion.div
                    animate={{ 
                      rotate: -360,
                      scale: [1, 1.3, 1]
                    }}
                    transition={{ 
                      rotate: { duration: 25, repeat: Infinity, ease: "linear" },
                      scale: { duration: 3, repeat: Infinity }
                    }}
                    className="absolute bottom-0 right-4"
                  >
                    <Zap className="w-5 h-5 text-accent" />
                  </motion.div>
                </>
              )}
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap justify-center gap-4">
            {!currentSession ? (
              <Button
                onClick={startSession}
                size="lg"
                disabled={activeSoundCount === 0 && selectedCategory !== 'silence'}
                className="bg-gradient-primary hover:shadow-glow text-lg px-10 py-4 h-auto"
              >
                <Play className="w-6 h-6 mr-3" />
                Start Deep Focus
              </Button>
            ) : (
              <>
                {isActive ? (
                  <Button onClick={pauseSession} size="lg" variant="outline" className="px-8 py-4 h-auto">
                    <Pause className="w-5 h-5 mr-2" />
                    Pause
                  </Button>
                ) : (
                  <Button onClick={resumeSession} size="lg" className="bg-gradient-primary px-8 py-4 h-auto">
                    <Play className="w-5 h-5 mr-2" />
                    Resume
                  </Button>
                )}
                
                <Button onClick={stopSession} size="lg" variant="destructive" className="px-8 py-4 h-auto">
                  <RotateCcw className="w-5 h-5 mr-2" />
                  Stop
                </Button>
                
                {isActive && !isBreak && (
                  <Button onClick={addDistraction} size="lg" variant="outline" className="px-8 py-4 h-auto">
                    <Zap className="w-5 h-5 mr-2" />
                    Distraction
                  </Button>
                )}
              </>
            )}
          </div>

          {/* Session Stats */}
          {currentSession && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-8 p-6 bg-white/5 rounded-2xl border border-white/10"
            >
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-1">{completedCycles}</div>
                <div className="text-sm text-muted-foreground">Cycles</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-yellow-500 mb-1">{distractionCount}</div>
                <div className="text-sm text-muted-foreground">Distractions</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-green-500 mb-1">
                  {Math.max(1, Math.round((10 - (distractionCount * 0.5)) * 10) / 10)}
                </div>
                <div className="text-sm text-muted-foreground">Focus Score</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-accent mb-1">
                  {Math.round((currentSession.duration - timeRemaining) / 60)}m
                </div>
                <div className="text-sm text-muted-foreground">Elapsed</div>
              </div>
            </motion.div>
          )}
        </CardContent>
      </Card>

      {/* Enhanced Ambient Sounds Control */}
      <Card className="card-glass max-w-6xl mx-auto relative z-10">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Headphones className="w-6 h-6" />
            Ambient Sound Studio
            <Badge className="ml-auto">
              {activeSoundCount} active
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <Tabs defaultValue="sounds" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="sounds">Sound Library</TabsTrigger>
              <TabsTrigger value="mixes">Preset Mixes</TabsTrigger>
              <TabsTrigger value="settings">Audio Settings</TabsTrigger>
            </TabsList>
            
            <TabsContent value="sounds" className="space-y-6">
              {/* Category Filter */}
              <div className="flex flex-wrap gap-2">
                {soundCategories.map((category) => (
                  <Button
                    key={category.id}
                    variant={selectedCategory === category.id ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedCategory(category.id)}
                    className="flex items-center gap-2"
                  >
                    <category.icon className="w-4 h-4" />
                    {category.name}
                  </Button>
                ))}
              </div>

              {/* Sound Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredSounds.map((sound) => {
                  const isActive = selectedSounds[sound.id] !== undefined;
                  const volume = selectedSounds[sound.id] || 0;
                  
                  return (
                    <motion.div
                      key={sound.id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className={`relative overflow-hidden rounded-xl border-2 transition-all duration-300 ${
                        isActive 
                          ? `border-primary/50 ${sound.color}/20 shadow-lg` 
                          : 'border-white/10 hover:border-white/30'
                      }`}
                    >
                      <Button
                        variant="ghost"
                        className="w-full h-full p-6 flex flex-col items-center gap-3 hover:bg-white/5"
                        onClick={() => toggleSound(sound.id)}
                      >
                        <div className={`p-4 rounded-full transition-all ${
                          isActive ? sound.color : 'bg-white/10'
                        }`}>
                          <sound.icon className={`w-6 h-6 ${
                            isActive ? 'text-white' : 'text-muted-foreground'
                          }`} />
                        </div>
                        <div className="text-center">
                          <div className="font-medium">{sound.name}</div>
                          <div className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            {sound.description}
                          </div>
                        </div>
                      </Button>
                      
                      {/* Volume Control */}
                      {isActive && (
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="absolute bottom-0 left-0 right-0 p-3 bg-black/50 backdrop-blur-sm"
                        >
                          <div className="flex items-center gap-2">
                            <VolumeX className="w-4 h-4 text-white" />
                            <Slider
                              value={[volume]}
                              onValueChange={([value]) => updateSoundVolume(sound.id, value)}
                              max={100}
                              step={1}
                              className="flex-1"
                            />
                            <Volume2 className="w-4 h-4 text-white" />
                          </div>
                          <div className="text-center text-xs text-white mt-1">
                            {volume}%
                          </div>
                        </motion.div>
                      )}
                      
                      {/* Active indicator */}
                      {isActive && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute top-2 right-2 w-3 h-3 bg-green-500 rounded-full animate-pulse"
                        />
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </TabsContent>
            
            <TabsContent value="mixes" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {predefinedMixes.map((mix) => (
                  <Card key={mix.id} className="glass hover:bg-white/10 transition-all cursor-pointer">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="font-semibold text-lg">{mix.name}</h3>
                          <p className="text-sm text-muted-foreground mt-1">{mix.description}</p>
                        </div>
                        <Button
                          onClick={() => applyMix(mix)}
                          variant={selectedMix === mix.id ? "default" : "outline"}
                          size="sm"
                        >
                          {selectedMix === mix.id ? 'Active' : 'Apply'}
                        </Button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {mix.sounds.map(({ soundId, volume }) => {
                          const sound = ambientSounds.find(s => s.id === soundId);
                          return sound ? (
                            <Badge key={soundId} className={`${sound.color} text-white`}>
                              <sound.icon className="w-3 h-3 mr-1" />
                              {sound.name} ({volume}%)
                            </Badge>
                          ) : null;
                        })}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
            
            <TabsContent value="settings" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <Label className="text-base font-medium">Master Volume</Label>
                    <div className="mt-3 flex items-center gap-4">
                      <VolumeX className="w-5 h-5 text-muted-foreground" />
                      <Slider
                        value={masterVolume}
                        onValueChange={setMasterVolume}
                        max={100}
                        step={1}
                        className="flex-1"
                      />
                      <Volume2 className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div className="text-center text-sm text-muted-foreground mt-2">
                      {masterVolume[0]}%
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-base font-medium">Visual Effects</Label>
                      <Switch
                        checked={visualizerEnabled}
                        onCheckedChange={setVisualizerEnabled}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-base font-medium">Auto Break</Label>
                      <Switch
                        checked={autoBreak}
                        onCheckedChange={setAutoBreak}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-base font-medium">Breathing Guide</Label>
                      <Switch
                        checked={breathingGuide}
                        onCheckedChange={setBreathingGuide}
                      />
                    </div>
                  </div>
                </div>
                
                {/* Focus Technique Settings */}
                <div className="space-y-6">
                  <div>
                    <Label className="text-base font-medium mb-3 block">Focus Technique</Label>
                    <div className="grid gap-3">
                      {focusTechniques.map((technique) => (
                        <button
                          key={technique.id}
                          onClick={() => setSelectedTechnique(technique)}
                          className={`p-4 rounded-lg border-2 text-left transition-all ${
                            selectedTechnique.id === technique.id
                              ? 'border-primary bg-primary/10'
                              : 'border-white/20 hover:border-white/40'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium">{technique.name}</span>
                            <Badge className={`${technique.color} text-white`}>
                              {technique.duration}min
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{technique.description}</p>
                        </button>
                      ))}
                    </div>
                    
                    {selectedTechnique.id === 'custom' && (
                      <div className="mt-4 space-y-4">
                        <div>
                          <Label className="text-sm">Focus Duration (minutes)</Label>
                          <div className="mt-2 flex items-center gap-4">
                            <Timer className="w-4 h-4 text-muted-foreground" />
                            <Slider
                              value={customDuration}
                              onValueChange={setCustomDuration}
                              min={1}
                              max={180}
                              step={1}
                              className="flex-1"
                            />
                            <span className="text-sm font-medium w-12">{customDuration[0]}m</span>
                          </div>
                        </div>
                        <div>
                          <Label className="text-sm">Break Duration (minutes)</Label>
                          <div className="mt-2 flex items-center gap-4">
                            <Coffee className="w-4 h-4 text-muted-foreground" />
                            <Slider
                              value={customBreak}
                              onValueChange={setCustomBreak}
                              min={1}
                              max={30}
                              step={1}
                              className="flex-1"
                            />
                            <span className="text-sm font-medium w-12">{customBreak[0]}m</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}