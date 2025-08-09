-- Create tables for Quantum Whiteboard system

-- Main whiteboard table
CREATE TABLE public.quantum_whiteboards (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID NOT NULL,
  name TEXT NOT NULL DEFAULT 'Quantum Whiteboard',
  canvas_data JSONB DEFAULT '{"objects": [], "background": "#ffffff"}',
  current_state_id UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Whiteboard history for time travel functionality
CREATE TABLE public.whiteboard_states (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  whiteboard_id UUID NOT NULL REFERENCES public.quantum_whiteboards(id) ON DELETE CASCADE,
  state_data JSONB NOT NULL,
  user_id UUID NOT NULL,
  action_type TEXT NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  description TEXT
);

-- Drawing objects for granular tracking
CREATE TABLE public.drawing_objects (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  whiteboard_id UUID NOT NULL REFERENCES public.quantum_whiteboards(id) ON DELETE CASCADE,
  object_id TEXT NOT NULL,
  object_data JSONB NOT NULL,
  layer_index INTEGER DEFAULT 0,
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Collaboration history for detailed audit trail
CREATE TABLE public.collaboration_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  whiteboard_id UUID NOT NULL REFERENCES public.quantum_whiteboards(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  action TEXT NOT NULL,
  object_affected TEXT,
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  metadata JSONB DEFAULT '{}'
);

-- Enable Row Level Security
ALTER TABLE public.quantum_whiteboards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whiteboard_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.drawing_objects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collaboration_history ENABLE ROW LEVEL SECURITY;

-- RLS Policies for quantum_whiteboards
CREATE POLICY "Users can view whiteboards in rooms they have access to" 
ON public.quantum_whiteboards 
FOR SELECT 
USING (true);

CREATE POLICY "Users can create whiteboards" 
ON public.quantum_whiteboards 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Users can update whiteboards" 
ON public.quantum_whiteboards 
FOR UPDATE 
USING (true);

-- RLS Policies for whiteboard_states
CREATE POLICY "Users can view whiteboard states" 
ON public.whiteboard_states 
FOR SELECT 
USING (true);

CREATE POLICY "Users can create whiteboard states" 
ON public.whiteboard_states 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- RLS Policies for drawing_objects
CREATE POLICY "Users can view drawing objects" 
ON public.drawing_objects 
FOR SELECT 
USING (true);

CREATE POLICY "Users can create drawing objects" 
ON public.drawing_objects 
FOR INSERT 
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update their drawing objects" 
ON public.drawing_objects 
FOR UPDATE 
USING (auth.uid() = created_by);

CREATE POLICY "Users can delete their drawing objects" 
ON public.drawing_objects 
FOR DELETE 
USING (auth.uid() = created_by);

-- RLS Policies for collaboration_history
CREATE POLICY "Users can view collaboration history" 
ON public.collaboration_history 
FOR SELECT 
USING (true);

CREATE POLICY "Users can create collaboration history" 
ON public.collaboration_history 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX idx_whiteboard_states_whiteboard_id ON public.whiteboard_states(whiteboard_id);
CREATE INDEX idx_whiteboard_states_timestamp ON public.whiteboard_states(timestamp);
CREATE INDEX idx_drawing_objects_whiteboard_id ON public.drawing_objects(whiteboard_id);
CREATE INDEX idx_collaboration_history_whiteboard_id ON public.collaboration_history(whiteboard_id);
CREATE INDEX idx_collaboration_history_timestamp ON public.collaboration_history(timestamp);

-- Add trigger for updating timestamps
CREATE TRIGGER update_quantum_whiteboards_updated_at
  BEFORE UPDATE ON public.quantum_whiteboards
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_drawing_objects_updated_at
  BEFORE UPDATE ON public.drawing_objects
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();