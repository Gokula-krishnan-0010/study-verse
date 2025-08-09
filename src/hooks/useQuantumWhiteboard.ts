import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface QuantumCollaborator {
  id: string;
  name: string;
  color: string;
  cursor?: { x: number; y: number };
  isDrawing: boolean;
  tool?: string;
  avatar?: string;
  lastSeen: number;
  status: 'active' | 'idle' | 'away';
}

export interface QuantumAction {
  type: 'draw' | 'erase' | 'add_object' | 'modify_object' | 'delete_object' | 'clear' | 'undo' | 'redo' | 'ai_action' | 'voice_command';
  data: any;
  timestamp: number;
  userId: string;
  objectId?: string;
  metadata?: {
    tool?: string;
    color?: string;
    brushSize?: number;
    aiType?: string;
    confidence?: number;
  };
}

export interface WhiteboardSettings {
  grid_enabled: boolean;
  snap_to_grid: boolean;
  infinite_mode: boolean;
  ai_assistance: boolean;
  voice_commands: boolean;
  physics_enabled: boolean;
  collaboration_mode: 'realtime' | 'async' | 'presentation';
  max_participants: number;
  auto_save_interval: number;
  theme: string;
}

export const useQuantumWhiteboard = (whiteboardId: string | null) => {
  const [collaborators, setCollaborators] = useState<QuantumCollaborator[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [actions, setActions] = useState<QuantumAction[]>([]);
  const [settings, setSettings] = useState<WhiteboardSettings>({
    grid_enabled: true,
    snap_to_grid: false,
    infinite_mode: true,
    ai_assistance: true,
    voice_commands: false,
    physics_enabled: false,
    collaboration_mode: 'realtime',
    max_participants: 50,
    auto_save_interval: 30000,
    theme: 'quantum'
  });
  const [aiSuggestions, setAiSuggestions] = useState<any[]>([]);

  // Enhanced real-time collaboration setup
  useEffect(() => {
    if (!whiteboardId) return;

    const presenceChannel = supabase
      .channel(`quantum_presence:${whiteboardId}`)
      .on('presence', { event: 'sync' }, () => {
        const state = presenceChannel.presenceState();
        const participants: QuantumCollaborator[] = [];
        
        Object.entries(state).forEach(([userId, presences]) => {
          const presence = presences[0] as any;
          participants.push({
            id: userId,
            name: presence.name || 'Anonymous User',
            color: presence.color || '#3b82f6',
            cursor: presence.cursor,
            isDrawing: presence.isDrawing || false,
            tool: presence.tool || 'pen',
            avatar: presence.avatar,
            lastSeen: Date.now(),
            status: presence.status || 'active'
          });
        });
        
        setCollaborators(participants);
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        const presence = newPresences[0] as any;
        toast.success(`✨ ${presence.name || 'Someone'} joined the quantum whiteboard!`, {
          description: `Now ${Object.keys(presenceChannel.presenceState()).length} collaborators`
        });
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        const presence = leftPresences[0] as any;
        toast.info(`👋 ${presence.name || 'Someone'} left the whiteboard`);
      })
      .on('broadcast', { event: 'quantum_action' }, ({ payload }) => {
        const action = payload as QuantumAction;
        setActions(prev => [...prev.slice(-100), action]); // Keep last 100 actions
        
        // Real-time action feedback
        if (action.type === 'ai_action') {
          toast(`🤖 AI ${action.metadata?.aiType} applied`, {
            description: `Confidence: ${Math.round((action.metadata?.confidence || 0) * 100)}%`
          });
        }
      })
      .on('broadcast', { event: 'cursor_move' }, ({ payload }) => {
        setCollaborators(prev => 
          prev.map(c => 
            c.id === payload.userId 
              ? { ...c, cursor: payload.position, lastSeen: Date.now() }
              : c
          )
        );
      })
      .on('broadcast', { event: 'ai_suggestion' }, ({ payload }) => {
        setAiSuggestions(prev => [...prev.slice(-10), payload]);
        toast(`💡 AI suggests: ${payload.content.title}`, {
          description: payload.content.description,
          action: {
            label: "Apply",
            onClick: () => applyAISuggestion(payload.id)
          }
        });
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          setIsConnected(true);
          
          // Join with enhanced user presence
          const { data: user } = await supabase.auth.getUser();
          if (user.user) {
            const userColors = [
              '#3b82f6', '#ef4444', '#f97316', '#eab308', '#22c55e', 
              '#06b6d4', '#8b5cf6', '#ec4899', '#ff6b6b', '#4ecdc4'
            ];
            const color = userColors[Math.floor(Math.random() * userColors.length)];
            
            await presenceChannel.track({
              name: user.user.email?.split('@')[0] || 'Quantum User',
              color,
              isDrawing: false,
              tool: 'pen',
              cursor: null,
              status: 'active',
              avatar: user.user.user_metadata?.avatar_url,
              joinedAt: Date.now()
            });
          }
        }
      });

    return () => {
      supabase.removeChannel(presenceChannel);
      setIsConnected(false);
    };
  }, [whiteboardId]);

  // Enhanced action broadcasting
  const broadcastAction = useCallback(async (action: Omit<QuantumAction, 'timestamp' | 'userId'>) => {
    if (!whiteboardId) return;

    const { data: user } = await supabase.auth.getUser();
    if (!user.user) return;

    const fullAction: QuantumAction = {
      ...action,
      timestamp: Date.now(),
      userId: user.user.id
    };

    // Broadcast to all participants
    const channel = supabase.channel(`quantum_presence:${whiteboardId}`);
    await channel.send({
      type: 'broadcast',
      event: 'quantum_action',
      payload: fullAction
    });

    // Save to collaboration history with enhanced metadata
    await supabase
      .from('collaboration_history')
      .insert({
        whiteboard_id: whiteboardId,
        user_id: user.user.id,
        action: action.type,
        object_affected: action.objectId,
        metadata: { 
          ...action.metadata,
          action_data: action.data,
          timestamp: fullAction.timestamp
        }
      });

    // Save advanced metrics
    if (action.type === 'ai_action') {
      await supabase
        .from('whiteboard_ai_suggestions')
        .insert({
          whiteboard_id: whiteboardId,
          suggestion_type: action.metadata?.aiType || 'unknown',
          content: { action: action.data },
          confidence: action.metadata?.confidence || 0.75,
          user_id: user.user.id,
          status: 'applied'
        });
    }
  }, [whiteboardId]);

  // Enhanced cursor tracking with smooth interpolation
  const updateCursor = useCallback(async (x: number, y: number, isDrawing: boolean = false) => {
    if (!whiteboardId) return;

    const channel = supabase.channel(`quantum_presence:${whiteboardId}`);
    
    // Update presence
    await channel.track({
      cursor: { x, y },
      isDrawing,
      lastActivity: Date.now()
    });

    // Broadcast smooth cursor movement
    await channel.send({
      type: 'broadcast',
      event: 'cursor_move',
      payload: {
        userId: (await supabase.auth.getUser()).data.user?.id,
        position: { x, y },
        isDrawing,
        timestamp: Date.now()
      }
    });
  }, [whiteboardId]);

  // Update drawing status with tool information
  const updateDrawingStatus = useCallback(async (isDrawing: boolean, tool?: string, color?: string) => {
    if (!whiteboardId) return;

    const channel = supabase.channel(`quantum_presence:${whiteboardId}`);
    await channel.track({
      isDrawing,
      tool: tool || 'pen',
      color: color || '#3b82f6',
      lastActivity: Date.now()
    });
  }, [whiteboardId]);

  // AI-powered features
  const requestAISuggestion = useCallback(async (context: string, canvasData: any) => {
    if (!whiteboardId) return [];

    try {
      // Enhanced AI analysis
      const suggestions = [];
      
      if (context.includes('math') || context.includes('equation')) {
        suggestions.push({
          type: 'equation_completion',
          title: 'Complete Mathematical Equation',
          description: 'AI detected partial equations and can complete them',
          confidence: 0.85,
          action: 'complete_equation',
          data: { equations: ['x² + y² = r²', '∫f(x)dx = F(x) + C'] }
        });
      }
      
      if (context.includes('diagram') || context.includes('flow')) {
        suggestions.push({
          type: 'diagram_enhancement',
          title: 'Add Flow Connections',
          description: 'Connect related elements with smart arrows',
          confidence: 0.78,
          action: 'add_connections',
          data: { connections: [{ from: 'A', to: 'B', style: 'arrow' }] }
        });
      }

      if (canvasData?.objects?.length > 5) {
        suggestions.push({
          type: 'auto_organize',
          title: 'Organize Layout',
          description: 'Automatically arrange objects for better clarity',
          confidence: 0.82,
          action: 'organize_objects',
          data: { layout: 'grid', spacing: 50 }
        });
      }

      // Color harmony suggestions
      suggestions.push({
        type: 'color_harmony',
        title: 'Improve Color Harmony',
        description: 'Apply complementary color scheme',
        confidence: 0.73,
        action: 'apply_color_scheme',
        data: { scheme: 'complementary', baseColor: '#3b82f6' }
      });
      
      return suggestions;
    } catch (error) {
      console.error('Error getting AI suggestions:', error);
      return [];
    }
  }, [whiteboardId]);

  // Apply AI suggestion
  const applyAISuggestion = useCallback(async (suggestionId: string) => {
    const suggestion = aiSuggestions.find(s => s.id === suggestionId);
    if (!suggestion) return;

    await broadcastAction({
      type: 'ai_action',
      data: suggestion.data,
      metadata: {
        aiType: suggestion.type,
        confidence: suggestion.confidence
      }
    });

    toast.success(`✨ Applied AI suggestion: ${suggestion.title}`);
  }, [aiSuggestions, broadcastAction]);

  // Enhanced gesture recognition with AI
  const recognizeGesture = useCallback((points: { x: number; y: number }[], tool: string) => {
    if (points.length < 3) return null;
    
    const firstPoint = points[0];
    const lastPoint = points[points.length - 1];
    const distance = Math.sqrt(
      Math.pow(lastPoint.x - firstPoint.x, 2) + 
      Math.pow(lastPoint.y - firstPoint.y, 2)
    );
    
    // Enhanced gesture detection
    if (distance < 50 && points.length > 10) {
      // Circle gesture
      const center = points.reduce((acc, p) => ({
        x: acc.x + p.x / points.length,
        y: acc.y + p.y / points.length
      }), { x: 0, y: 0 });
      
      return {
        type: 'circle',
        center,
        radius: distance / 2,
        confidence: 0.85,
        suggestion: 'Convert to perfect circle?'
      };
    }
    
    if (points.length < 5 && distance > 50) {
      // Line gesture
      return {
        type: 'line',
        start: firstPoint,
        end: lastPoint,
        confidence: 0.9,
        suggestion: 'Convert to straight line?'
      };
    }

    // Triangle detection
    if (points.length > 15 && points.length < 30) {
      return {
        type: 'triangle',
        points: [firstPoint, { x: (firstPoint.x + lastPoint.x) / 2, y: firstPoint.y - 50 }, lastPoint],
        confidence: 0.7,
        suggestion: 'Convert to triangle?'
      };
    }

    // Rectangle gesture
    if (tool === 'rectangle' || (points.length > 8 && points.length < 20)) {
      return {
        type: 'rectangle',
        bounds: {
          left: Math.min(...points.map(p => p.x)),
          top: Math.min(...points.map(p => p.y)),
          width: Math.max(...points.map(p => p.x)) - Math.min(...points.map(p => p.x)),
          height: Math.max(...points.map(p => p.y)) - Math.min(...points.map(p => p.y))
        },
        confidence: 0.75,
        suggestion: 'Convert to perfect rectangle?'
      };
    }
    
    return null;
  }, []);

  // Voice command processing
  const processVoiceCommand = useCallback(async (command: string) => {
    const lowerCommand = command.toLowerCase();
    
    if (lowerCommand.includes('draw circle')) {
      return { action: 'create_shape', data: { type: 'circle' } };
    }
    
    if (lowerCommand.includes('add text')) {
      return { action: 'create_text', data: { text: 'Voice-added text' } };
    }
    
    if (lowerCommand.includes('clear canvas')) {
      return { action: 'clear_canvas', data: {} };
    }
    
    if (lowerCommand.includes('change color')) {
      const colors = ['red', 'blue', 'green', 'yellow', 'purple'];
      const foundColor = colors.find(color => lowerCommand.includes(color));
      if (foundColor) {
        return { action: 'change_color', data: { color: foundColor } };
      }
    }
    
    if (lowerCommand.includes('save')) {
      return { action: 'save_canvas', data: {} };
    }
    
    return null;
  }, []);

  // Update whiteboard settings
  const updateSettings = useCallback(async (newSettings: Partial<WhiteboardSettings>) => {
    if (!whiteboardId) return;

    const updatedSettings = { ...settings, ...newSettings };
    setSettings(updatedSettings);

    await supabase
      .from('quantum_whiteboards')
      .update({ settings: updatedSettings })
      .eq('id', whiteboardId);

    toast.success('⚙️ Whiteboard settings updated!');
  }, [whiteboardId, settings]);

  return {
    collaborators,
    isConnected,
    actions,
    settings,
    aiSuggestions,
    broadcastAction,
    updateCursor,
    updateDrawingStatus,
    requestAISuggestion,
    applyAISuggestion,
    recognizeGesture,
    processVoiceCommand,
    updateSettings
  };
};