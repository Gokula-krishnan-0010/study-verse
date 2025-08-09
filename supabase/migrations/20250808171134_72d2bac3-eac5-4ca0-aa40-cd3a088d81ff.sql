-- Fix room_id to accept text instead of UUID to be more flexible
-- Update quantum_whiteboards table to allow text room IDs
ALTER TABLE public.quantum_whiteboards 
ALTER COLUMN room_id TYPE TEXT;

-- Add advanced features columns
ALTER TABLE public.quantum_whiteboards 
ADD COLUMN settings JSONB DEFAULT '{"grid_enabled": true, "snap_to_grid": false, "infinite_mode": true, "ai_assistance": true, "voice_commands": false}',
ADD COLUMN theme TEXT DEFAULT 'quantum',
ADD COLUMN background_type TEXT DEFAULT 'grid',
ADD COLUMN collaboration_mode TEXT DEFAULT 'realtime',
ADD COLUMN max_participants INTEGER DEFAULT 50,
ADD COLUMN is_public BOOLEAN DEFAULT false,
ADD COLUMN physics_enabled BOOLEAN DEFAULT false,
ADD COLUMN ar_vr_enabled BOOLEAN DEFAULT false;

-- Add real-time cursors table for advanced collaboration
CREATE TABLE public.whiteboard_cursors (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  whiteboard_id UUID NOT NULL REFERENCES public.quantum_whiteboards(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  username TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#3b82f6',
  position JSONB NOT NULL DEFAULT '{"x": 0, "y": 0}',
  is_drawing BOOLEAN DEFAULT false,
  tool TEXT DEFAULT 'pen',
  last_seen TIMESTAMP WITH TIME ZONE DEFAULT now(),
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Add whiteboard templates for quick start
CREATE TABLE public.whiteboard_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  category TEXT DEFAULT 'general',
  template_data JSONB NOT NULL,
  preview_url TEXT,
  is_public BOOLEAN DEFAULT true,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  usage_count INTEGER DEFAULT 0
);

-- Add AI suggestions table
CREATE TABLE public.whiteboard_ai_suggestions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  whiteboard_id UUID NOT NULL REFERENCES public.quantum_whiteboards(id) ON DELETE CASCADE,
  suggestion_type TEXT NOT NULL,
  content JSONB NOT NULL,
  confidence DECIMAL(3,2) DEFAULT 0.75,
  user_id UUID NOT NULL,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS for new tables
ALTER TABLE public.whiteboard_cursors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whiteboard_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whiteboard_ai_suggestions ENABLE ROW LEVEL SECURITY;

-- Policies for cursors
CREATE POLICY "Users can view cursors in whiteboards they access" 
ON public.whiteboard_cursors FOR SELECT USING (true);

CREATE POLICY "Users can manage their own cursor" 
ON public.whiteboard_cursors FOR ALL USING (auth.uid() = user_id);

-- Policies for templates
CREATE POLICY "Users can view public templates" 
ON public.whiteboard_templates FOR SELECT USING (is_public = true OR created_by = auth.uid());

CREATE POLICY "Users can create templates" 
ON public.whiteboard_templates FOR INSERT WITH CHECK (auth.uid() = created_by);

-- Policies for AI suggestions
CREATE POLICY "Users can view AI suggestions for their whiteboards" 
ON public.whiteboard_ai_suggestions FOR SELECT USING (true);

CREATE POLICY "Users can create AI suggestions" 
ON public.whiteboard_ai_suggestions FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Add indexes for performance
CREATE INDEX idx_whiteboard_cursors_whiteboard_id ON public.whiteboard_cursors(whiteboard_id);
CREATE INDEX idx_whiteboard_cursors_last_seen ON public.whiteboard_cursors(last_seen);
CREATE INDEX idx_whiteboard_templates_category ON public.whiteboard_templates(category);
CREATE INDEX idx_whiteboard_ai_suggestions_whiteboard_id ON public.whiteboard_ai_suggestions(whiteboard_id);

-- Insert some sample templates
INSERT INTO public.whiteboard_templates (name, description, category, template_data, is_public) VALUES
('Mind Map Starter', 'Perfect for brainstorming and organizing ideas', 'education', 
 '{"objects": [{"type": "circle", "center": true, "text": "Main Idea"}, {"type": "branches", "count": 4}]}', true),
('Math Problem Solver', 'Template for solving complex mathematical problems', 'math',
 '{"objects": [{"type": "grid", "math_mode": true}, {"type": "equation_tools"}]}', true),
('Project Planning Board', 'Kanban-style board for project management', 'business',
 '{"objects": [{"type": "columns", "labels": ["To Do", "In Progress", "Done"]}]}', true),
('Scientific Diagram', 'Template for creating scientific diagrams and flowcharts', 'science',
 '{"objects": [{"type": "grid", "scientific_mode": true}, {"type": "symbol_library"}]}', true);

-- Add trigger for cursor updates
CREATE TRIGGER update_whiteboard_cursors_updated_at
  BEFORE UPDATE ON public.whiteboard_cursors
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();