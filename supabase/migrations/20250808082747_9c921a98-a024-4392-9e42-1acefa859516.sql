-- Create update_updated_at_column function if not exists
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- moods table
CREATE TABLE IF NOT EXISTS public.mood_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  mood smallint NOT NULL CHECK (mood BETWEEN 1 AND 5),
  journal text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- study goals table
CREATE TABLE IF NOT EXISTS public.study_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  subject text NOT NULL,
  title text NOT NULL,
  total_tasks int NOT NULL DEFAULT 1,
  completed_tasks int NOT NULL DEFAULT 0,
  deadline timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER update_study_goals_updated_at
BEFORE UPDATE ON public.study_goals
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- pomodoro sessions table
CREATE TABLE IF NOT EXISTS public.pomodoro_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  work_minutes int NOT NULL DEFAULT 25,
  break_minutes int NOT NULL DEFAULT 5,
  cycles int NOT NULL DEFAULT 1,
  completed boolean NOT NULL DEFAULT false,
  started_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz
);

-- user preferences
CREATE TABLE IF NOT EXISTS public.preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE NOT NULL,
  theme text NOT NULL DEFAULT 'light',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER update_preferences_updated_at
BEFORE UPDATE ON public.preferences
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable RLS
ALTER TABLE public.mood_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pomodoro_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.preferences ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_mood_entries_user_created ON public.mood_entries (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_study_goals_user ON public.study_goals (user_id);
CREATE INDEX IF NOT EXISTS idx_pomodoro_sessions_user_started ON public.pomodoro_sessions (user_id, started_at DESC);

-- RLS policies (owner access)
CREATE POLICY IF NOT EXISTS "Users can view their own moods"
ON public.mood_entries FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can insert their own moods"
ON public.mood_entries FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can update their own moods"
ON public.mood_entries FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can delete their own moods"
ON public.mood_entries FOR DELETE
USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can view their own goals"
ON public.study_goals FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can insert their own goals"
ON public.study_goals FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can update their own goals"
ON public.study_goals FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can delete their own goals"
ON public.study_goals FOR DELETE
USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can view their own sessions"
ON public.pomodoro_sessions FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can insert their own sessions"
ON public.pomodoro_sessions FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can update their own sessions"
ON public.pomodoro_sessions FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can delete their own sessions"
ON public.pomodoro_sessions FOR DELETE
USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can view their own preferences"
ON public.preferences FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can insert their own preferences"
ON public.preferences FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can update their own preferences"
ON public.preferences FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can delete their own preferences"
ON public.preferences FOR DELETE
USING (auth.uid() = user_id);
