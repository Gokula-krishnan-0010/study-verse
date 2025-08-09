import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.54.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const SENDGRID_API_KEY = Deno.env.get('SENDGRID_API_KEY');
const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
const SUPABASE_SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Check for required environment variables
    if (!SENDGRID_API_KEY) {
      throw new Error('SENDGRID_API_KEY environment variable is not set');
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
    const { type, data } = await req.json();

    console.log(`Sending notification type: ${type} for user ${userId}`);

    // Get user email
    const userEmail = user.user.email;
    if (!userEmail) {
      throw new Error('User email not found');
    }

    // Get user preferences
    const { data: preferences } = await supabaseClient
      .from('user_preferences')
      .select('notification_settings')
      .eq('user_id', userId)
      .single();

    const notificationSettings = preferences?.notification_settings || {};

    let emailSent = false;

    switch (type) {
      case 'study_reminder':
        if (notificationSettings.study_reminders) {
          emailSent = await sendStudyReminder(userEmail, data);
        }
        break;
      case 'break_reminder':
        if (notificationSettings.break_reminders) {
          emailSent = await sendBreakReminder(userEmail, data);
        }
        break;
      case 'achievement_unlock':
        if (notificationSettings.achievement_alerts) {
          emailSent = await sendAchievementNotification(userEmail, data);
        }
        break;
      case 'goal_deadline':
        emailSent = await sendGoalDeadlineReminder(userEmail, data);
        break;
      case 'weekly_report':
        emailSent = await sendWeeklyReport(userEmail, data);
        break;
      default:
        throw new Error('Unknown notification type');
    }

    return new Response(JSON.stringify({ success: emailSent }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in send-notifications function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});

async function sendEmail(to: string, subject: string, html: string): Promise<boolean> {
  try {
    const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${SENDGRID_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: to }] }],
        from: { email: 'studyflow@example.com', name: 'StudyFlow' },
        subject,
        content: [{ type: 'text/html', value: html }],
      }),
    });

    return response.ok;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}

async function sendStudyReminder(email: string, data: any): Promise<boolean> {
  const subject = "⏰ Time to Study! - StudyFlow Reminder";
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; color: white;">
        <h1 style="margin: 0; font-size: 28px;">📚 StudyFlow</h1>
        <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Time to focus and learn!</p>
      </div>
      
      <div style="padding: 30px; background: #f8f9fa;">
        <h2 style="color: #333; margin-bottom: 20px;">Ready for your study session?</h2>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #667eea;">
          <h3 style="margin-top: 0; color: #667eea;">📖 ${data.goalTitle || 'Study Session'}</h3>
          <p style="margin: 0; color: #666;">${data.description || 'Time to focus and make progress on your goals!'}</p>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.appUrl || 'https://studyflow.app'}" 
             style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
            Start Studying Now
          </a>
        </div>
        
        <div style="background: #e3f2fd; padding: 15px; border-radius: 6px; margin-top: 20px;">
          <h4 style="margin-top: 0; color: #1976d2;">💡 Study Tip</h4>
          <p style="margin-bottom: 0; color: #333;">Use the Pomodoro technique: 25 minutes of focused study followed by a 5-minute break. You've got this! 🚀</p>
        </div>
      </div>
      
      <div style="padding: 20px; text-align: center; color: #666; font-size: 14px;">
        <p>StudyFlow - Your Personal Study Companion</p>
        <p>You received this because you have study reminders enabled. <a href="#" style="color: #667eea;">Manage preferences</a></p>
      </div>
    </div>
  `;

  return await sendEmail(email, subject, html);
}

async function sendBreakReminder(email: string, data: any): Promise<boolean> {
  const subject = "🌟 Take a Break! - StudyFlow";
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #4ecdc4 0%, #44a08d 100%); padding: 30px; text-align: center; color: white;">
        <h1 style="margin: 0; font-size: 28px;">🌟 StudyFlow</h1>
        <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Time for a well-deserved break!</p>
      </div>
      
      <div style="padding: 30px; background: #f8f9fa;">
        <h2 style="color: #333; margin-bottom: 20px;">Great work! Time to recharge 🔋</h2>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #4ecdc4;">
          <h3 style="margin-top: 0; color: #4ecdc4;">🎉 You've completed ${data.completedMinutes || 25} minutes of focused study!</h3>
          <p style="margin: 0; color: #666;">Take a ${data.breakDuration || 5}-minute break to refresh your mind.</p>
        </div>
        
        <div style="background: #f0f7ff; padding: 20px; border-radius: 8px;">
          <h4 style="margin-top: 0; color: #1976d2;">💡 Break Suggestions</h4>
          <ul style="color: #333; padding-left: 20px;">
            <li>Take a short walk or stretch</li>
            <li>Do some deep breathing exercises</li>
            <li>Hydrate with a glass of water</li>
            <li>Look away from your screen and rest your eyes</li>
          </ul>
        </div>
      </div>
      
      <div style="padding: 20px; text-align: center; color: #666; font-size: 14px;">
        <p>StudyFlow - Your Personal Study Companion</p>
      </div>
    </div>
  `;

  return await sendEmail(email, subject, html);
}

async function sendAchievementNotification(email: string, data: any): Promise<boolean> {
  const subject = `🏆 Achievement Unlocked: ${data.title}!`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); padding: 30px; text-align: center; color: white;">
        <h1 style="margin: 0; font-size: 28px;">🏆 StudyFlow</h1>
        <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Achievement Unlocked!</p>
      </div>
      
      <div style="padding: 30px; background: #f8f9fa;">
        <div style="text-align: center; margin-bottom: 30px;">
          <div style="font-size: 64px; margin-bottom: 10px;">${data.icon || '🏆'}</div>
          <h2 style="color: #333; margin: 0;">${data.title}</h2>
          <p style="color: #666; margin: 10px 0;">${data.description}</p>
        </div>
        
        <div style="background: white; padding: 20px; border-radius: 8px; text-align: center; border: 2px solid #f5576c;">
          <h3 style="margin-top: 0; color: #f5576c;">+${data.points || 0} Points Earned!</h3>
          <p style="margin: 0; color: #666;">Keep up the amazing work! Every achievement brings you closer to your goals.</p>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.appUrl || 'https://studyflow.app'}" 
             style="background: #f5576c; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
            View All Achievements
          </a>
        </div>
      </div>
      
      <div style="padding: 20px; text-align: center; color: #666; font-size: 14px;">
        <p>StudyFlow - Your Personal Study Companion</p>
      </div>
    </div>
  `;

  return await sendEmail(email, subject, html);
}

async function sendGoalDeadlineReminder(email: string, data: any): Promise<boolean> {
  const subject = `📅 Goal Deadline Reminder: ${data.title}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%); padding: 30px; text-align: center; color: white;">
        <h1 style="margin: 0; font-size: 28px;">📅 StudyFlow</h1>
        <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Goal Deadline Approaching</p>
      </div>
      
      <div style="padding: 30px; background: #f8f9fa;">
        <h2 style="color: #333; margin-bottom: 20px;">⏰ Deadline Reminder</h2>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #ff6b6b;">
          <h3 style="margin-top: 0; color: #ff6b6b;">📚 ${data.title}</h3>
          <p style="margin: 0; color: #666;">${data.description}</p>
          <div style="margin-top: 15px;">
            <strong style="color: #333;">Deadline:</strong> ${new Date(data.deadline).toLocaleDateString()}<br>
            <strong style="color: #333;">Progress:</strong> ${data.progress}%
          </div>
        </div>
        
        <div style="background: #fff3cd; padding: 15px; border-radius: 6px; border-left: 4px solid #ffc107;">
          <h4 style="margin-top: 0; color: #856404;">💪 You can do this!</h4>
          <p style="margin-bottom: 0; color: #333;">
            ${data.daysLeft > 0 ? `You have ${data.daysLeft} days left to complete this goal.` : 'Your deadline is today!'}
            Break it down into smaller tasks and make steady progress.
          </p>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.appUrl || 'https://studyflow.app'}" 
             style="background: #ff6b6b; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
            Update Progress
          </a>
        </div>
      </div>
      
      <div style="padding: 20px; text-align: center; color: #666; font-size: 14px;">
        <p>StudyFlow - Your Personal Study Companion</p>
      </div>
    </div>
  `;

  return await sendEmail(email, subject, html);
}

async function sendWeeklyReport(email: string, data: any): Promise<boolean> {
  const subject = "📊 Your Weekly StudyFlow Report";
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; color: white;">
        <h1 style="margin: 0; font-size: 28px;">📊 StudyFlow</h1>
        <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Your Weekly Report</p>
      </div>
      
      <div style="padding: 30px; background: #f8f9fa;">
        <h2 style="color: #333; margin-bottom: 20px;">This Week's Highlights 🌟</h2>
        
        <div style="display: grid; gap: 15px; margin-bottom: 30px;">
          <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #4caf50;">
            <h4 style="margin-top: 0; color: #4caf50;">⏱️ Study Time</h4>
            <p style="margin: 0; font-size: 24px; font-weight: bold; color: #333;">${data.totalStudyTime || 0} hours</p>
          </div>
          
          <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #2196f3;">
            <h4 style="margin-top: 0; color: #2196f3;">🍅 Pomodoro Sessions</h4>
            <p style="margin: 0; font-size: 24px; font-weight: bold; color: #333;">${data.pomodoroSessions || 0} completed</p>
          </div>
          
          <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #ff9800;">
            <h4 style="margin-top: 0; color: #ff9800;">🎯 Goals Progress</h4>
            <p style="margin: 0; font-size: 24px; font-weight: bold; color: #333;">${data.goalsCompleted || 0} goals completed</p>
          </div>
        </div>
        
        <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
          <h4 style="margin-top: 0; color: #333;">📈 Progress Insights</h4>
          <p style="color: #666;">${data.insights || 'Keep up the consistent study habits! Every session counts towards your success.'}</p>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.appUrl || 'https://studyflow.app'}" 
             style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
            View Detailed Analytics
          </a>
        </div>
      </div>
      
      <div style="padding: 20px; text-align: center; color: #666; font-size: 14px;">
        <p>StudyFlow - Your Personal Study Companion</p>
      </div>
    </div>
  `;

  return await sendEmail(email, subject, html);
}