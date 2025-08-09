import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.54.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const OPENROUTER_API_KEY = Deno.env.get('OPENROUTER_API_KEY');
const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
const SUPABASE_SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Check for required environment variables
    if (!OPENROUTER_API_KEY) {
      throw new Error('OPENROUTER_API_KEY environment variable is not set');
    }
    if (!SUPABASE_URL) {
      throw new Error('SUPABASE_URL environment variable is not set');
    }

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    const supabaseClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY!, {
      auth: { autoRefreshToken: false, persistSession: false }
    });

    // Get user from JWT
    const jwt = authHeader.replace('Bearer ', '');
    const { data: user, error: userError } = await supabaseClient.auth.getUser(jwt);
    
    if (userError || !user?.user) {
      throw new Error('Invalid authentication');
    }

    const userId = user.user.id;
    const { analysisType, timeframe = '7d' } = await req.json();

    console.log(`Generating AI insights for user ${userId}, type: ${analysisType}, timeframe: ${timeframe}`);

    // Fetch user data based on analysis type
    let userData = {};
    
    if (analysisType === 'mood' || analysisType === 'comprehensive') {
      const { data: moodData } = await supabaseClient
        .from('mood_entries')
        .select('*')
        .eq('user_id', userId)
        .gte('created_at', getTimeframeDate(timeframe))
        .order('created_at', { ascending: false });
      userData.moods = moodData || [];
    }

    if (analysisType === 'productivity' || analysisType === 'comprehensive') {
      const { data: pomodoroData } = await supabaseClient
        .from('pomodoro_sessions')
        .select('*')
        .eq('user_id', userId)
        .gte('created_at', getTimeframeDate(timeframe))
        .order('created_at', { ascending: false });
      userData.pomodoro = pomodoroData || [];

      const { data: goalsData } = await supabaseClient
        .from('study_goals')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      userData.goals = goalsData || [];
    }

    if (analysisType === 'focus' || analysisType === 'comprehensive') {
      const { data: focusData } = await supabaseClient
        .from('focus_sessions')
        .select('*')
        .eq('user_id', userId)
        .gte('start_time', getTimeframeDate(timeframe))
        .order('start_time', { ascending: false });
      userData.focus = focusData || [];
    }

    // Generate AI insights using OpenRouter
    const insights = await generateInsights(userData, analysisType, timeframe);

    return new Response(JSON.stringify({ insights }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in ai-insights function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});

function getTimeframeDate(timeframe: string): string {
  const now = new Date();
  switch (timeframe) {
    case '1d':
      return new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
    case '7d':
      return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
    case '30d':
      return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
    case '90d':
      return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString();
    default:
      return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
  }
}

async function generateInsights(userData: any, analysisType: string, timeframe: string) {
  const systemPrompt = `You are an AI study coach and wellness advisor. Analyze the user's data and provide personalized, actionable insights to help them improve their study habits, productivity, and well-being.

Guidelines:
- Be encouraging and positive while being honest about areas for improvement
- Provide specific, actionable recommendations
- Use data trends to identify patterns
- Keep insights concise but meaningful
- Focus on practical tips they can implement immediately

Data timeframe: ${timeframe}
Analysis type: ${analysisType}`;

  let userPrompt = '';
  
  if (analysisType === 'mood') {
    userPrompt = `Analyze my mood data and provide insights:
    
Mood entries: ${JSON.stringify(userData.moods)}

Please provide:
1. Mood pattern analysis
2. Energy and stress level trends
3. Recommendations for mood improvement
4. Suggested activities based on patterns`;
  } else if (analysisType === 'productivity') {
    userPrompt = `Analyze my productivity data and provide insights:
    
Pomodoro sessions: ${JSON.stringify(userData.pomodoro)}
Study goals: ${JSON.stringify(userData.goals)}

Please provide:
1. Productivity pattern analysis
2. Goal progress assessment
3. Time management recommendations
4. Study session optimization tips`;
  } else if (analysisType === 'focus') {
    userPrompt = `Analyze my focus data and provide insights:
    
Focus sessions: ${JSON.stringify(userData.focus)}

Please provide:
1. Focus pattern analysis
2. Distraction trends
3. Optimal study time recommendations
4. Environment optimization tips`;
  } else {
    userPrompt = `Provide comprehensive analysis of all my study data:
    
Mood entries: ${JSON.stringify(userData.moods)}
Pomodoro sessions: ${JSON.stringify(userData.pomodoro)}
Study goals: ${JSON.stringify(userData.goals)}
Focus sessions: ${JSON.stringify(userData.focus)}

Please provide:
1. Overall wellness and productivity assessment
2. Key patterns and correlations between mood, focus, and productivity
3. Personalized recommendations for improvement
4. Priority areas to focus on
5. Celebration of achievements and progress`;
  }

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://studyflow.app',
        'X-Title': 'StudyFlow AI Insights',
      },
      body: JSON.stringify({
        model: 'deepseek/deepseek-chat',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.7,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenRouter API error:', errorText);
      throw new Error(`OpenRouter API error: ${response.status}`);
    }

    const data = await response.json();
    const insights = data.choices[0]?.message?.content;
    
    if (!insights) {
      throw new Error('No insights generated from AI');
    }

    return insights;
  } catch (error) {
    console.error('Error calling OpenRouter API:', error);
    // Fallback to basic insights
    return generateFallbackInsights(userData, analysisType);
  }
}

function generateFallbackInsights(userData: any, analysisType: string): string {
  if (analysisType === 'mood') {
    const moods = userData.moods || [];
    const avgMood = moods.length > 0 ? moods.reduce((sum: number, m: any) => sum + m.mood_score, 0) / moods.length : 0;
    
    return `Based on your recent mood entries:
    
📊 **Mood Analysis**
• Average mood score: ${avgMood.toFixed(1)}/5
• Total entries: ${moods.length}

💡 **Recommendations**
• Try mood tracking consistently for better insights
• Consider mindfulness exercises when stress levels are high
• Celebrate your positive mood moments!`;
  }

  return `Thank you for using StudyFlow! Keep tracking your progress to get personalized AI insights. The more data you provide, the better recommendations you'll receive.

💡 **Quick Tips**
• Track your mood daily for better insights
• Use the Pomodoro timer to improve focus
• Set achievable study goals and celebrate progress`;
}