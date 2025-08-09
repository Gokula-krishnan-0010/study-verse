import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.54.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const GOOGLE_API_KEY = Deno.env.get('GOOGLE_API_KEY');
const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
const SUPABASE_SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Check for required environment variables
    if (!GOOGLE_API_KEY) {
      throw new Error('GOOGLE_API_KEY environment variable is not set');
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

    const jwt = authHeader.replace('Bearer ', '');
    const { data: user, error: userError } = await supabaseClient.auth.getUser(jwt);
    
    if (userError || !user?.user) {
      throw new Error('Invalid authentication');
    }

    const userId = user.user.id;
    const { action, calendarId, accessToken, studyGoals } = await req.json();

    console.log(`Calendar sync action: ${action} for user ${userId}`);

    if (action === 'createStudySessions') {
      const events = await createStudySessionEvents(studyGoals, calendarId, accessToken);
      return new Response(JSON.stringify({ success: true, events }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (action === 'getOptimalTimes') {
      const optimalTimes = await findOptimalStudyTimes(calendarId, accessToken);
      return new Response(JSON.stringify({ optimalTimes }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (action === 'syncGoalDeadlines') {
      await syncGoalDeadlines(userId, studyGoals, calendarId, accessToken, supabaseClient);
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    throw new Error('Invalid action');

  } catch (error) {
    console.error('Error in google-calendar-sync function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});

async function createStudySessionEvents(studyGoals: any[], calendarId: string, accessToken: string) {
  const events = [];
  
  for (const goal of studyGoals) {
    if (goal.status !== 'active' || !goal.deadline) continue;
    
    const targetHours = goal.target_hours || 2;
    const daysUntilDeadline = Math.max(1, Math.floor((new Date(goal.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)));
    const sessionsPerDay = Math.ceil(targetHours / daysUntilDeadline);
    
    // Create study sessions for the next week
    for (let i = 0; i < Math.min(7, daysUntilDeadline); i++) {
      const sessionDate = new Date();
      sessionDate.setDate(sessionDate.getDate() + i + 1);
      
      for (let j = 0; j < Math.min(sessionsPerDay, 3); j++) {
        const startTime = new Date(sessionDate);
        startTime.setHours(9 + (j * 2), 0, 0, 0); // Space sessions 2 hours apart
        
        const endTime = new Date(startTime);
        endTime.setHours(startTime.getHours() + 1);
        
        const event = {
          summary: `Study: ${goal.title}`,
          description: `Focused study session for ${goal.title}\n\nGoal: ${goal.description}\nDeadline: ${new Date(goal.deadline).toLocaleDateString()}`,
          start: {
            dateTime: startTime.toISOString(),
            timeZone: 'UTC',
          },
          end: {
            dateTime: endTime.toISOString(),
            timeZone: 'UTC',
          },
          colorId: '9', // Blue color for study sessions
        };
        
        try {
          const response = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${calendarId}/events`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${accessToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(event),
          });
          
          if (response.ok) {
            const createdEvent = await response.json();
            events.push(createdEvent);
          }
        } catch (error) {
          console.error('Error creating calendar event:', error);
        }
      }
    }
  }
  
  return events;
}

async function findOptimalStudyTimes(calendarId: string, accessToken: string) {
  try {
    const now = new Date();
    const endDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // Next 7 days
    
    const response = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/${calendarId}/events?timeMin=${now.toISOString()}&timeMax=${endDate.toISOString()}&singleEvents=true&orderBy=startTime`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      }
    );
    
    if (!response.ok) {
      throw new Error('Failed to fetch calendar events');
    }
    
    const data = await response.json();
    const events = data.items || [];
    
    // Find free time slots
    const optimalTimes = [];
    const preferredHours = [9, 10, 11, 14, 15, 16, 19, 20]; // Optimal study hours
    
    for (let i = 0; i < 7; i++) {
      const day = new Date(now);
      day.setDate(day.getDate() + i);
      
      for (const hour of preferredHours) {
        const slotStart = new Date(day);
        slotStart.setHours(hour, 0, 0, 0);
        
        const slotEnd = new Date(slotStart);
        slotEnd.setHours(hour + 1);
        
        // Check if this time slot conflicts with existing events
        const hasConflict = events.some((event: any) => {
          if (!event.start?.dateTime || !event.end?.dateTime) return false;
          
          const eventStart = new Date(event.start.dateTime);
          const eventEnd = new Date(event.end.dateTime);
          
          return (slotStart < eventEnd && slotEnd > eventStart);
        });
        
        if (!hasConflict && slotStart > now) {
          optimalTimes.push({
            start: slotStart.toISOString(),
            end: slotEnd.toISOString(),
            score: calculateOptimalScore(hour, day.getDay()),
          });
        }
      }
    }
    
    // Sort by score (higher is better)
    return optimalTimes.sort((a, b) => b.score - a.score).slice(0, 20);
    
  } catch (error) {
    console.error('Error finding optimal times:', error);
    return [];
  }
}

function calculateOptimalScore(hour: number, dayOfWeek: number): number {
  let score = 100;
  
  // Morning hours (9-11) are generally better for focus
  if (hour >= 9 && hour <= 11) score += 20;
  
  // Afternoon hours (14-16) are good for review
  if (hour >= 14 && hour <= 16) score += 15;
  
  // Evening hours (19-20) are okay for lighter study
  if (hour >= 19 && hour <= 20) score += 10;
  
  // Weekdays are generally better than weekends
  if (dayOfWeek >= 1 && dayOfWeek <= 5) score += 10;
  
  // Slightly prefer mid-week
  if (dayOfWeek >= 2 && dayOfWeek <= 4) score += 5;
  
  return score;
}

async function syncGoalDeadlines(userId: string, studyGoals: any[], calendarId: string, accessToken: string, supabaseClient: any) {
  for (const goal of studyGoals) {
    if (!goal.deadline) continue;
    
    const deadlineEvent = {
      summary: `📚 Study Goal Deadline: ${goal.title}`,
      description: `Deadline for study goal: ${goal.title}\n\n${goal.description}\n\nProgress: ${goal.progress_percentage}%`,
      start: {
        date: goal.deadline,
      },
      end: {
        date: goal.deadline,
      },
      colorId: '11', // Red color for deadlines
    };
    
    try {
      await fetch(`https://www.googleapis.com/calendar/v3/calendars/${calendarId}/events`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(deadlineEvent),
      });
    } catch (error) {
      console.error('Error creating deadline event:', error);
    }
  }
}