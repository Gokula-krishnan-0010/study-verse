import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/untyped";

function localSuggestions(score: number) {
  const breathing = [
    "4-7-8 breathing: inhale 4, hold 7, exhale 8 (x4)",
    "Box breathing: 4 in, 4 hold, 4 out, 4 hold (x5)",
    "Coherent breathing: inhale/exhale 5s for 2 minutes",
  ];
  const selfCare = [
    "5-minute walk away from screens",
    "Drink water and stretch your shoulders",
    "Write 3 things you're grateful for",
  ];
  const focus = [
    "Pick one task and do a 25-minute focus sprint",
    "Silence notifications for the next session",
    "Break your task into 3 tiny steps and start with step 1",
  ];
  const pick = (arr: string[]) => arr[(score + arr.length) % arr.length];
  return { breathing: pick(breathing), selfCare: pick(selfCare), focus: pick(focus) };
}

export default function AISupport() {
  const [latestMood, setLatestMood] = useState<{ mood_score: number; journal_entry: string | null } | null>(null);
  const [suggestions, setSuggestions] = useState<{ breathing: string; selfCare: string; focus: string } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("mood_entries")
        .select("mood_score,journal_entry")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1);
      if (data?.length) setLatestMood(data[0]);
    };
    load();
  }, []);

  const generate = async () => {
    if (!latestMood) {
      toast.error("Add a mood first");
      return;
    }
    setLoading(true);
    try {
      // Try calling a Supabase Edge Function if available
      const res = await fetch("/functions/v1/ai-support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mood: latestMood.mood_score, journal: latestMood.journal_entry })
      });
      if (res.ok) {
        const json = await res.json();
        setSuggestions(json);
      } else {
        // Fallback to local heuristic suggestions
        setSuggestions(localSuggestions(latestMood.mood_score));
      }
    } catch {
      setSuggestions(localSuggestions(latestMood.mood_score));
    } finally {
      setLoading(false);
    }
  };

  const moodLabel = useMemo(() => {
    if (!latestMood) return "No mood yet";
    const map: Record<number,string> = {1:"Very Low",2:"Low",3:"Okay",4:"Good",5:"Great"};
    return `${map[latestMood.mood_score]}${latestMood.journal_entry ? " • has journal" : ""}`;
  }, [latestMood]);

  return (
    <div>
      <h2 className="text-xl font-semibold mb-3">AI Support</h2>
      <p className="text-sm text-muted-foreground mb-3">Latest mood: {moodLabel}</p>
      <Button onClick={generate} disabled={loading}>{loading ? "Thinking..." : "Get suggestions"}</Button>
      {suggestions && (
        <ul className="mt-3 text-sm list-disc pl-5 space-y-1">
          <li><strong>Breathing:</strong> {suggestions.breathing}</li>
          <li><strong>Self-care:</strong> {suggestions.selfCare}</li>
          <li><strong>Focus:</strong> {suggestions.focus}</li>
        </ul>
      )}
      <p className="text-xs text-muted-foreground mt-3">
        Tip: Add your OpenRouter API key as a Supabase Secret and deploy an Edge Function named "ai-support" to get smarter suggestions.
      </p>
    </div>
  );
}
