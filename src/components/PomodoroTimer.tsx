import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/untyped";

export default function PomodoroTimer() {
  const [work, setWork] = useState(25);
  const [rest, setRest] = useState(5);
  const [cycle, setCycle] = useState<"work"|"break">("work");
  const [secondsLeft, setSecondsLeft] = useState(work*60);
  const [running, setRunning] = useState(false);
  const [count, setCount] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(()=>{ setSecondsLeft(work*60); }, [work]);

  useEffect(()=>{
    if (!running) return;
    timerRef.current = window.setInterval(()=>{
      setSecondsLeft((s)=>{
        if (s>1) return s-1;
        // flip cycle
        const nextCycle = cycle === "work" ? "break" : "work";
        if (cycle === "work") setCount((c)=>c+1);
        setCycle(nextCycle);
        const next = (nextCycle === "work" ? work : rest) * 60;
        return next;
      });
    }, 1000) as unknown as number;
    return ()=>{ if (timerRef.current) window.clearInterval(timerRef.current); };
  }, [running, cycle, work, rest]);

  const reset = () => {
    setRunning(false);
    if (timerRef.current) window.clearInterval(timerRef.current);
    setCycle("work");
    setSecondsLeft(work*60);
  };

  const saveSession = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const { error } = await supabase.from("pomodoro_sessions").insert({
        user_id: user.id,
        work_minutes: work,
        break_minutes: rest,
        cycles: count,
        completed: true,
        ended_at: new Date().toISOString(),
      });
      if (error) throw error;
      toast({ title: "Session saved" });
      setCount(0);
    } catch (e: any) {
      toast({ title: "Error", description: e.message });
    }
  };

  const mm = String(Math.floor(secondsLeft/60)).padStart(2,'0');
  const ss = String(secondsLeft%60).padStart(2,'0');

  return (
    <div>
      <h2 className="text-xl font-semibold mb-3">Pomodoro Timer</h2>
      <div className="flex items-center gap-3 mb-3">
        <Input type="number" min={1} value={work} onChange={(e)=>setWork(parseInt(e.target.value||"25",10))} className="w-24" aria-label="Work minutes" />
        <span>work /</span>
        <Input type="number" min={1} value={rest} onChange={(e)=>setRest(parseInt(e.target.value||"5",10))} className="w-24" aria-label="Break minutes" />
        <span>break</span>
      </div>
      <div className="text-center mb-3">
        <div className="text-5xl font-mono">{mm}:{ss}</div>
        <p className="text-sm text-muted-foreground">Current: {cycle === "work" ? "Focus" : "Break"}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={()=>setRunning(true)} disabled={running}>Start</Button>
        <Button variant="secondary" onClick={()=>setRunning(false)} disabled={!running}>Pause</Button>
        <Button variant="outline" onClick={reset}>Reset</Button>
        <Button variant="secondary" onClick={saveSession} disabled={count===0}>Save Session</Button>
      </div>
    </div>
  );
}
