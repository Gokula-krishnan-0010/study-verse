import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/components/ui/use-toast";
import { Zap, ArrowLeft, Mail, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/untyped";

export default function Auth() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate("/app", { replace: true });
    });
  }, [navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        toast({ 
          title: "Account created successfully! 🎉", 
          description: "Check your email if confirmation is required." 
        });
        setMode("signin");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast({ title: "Welcome back! 👋" });
        navigate("/app", { replace: true });
      }
    } catch (err: any) {
      toast({ 
        title: "Authentication error", 
        description: err.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const title = mode === "signin" ? "Sign in – StudyFlow" : "Create account – StudyFlow";

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 text-foreground grid place-items-center px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-pattern opacity-5" />
      
      <Helmet>
        <title>{title}</title>
        <meta name="description" content="Secure email login for your productivity dashboard" />
        <link rel="canonical" href={typeof window!=="undefined"?window.location.href:""} />
      </Helmet>

      <div className="relative w-full max-w-md animate-scale-in">
        {/* Back to home button */}
        <Button variant="ghost" size="sm" className="mb-6" asChild>
          <a href="/">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to home
          </a>
        </Button>

        <Card className="enhanced-card border-border/50 backdrop-blur-sm shadow-2xl">
          <CardHeader className="text-center pb-6">
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center glow-effect">
                <Zap className="h-6 w-6 text-white" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold">
              {mode === "signin" ? "Welcome back" : "Join StudyFlow"}
            </CardTitle>
            <CardDescription className="text-base">
              {mode === "signin" 
                ? "Sign in to continue your productivity journey" 
                : "Start your journey to better study habits"
              }
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <form onSubmit={submit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Email address
                </Label>
                <Input 
                  id="email" 
                  type="email" 
                  value={email} 
                  onChange={(e)=>setEmail(e.target.value)} 
                  placeholder="student@school.edu"
                  className="h-11"
                  required 
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password" className="flex items-center gap-2">
                  <Lock className="h-4 w-4" />
                  Password
                </Label>
                <Input 
                  id="password" 
                  type="password" 
                  value={password} 
                  onChange={(e)=>setPassword(e.target.value)} 
                  placeholder="Enter your password"
                  className="h-11"
                  required 
                />
              </div>
              
              <Button 
                className="w-full h-11 gradient-bg glow-effect font-semibold" 
                disabled={loading} 
                type="submit"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Please wait...
                  </div>
                ) : mode === "signin" ? "Sign in" : "Create account"}
              </Button>
            </form>
            
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border/50" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">Or</span>
              </div>
            </div>
            
            <div className="text-center">
              <button 
                onClick={()=>setMode(mode === "signin" ? "signup" : "signin")} 
                className="text-sm text-primary hover:underline font-medium"
              >
                {mode === "signin" 
                  ? "Don't have an account? Sign up free" 
                  : "Already have an account? Sign in"
                }
              </button>
            </div>
            
            {mode === "signup" && (
              <div className="text-xs text-muted-foreground text-center space-y-1">
                <p>By creating an account, you agree to our</p>
                <p>
                  <a href="#" className="text-primary hover:underline">Terms of Service</a> and{" "}
                  <a href="#" className="text-primary hover:underline">Privacy Policy</a>
                </p>
              </div>
            )}
          </CardContent>
        </Card>
        
        <div className="text-center mt-6 text-sm text-muted-foreground">
          ✨ Join 10,000+ students improving their grades
        </div>
      </div>
    </div>
  );
}
