import { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { supabase } from "@/integrations/supabase/untyped";
import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Pie, PieChart, Cell, ResponsiveContainer } from "recharts";

interface Goal {
  id: string;
  title: string;
  description: string;
  category: string;
  target_hours: number;
  progress_percentage: number;
  deadline: string | null;
}

export default function ProgressDashboard() {
  const qc = useQueryClient();
  const [dateOpen, setDateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [targetHours, setTargetHours] = useState(10);
  const [deadline, setDeadline] = useState<Date | undefined>(undefined);

  const goalsQuery = useQuery({
    queryKey: ["goals"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [] as Goal[];
      const { data, error } = await supabase
        .from("study_goals")
        .select("id,title,description,category,target_hours,progress_percentage,deadline")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Goal[];
    },
  });

  const addMutation = useMutation({
    mutationFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const { error } = await supabase.from("study_goals").insert({
        user_id: user.id,
        title: title.trim(),
        description: description.trim(),
        category: 'general',
        target_hours: Math.max(1, targetHours),
        deadline: deadline ? deadline.toISOString().split('T')[0] : null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Goal added");
      setTitle(""); setDescription(""); setTargetHours(10); setDeadline(undefined);
      qc.invalidateQueries({ queryKey: ["goals"] });
    },
    onError: (e: any) => toast.error(`Error: ${e.message}`),
  });

  const incMutation = useMutation({
    mutationFn: async (g: Goal) => {
      const nextProgress = Math.min(100, g.progress_percentage + 10);
      const { error } = await supabase.from("study_goals").update({ progress_percentage: nextProgress }).eq("id", g.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["goals"] }),
  });

  const delMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("study_goals").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["goals"] }),
  });

  const pieData = useMemo(() => {
    const totals = goalsQuery.data?.reduce((acc, g) => {
      acc.completed += g.progress_percentage;
      acc.remaining += Math.max(0, 100 - g.progress_percentage);
      return acc;
    }, { completed: 0, remaining: 0 }) || { completed: 0, remaining: 0 };
    return [
      { name: "Completed", value: totals.completed },
      { name: "Remaining", value: totals.remaining },
    ];
  }, [goalsQuery.data]);

  return (
    <div>
      <h2 className="text-xl font-semibold mb-3">Study Goals</h2>
      <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <Label>Title</Label>
                <Input value={title} onChange={(e)=>setTitle(e.target.value)} placeholder="e.g. Complete React Course" />
              </div>
              <div className="col-span-2">
                <Label>Description</Label>
                <Input value={description} onChange={(e)=>setDescription(e.target.value)} placeholder="e.g. Learn React fundamentals and build projects" />
              </div>
              <div>
                <Label>Target Hours</Label>
                <Input type="number" min={1} value={targetHours} onChange={(e)=>setTargetHours(parseInt(e.target.value||"10",10))} />
              </div>
              <div>
              <Label>Deadline</Label>
              <Popover open={dateOpen} onOpenChange={setDateOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {deadline ? format(deadline, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={deadline}
                    onSelect={(d)=>{ setDeadline(d); setDateOpen(false); }}
                    initialFocus
                    className={cn("p-3 pointer-events-auto")}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
          <Button onClick={()=>addMutation.mutate()} disabled={addMutation.isPending || !title.trim()}>Add Goal</Button>
        </div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80}>
                {pieData.map((entry, idx) => (
                  <Cell key={`cell-${idx}`} fill={idx === 0 ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))"} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <p className="text-xs text-muted-foreground mt-2">Overall progress</p>
        </div>
      </div>

      <div className="mt-4 grid gap-3">
        {goalsQuery.data?.map((g) => (
          <div key={g.id} className="rounded-md border p-3 flex items-center justify-between">
            <div>
              <div className="font-medium">{g.title}</div>
              <div className="text-sm text-muted-foreground">{g.progress_percentage}% complete • {g.target_hours}h target{g.deadline ? ` • due ${format(new Date(g.deadline), "PPP")}` : ""}</div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={()=>incMutation.mutate(g)} disabled={g.progress_percentage>=100}>+10%</Button>
              <Button variant="destructive" onClick={()=>delMutation.mutate(g.id)}>Delete</Button>
            </div>
          </div>
        ))}
        {!goalsQuery.data?.length && (
          <p className="text-sm text-muted-foreground">No goals yet. Add your first one above.</p>
        )}
      </div>
    </div>
  );
}
