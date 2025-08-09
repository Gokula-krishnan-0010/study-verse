import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Calendar, TrendingUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/untyped";

const moods = [
  { value: 1, label: "😢", name: "Very Low", color: "bg-red-100 border-red-200 hover:bg-red-200" },
  { value: 2, label: "😐", name: "Low", color: "bg-orange-100 border-orange-200 hover:bg-orange-200" },
  { value: 3, label: "😊", name: "Okay", color: "bg-yellow-100 border-yellow-200 hover:bg-yellow-200" },
  { value: 4, label: "😄", name: "Good", color: "bg-blue-100 border-blue-200 hover:bg-blue-200" },
  { value: 5, label: "🤩", name: "Great", color: "bg-green-100 border-green-200 hover:bg-green-200" },
];

export default function MoodTracker() {
  const [selected, setSelected] = useState<number | null>(null);
  const [journal, setJournal] = useState("");
  const [saving, setSaving] = useState(false);
  const [lastEntry, setLastEntry] = useState<{ mood_score: number; mood_label: string; journal_entry: string | null; created_at: string } | null>(null);

  const today = useMemo(() => new Date().toDateString(), []);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data, error } = await supabase
        .from("mood_entries")
        .select("mood_score,mood_label,journal_entry,created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1);
      if (!error && data && data.length) setLastEntry(data[0]);
    };
    load();
  }, []);

  const submit = async () => {
    if (!selected) return toast.error("Please select your mood first");
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const mood = moods.find(m => m.value === selected);
      const { error } = await supabase.from("mood_entries").insert({
        user_id: user.id,
        mood_score: selected,
        mood_label: `${mood?.label} ${mood?.name}`,
        journal_entry: journal.trim() || null,
      });
      if (error) throw error;
      toast.success("Mood saved successfully! 🎉");
      setJournal("");
      setSelected(null);
      setLastEntry({ mood_score: selected, mood_label: `${mood?.label} ${mood?.name}`, journal_entry: journal, created_at: new Date().toISOString() });
    } catch (e: any) {
      toast.error(`Error saving mood: ${e.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="h-5 w-5 text-primary" />
        <h2 className="text-xl font-semibold">Daily Mood Check-in</h2>
      </div>
      
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          <span>How are you feeling today? ({today})</span>
        </div>
        
        <div className="grid grid-cols-5 gap-2">
          {moods.map((m) => (
            <Button
              key={m.value}
              variant={selected === m.value ? "default" : "outline"}
              className={`h-16 w-full flex-col gap-1 transition-all duration-200 ${
                selected === m.value 
                  ? "ring-2 ring-primary ring-offset-2 scale-105" 
                  : `${m.color} dark:bg-muted dark:border-border`
              }`}
              onClick={() => setSelected(m.value)}
              aria-label={m.name}
            >
              <span className="text-2xl">{m.label}</span>
              <span className="text-xs font-medium">{m.name}</span>
            </Button>
          ))}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Optional journal entry</label>
          <Textarea
            placeholder="What's on your mind? Share your thoughts, challenges, or wins..."
            value={journal}
            onChange={(e)=>setJournal(e.target.value.slice(0,500))}
            className="min-h-[100px] resize-none"
          />
          <div className="flex justify-between items-center text-xs text-muted-foreground">
            <span>Express yourself freely - this helps our AI provide better support</span>
            <span>{journal.length}/500</span>
          </div>
        </div>

        <Button 
          onClick={submit} 
          disabled={saving || !selected} 
          className="w-full font-semibold"
          size="lg"
        >
          {saving ? (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Saving...
            </div>
          ) : "Save Today's Mood"}
        </Button>

        {lastEntry && (
          <div className="p-3 rounded-lg bg-muted/50 border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Last entry:</span>
                <Badge variant="secondary">
                  {lastEntry.mood_label}
                </Badge>
              </div>
              <span className="text-xs text-muted-foreground">
                {new Date(lastEntry.created_at).toLocaleDateString()}
              </span>
            </div>
            {lastEntry.journal_entry && (
              <p className="text-sm text-muted-foreground mt-2 italic">
                "{lastEntry.journal_entry.slice(0, 100)}{lastEntry.journal_entry.length > 100 ? '...' : ''}"
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
