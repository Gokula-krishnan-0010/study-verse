import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Brain, 
  Send, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  BookOpen, 
  Target, 
  Clock, 
  TrendingUp,
  Sparkles,
  MessageSquare,
  User,
  Bot,
  Lightbulb,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Settings,
  Zap,
  Star,
  Heart,
  Bookmark,
  ArrowRight,
  Plus,
  Filter,
  Search,
  MoreVertical,
  Maximize2,
  Minimize2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  suggestions?: string[];
  actionItems?: ActionItem[];
}

interface ActionItem {
  id: string;
  text: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
}

const aiPersonalities = [
  { name: "Scholar", icon: "🎓", description: "Academic expert and research assistant" },
  { name: "Coach", icon: "💪", description: "Motivational study coach and habit tracker" },
  { name: "Zen", icon: "🧘", description: "Mindful learning and stress management" },
  { name: "Genius", icon: "🧠", description: "Problem-solving and critical thinking" }
];

const quickPrompts = [
  { text: "Help me create a study plan for this week", icon: Target, category: "Planning" },
  { text: "Explain this concept in simple terms", icon: Lightbulb, category: "Learning" },
  { text: "Give me practice questions on this topic", icon: CheckCircle2, category: "Practice" },
  { text: "How can I improve my focus?", icon: Zap, category: "Focus" },
  { text: "What's the best way to memorize this?", icon: Brain, category: "Memory" },
  { text: "Help me understand this difficult subject", icon: BookOpen, category: "Understanding" },
  { text: "Create a quiz for my upcoming exam", icon: Target, category: "Testing" },
  { text: "Motivate me to keep studying", icon: Heart, category: "Motivation" },
  { text: "Break down complex topics", icon: Settings, category: "Analysis" },
  { text: "Study techniques for better retention", icon: Star, category: "Techniques" }
];

const studyTopics = [
  { title: "Mathematics", subjects: ["Algebra", "Calculus", "Geometry", "Statistics"], color: "bg-blue-500/20" },
  { title: "Sciences", subjects: ["Physics", "Chemistry", "Biology", "Earth Science"], color: "bg-green-500/20" },
  { title: "Languages", subjects: ["English", "Spanish", "French", "Literature"], color: "bg-purple-500/20" },
  { title: "History", subjects: ["World History", "American History", "Geography"], color: "bg-orange-500/20" },
  { title: "Technology", subjects: ["Programming", "Computer Science", "Engineering"], color: "bg-cyan-500/20" }
];

export default function AIStudyBuddy() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'ai',
      content: "Hi there! I'm your AI Study Buddy. I'm here to help you learn more effectively, create study plans, answer questions, and keep you motivated. What would you like to work on today?",
      timestamp: new Date(),
      suggestions: [
        "Create a study schedule",
        "Explain a difficult concept", 
        "Get study tips",
        "Track my progress"
      ]
    }
  ]);
  
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [selectedPersonality, setSelectedPersonality] = useState(0);
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fontSize, setFontSize] = useState("medium");
  const [theme, setTheme] = useState("default");
  const [compactMode, setCompactMode] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const speechRecognition = useRef<any>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    // Initialize speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      speechRecognition.current = new SpeechRecognition();
      speechRecognition.current.continuous = false;
      speechRecognition.current.interimResults = false;
      speechRecognition.current.lang = 'en-US';

      speechRecognition.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputMessage(transcript);
        setIsListening(false);
      };

      speechRecognition.current.onerror = () => {
        setIsListening(false);
        toast.error("Speech recognition error");
      };

      speechRecognition.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  const generateAIResponse = async (userMessage: string): Promise<string> => {
    try {
      // Call OpenRouter API directly for AI tutor responses
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer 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',
          'Content-Type': 'application/json',
          'HTTP-Referer': window.location.origin,
          'X-Title': 'StudyFlow AI Tutor',
        },
        body: JSON.stringify({
          model: 'deepseek/deepseek-chat',
          messages: [
            { 
              role: 'system', 
              content: `You are ${aiPersonalities[selectedPersonality].name}, an AI study tutor. ${aiPersonalities[selectedPersonality].description}. 
              
              Provide helpful, encouraging, and educational responses. Format your responses with clear structure using line breaks and bullet points where appropriate. 
              Avoid using markdown syntax like ** or * for formatting. Use simple text formatting with line breaks and clear organization.
              Keep responses concise but comprehensive, and always be supportive and motivating.`
            },
            { role: 'user', content: userMessage }
          ],
          temperature: 0.7,
          max_tokens: 800,
        }),
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      const data = await response.json();
      const aiResponse = data.choices[0]?.message?.content;
      
      if (!aiResponse) {
        throw new Error('No response from AI');
      }

      // Clean up formatting - remove markdown syntax
      return aiResponse
        .replace(/\*\*(.*?)\*\*/g, '$1')  // Remove bold formatting
        .replace(/\*(.*?)\*/g, '$1')     // Remove italic formatting
        .replace(/#{1,6}\s/g, '')        // Remove headers
        .replace(/`(.*?)`/g, '$1')       // Remove code formatting
        .trim();
    } catch (error) {
      console.error('AI response error:', error);
      
      // Fallback responses based on message content
      const lowerMessage = userMessage.toLowerCase();
      
      if (lowerMessage.includes('study plan') || lowerMessage.includes('schedule')) {
        return "Here's a personalized study plan approach:\n\n1. Assess your goals - What subjects or topics do you need to focus on?\n2. Time blocking - Allocate specific time slots for each subject\n3. Pomodoro technique - Use 25-minute focused sessions with 5-minute breaks\n4. Regular review - Schedule weekly reviews to track progress\n5. Flexibility - Allow buffer time for unexpected challenges\n\nWould you like me to help you create a specific schedule for this week?";
      }
      
      if (lowerMessage.includes('focus') || lowerMessage.includes('concentration')) {
        return "Here are proven techniques to improve your focus:\n\nEnvironment Setup\n- Find a quiet, dedicated study space\n- Remove distractions (phone, social media)\n- Use noise-canceling headphones or white noise\n\nTime Management\n- Use the Pomodoro Technique (25 min work, 5 min break)\n- Take longer breaks every 4 cycles\n- Study during your peak energy hours\n\nMental Strategies\n- Practice mindfulness meditation\n- Set clear, specific goals for each session\n- Use active recall instead of passive reading\n\nTry implementing one technique at a time!";
      }
      
      if (lowerMessage.includes('motivat') || lowerMessage.includes('discourag')) {
        return "I understand studying can be challenging! Here's how to stay motivated:\n\nMindset Shifts\n- Focus on progress, not perfection\n- Celebrate small wins daily\n- Remember your why - your long-term goals\n\nPractical Strategies\n- Break large tasks into smaller, manageable chunks\n- Use a reward system for completed goals\n- Study with friends or join study groups\n- Track your progress visually\n\nDaily Habits\n- Start with easy wins each morning\n- Maintain a consistent sleep schedule\n- Exercise regularly for better brain function\n\nYou've got this! Every expert was once a beginner.";
      }
      
      return "I'm having trouble connecting to my full AI capabilities right now, but I'm still here to help! Could you ask me about study techniques, creating schedules, staying motivated, or any specific subject you're working on?";
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);

    try {
      const aiResponse = await generateAIResponse(inputMessage);
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: aiResponse,
        timestamp: new Date(),
        suggestions: generateSuggestions(inputMessage)
      };

      setMessages(prev => [...prev, aiMessage]);

      // Check if AI response contains action items
      const actions = extractActionItems(aiResponse);
      if (actions.length > 0) {
        setActionItems(prev => [...prev, ...actions]);
      }

      // Text-to-speech for AI response
      if (voiceEnabled && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(aiResponse);
        utterance.rate = 0.9;
        utterance.pitch = 1;
        speechSynthesis.speak(utterance);
      }

    } catch (error) {
      toast.error("Failed to get AI response");
    } finally {
      setIsLoading(false);
    }
  };

  const generateSuggestions = (userMessage: string): string[] => {
    const lowerMessage = userMessage.toLowerCase();
    
    if (lowerMessage.includes('study plan')) {
      return [
        "Create a weekly schedule",
        "Set study goals",
        "Track progress",
        "Add break reminders"
      ];
    }
    
    if (lowerMessage.includes('focus') || lowerMessage.includes('concentration')) {
      return [
        "Start a focus session",
        "Try Pomodoro technique",
        "Remove distractions",
        "Set up study environment"
      ];
    }
    
    return [
      "Ask another question",
      "Get study tips",
      "Create practice quiz",
      "Track today's progress"
    ];
  };

  const extractActionItems = (response: string): ActionItem[] => {
    const lines = response.split('\n');
    const actions: ActionItem[] = [];
    
    lines.forEach(line => {
      if (line.match(/^\d+\.\s/) || line.includes('- ')) {
        const text = line.replace(/^\d+\.\s*/, '').replace(/^- /, '').trim();
        if (text.length > 10) {
          actions.push({
            id: Date.now().toString() + Math.random(),
            text,
            completed: false,
            priority: 'medium'
          });
        }
      }
    });
    
    return actions;
  };

  const startListening = () => {
    if (speechRecognition.current) {
      setIsListening(true);
      speechRecognition.current.start();
    } else {
      toast.error("Speech recognition not supported");
    }
  };

  const stopListening = () => {
    if (speechRecognition.current) {
      speechRecognition.current.stop();
    }
    setIsListening(false);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputMessage(suggestion);
  };

  const toggleActionItem = (id: string) => {
    setActionItems(prev => 
      prev.map(item => 
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const categories = ["All", ...Array.from(new Set(quickPrompts.map(p => p.category)))];

  const filteredPrompts = quickPrompts.filter(prompt => 
    (selectedCategory === "All" || prompt.category === selectedCategory) &&
    (searchTerm === "" || prompt.text.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className={`h-screen flex flex-col ${isFullscreen ? 'fixed inset-0 z-50' : ''} bg-gradient-to-br from-background via-background/95 to-primary/5`}>
      {/* Enhanced Header */}
      <div className="flex-shrink-0">
        <div className="bg-card/80 backdrop-blur-xl border-b border-border/50 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <motion.div 
              className="flex items-center space-x-4"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-r from-primary to-primary/80 rounded-2xl flex items-center justify-center shadow-lg">
                  <Brain className="w-7 h-7 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                  AI Study Buddy
                </h1>
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-muted-foreground">
                    {aiPersonalities[selectedPersonality].icon} {aiPersonalities[selectedPersonality].name}
                  </span>
                  <Badge variant="secondary" className="text-xs">
                    {aiPersonalities[selectedPersonality].description}
                  </Badge>
                </div>
              </div>
            </motion.div>
            
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="hover:bg-accent"
              >
                <Filter className="w-4 h-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCompactMode(!compactMode)}
                className="hover:bg-accent"
              >
                <Settings className="w-4 h-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="hover:bg-accent"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => setVoiceEnabled(!voiceEnabled)}
                className={`hover:bg-accent ${voiceEnabled ? "text-primary bg-primary/10" : ""}`}
              >
                {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </Button>
              
              {/* Enhanced AI Personality Selector */}
              <div className="flex space-x-1 bg-accent/50 rounded-lg p-1">
                {aiPersonalities.map((personality, index) => (
                  <Button
                    key={index}
                    variant={selectedPersonality === index ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setSelectedPersonality(index)}
                    className={`text-sm transition-all ${
                      selectedPersonality === index 
                        ? "shadow-md" 
                        : "hover:bg-accent"
                    }`}
                  >
                    <span className="mr-1">{personality.icon}</span>
                    {personality.name}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Enhanced Sidebar */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 380, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="bg-card/50 backdrop-blur-xl border-r border-border/50 overflow-hidden"
            >
              <div className="p-4 border-b border-border/50">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-lg">Study Assistant</h3>
                  <Button variant="ghost" size="sm" onClick={() => setSidebarOpen(false)}>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
                
                {/* Search */}
                <div className="relative mb-4">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search prompts..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-background/50"
                  />
                </div>

                {/* Category Filter */}
                <div className="flex flex-wrap gap-1 mb-4">
                  {categories.map(category => (
                    <Button
                      key={category}
                      variant={selectedCategory === category ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedCategory(category)}
                      className="text-xs"
                    >
                      {category}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {/* Quick Prompts */}
                <div>
                  <h4 className="font-medium mb-3 text-sm text-muted-foreground uppercase tracking-wide">Quick Prompts</h4>
                  <div className="space-y-2">
                    {filteredPrompts.map((prompt, index) => {
                      const IconComponent = prompt.icon;
                      return (
                        <motion.div
                          key={index}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <Button
                            variant="ghost"
                            className="w-full justify-start h-auto p-3 text-left hover:bg-accent/50"
                            onClick={() => handleSuggestionClick(prompt.text)}
                          >
                            <div className="flex items-start space-x-3">
                              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                                <IconComponent className="w-4 h-4 text-primary" />
                              </div>
                              <div className="flex-1">
                                <div className="font-medium text-sm">{prompt.text}</div>
                                <div className="text-xs text-muted-foreground">{prompt.category}</div>
                              </div>
                            </div>
                          </Button>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                {/* Study Topics */}
                <div>
                  <h4 className="font-medium mb-3 text-sm text-muted-foreground uppercase tracking-wide">Study Topics</h4>
                  <div className="space-y-3">
                    {studyTopics.map((topic, index) => (
                      <Card key={index} className="p-3 bg-background/50 hover:bg-accent/50 transition-colors cursor-pointer">
                        <div className="flex items-center space-x-3">
                          <div className={`w-3 h-3 rounded-full ${topic.color}`} />
                          <div className="flex-1">
                            <div className="font-medium text-sm">{topic.title}</div>
                            <div className="text-xs text-muted-foreground">
                              {topic.subjects.slice(0, 2).join(", ")}
                              {topic.subjects.length > 2 && ` +${topic.subjects.length - 2} more`}
                            </div>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* Action Items */}
                {actionItems.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-3 text-sm text-muted-foreground uppercase tracking-wide">Action Items</h4>
                    <div className="space-y-2">
                      {actionItems.map((item) => (
                        <Card key={item.id} className="p-3 bg-background/50">
                          <div className="flex items-start space-x-3">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleActionItem(item.id)}
                              className="p-0 w-5 h-5 hover:bg-transparent"
                            >
                              <CheckCircle2
                                className={`w-4 h-4 transition-colors ${
                                  item.completed ? "text-emerald-500" : "text-muted-foreground hover:text-primary"
                                }`}
                              />
                            </Button>
                            <div className="flex-1">
                              <div className={`text-sm ${
                                item.completed ? "line-through text-muted-foreground" : ""
                              }`}>
                                {item.text}
                              </div>
                              <Badge variant="outline" className="text-xs mt-1">
                                {item.priority}
                              </Badge>
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Enhanced Chat Area */}
        <div className="flex-1 flex flex-col">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <AnimatePresence>
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className={`flex items-start space-x-4 ${
                    message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                  }`}
                >
                  <div className="flex-shrink-0">
                    <Avatar className="w-10 h-10 shadow-md">
                      <AvatarFallback className={
                        message.type === 'ai' 
                          ? "bg-gradient-to-r from-primary to-primary/80 text-white" 
                          : "bg-gradient-to-r from-secondary to-secondary/80 text-white"
                      }>
                        {message.type === 'ai' ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  
                  <div className={`flex-1 max-w-[85%] ${message.type === 'user' ? 'text-right' : ''}`}>
                    <div className={`inline-block p-4 rounded-2xl shadow-sm transition-all ${
                      message.type === 'user'
                        ? 'bg-primary text-primary-foreground ml-auto'
                        : 'bg-card/80 border border-border/50 backdrop-blur-sm'
                    }`}>
                      <div className="whitespace-pre-wrap leading-relaxed">{message.content}</div>
                    </div>
                    
                    {message.suggestions && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {message.suggestions.map((suggestion, index) => (
                          <motion.div
                            key={index}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                          >
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleSuggestionClick(suggestion)}
                              className="text-xs bg-background/50 hover:bg-accent border-border/50"
                            >
                              {suggestion}
                            </Button>
                          </motion.div>
                        ))}
                      </div>
                    )}
                    
                    <div className={`text-xs text-muted-foreground mt-2 ${
                      message.type === 'user' ? 'text-right' : ''
                    }`}>
                      {message.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-start space-x-4"
              >
                <Avatar className="w-10 h-10 shadow-md">
                  <AvatarFallback className="bg-gradient-to-r from-primary to-primary/80 text-white">
                    <Bot className="w-5 h-5" />
                  </AvatarFallback>
                </Avatar>
                <div className="bg-card border border-border/50 rounded-2xl p-4 shadow-sm">
                  <div className="flex space-x-2">
                    <div className="w-3 h-3 bg-primary rounded-full animate-bounce" />
                    <div className="w-3 h-3 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                    <div className="w-3 h-3 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                  </div>
                </div>
              </motion.div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Enhanced Input Area */}
          <div className="flex-shrink-0 p-6 border-t border-border/50 bg-card/50 backdrop-blur-sm">
            <div className="flex items-end space-x-4">
              <div className="flex-1">
                <div className="relative">
                  <Input
                    type="text"
                    placeholder="Ask me anything about studying... Type your question here"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                    className="min-h-[50px] pl-4 pr-24 py-3 rounded-2xl bg-background/80 border-border/50 focus:ring-2 focus:ring-ring focus:border-ring transition-all"
                    style={{ minHeight: '50px' }}
                  />
                  
                  <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={isListening ? stopListening : startListening}
                      disabled={!speechRecognition.current}
                      className={`w-8 h-8 p-0 rounded-lg transition-all ${
                        isListening 
                          ? 'text-destructive bg-destructive/10 hover:bg-destructive/20 animate-pulse' 
                          : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                      }`}
                    >
                      {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    </Button>
                    
                    <Button
                      onClick={handleSendMessage}
                      disabled={!inputMessage.trim() || isLoading}
                      className="w-8 h-8 p-0 rounded-lg shadow-sm"
                      size="sm"
                    >
                      {isLoading ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>
                
                {/* Quick Actions */}
                <div className="mt-3 flex flex-wrap gap-2">
                  {quickPrompts.slice(0, 4).map((prompt, index) => {
                    const IconComponent = prompt.icon;
                    return (
                      <motion.div
                        key={index}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleSuggestionClick(prompt.text)}
                          className="text-xs bg-background/50 hover:bg-accent border-border/50 h-8"
                        >
                          <IconComponent className="w-3 h-3 mr-1" />
                          {prompt.text.slice(0, 30)}...
                        </Button>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}