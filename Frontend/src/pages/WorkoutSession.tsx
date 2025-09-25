import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dumbbell, ListChecks, Timer, Flame } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export default function WorkoutSession() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: templates, isLoading } = useQuery({
    queryKey: ["workout-templates"],
    queryFn: async () => (await api.get("/workouts/templates")).data,
  });

  const template = (templates || []).find((t: any) => t._id === id);

  const [startedAt] = useState<Date>(new Date());
  const [lastResumeAt, setLastResumeAt] = useState<Date>(new Date());
  const [accumulatedMs, setAccumulatedMs] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [notes, setNotes] = useState("");
  const [caloriesInput, setCaloriesInput] = useState("");
  const [finishDialogOpen, setFinishDialogOpen] = useState(false);
  const intervalRef = useRef<number | null>(null);
  const [tick, setTick] = useState(0);

  const elapsedMs = useMemo(() => {
    const runningChunk = isPaused ? 0 : (Date.now() - lastResumeAt.getTime());
    return accumulatedMs + runningChunk;
  }, [tick, isPaused, lastResumeAt, accumulatedMs]);
  const elapsedMin = Math.max(0, Math.floor(elapsedMs / 60000));

  // Simple calorie estimation. Could be improved by per-template intensity.
  const caloriesPerMin = useMemo(() => {
    const name: string = template?.name?.toLowerCase?.() || "";
    if (name.includes("hiit") || name.includes("crossfit") || name.includes("circuit")) return 12;
    if (name.includes("cardio") || name.includes("run") || name.includes("cycling")) return 10;
    if (name.includes("legs") || name.includes("back") || name.includes("chest")) return 9;
    return 8;
  }, [template]);
  const estCalories = Math.max(0, Math.round(elapsedMin * caloriesPerMin));

  useEffect(() => {
    if (isPaused) return () => { if (intervalRef.current) window.clearInterval(intervalRef.current); };
    intervalRef.current = window.setInterval(() => setTick((t) => t + 1), 1000);
    return () => { if (intervalRef.current) window.clearInterval(intervalRef.current); };
  }, [isPaused]);

  const finishMutation = useMutation({
    mutationFn: async () => api.post('/workouts/finish', {
      templateId: id,
      startedAt: startedAt.toISOString(),
      finishedAt: new Date().toISOString(),
      caloriesBurned: Number(caloriesInput) || estCalories,
      notes,
    }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["workout-templates"] }),
        queryClient.invalidateQueries({ queryKey: ["recent-activity"] }),
        queryClient.invalidateQueries({ queryKey: ["calories-week"] }),
        queryClient.invalidateQueries({ queryKey: ["workouts-week"] }),
        queryClient.invalidateQueries({ queryKey: ["goal","workouts"] }),
        queryClient.invalidateQueries({ queryKey: ["goal","calories"] }),
        queryClient.invalidateQueries({ queryKey: ["streak"] }),
        queryClient.invalidateQueries({ queryKey: ["summary"] }),
      ]);
      navigate('/workouts');
    }
  });

  const openFinish = () => {
    if (intervalRef.current) window.clearInterval(intervalRef.current);
    // if finishing while running, capture the final chunk into accumulated
    if (!isPaused) {
      setAccumulatedMs(prev => prev + (Date.now() - lastResumeAt.getTime()));
      setIsPaused(true);
    }
    setCaloriesInput(String(estCalories));
    setFinishDialogOpen(true);
  };

  const handleDialogOpenChange = (open: boolean) => {
    setFinishDialogOpen(open);
    if (!open) {
      // resume timer if user closed the dialog without saving
      if (!finishMutation.isPending) {
        setLastResumeAt(new Date());
        setIsPaused(false);
        intervalRef.current = window.setInterval(() => setTick((t) => t + 1), 1000);
      }
    }
  };

  const togglePause = () => {
    if (isPaused) {
      // resume
      setLastResumeAt(new Date());
      setIsPaused(false);
    } else {
      // pause and accumulate
      setAccumulatedMs(prev => prev + (Date.now() - lastResumeAt.getTime()));
      setIsPaused(true);
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-4 lg:p-6">
        <div>Loading...</div>
      </div>
    );
  }

  if (!template) {
    return (
      <div className="min-h-screen bg-background p-4 lg:p-6">
        <Card className="shadow-card">
          <CardContent className="p-6">
            <div className="text-sm">Template not found.</div>
            <div className="pt-4">
              <Button variant="outline" onClick={() => navigate('/workouts')}>Back</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="relative h-44 sm:h-56 bg-gradient-to-r from-primary/90 via-primary to-primary/80 rounded-b-2xl overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.15),transparent)]" />
        <div className="relative h-full flex flex-col justify-between px-4 sm:px-6 py-4 text-primary-foreground">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wide opacity-90">
              <Dumbbell className="h-4 w-4" />
              <span>Active Session</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold drop-shadow">{template.name}</h1>
            <div className="flex items-center gap-2 text-sm opacity-90">
              {template.muscleGroup && <Badge variant="secondary">{template.muscleGroup}</Badge>}
              <span className="opacity-80">•</span>
              <span>{(template.exercises || []).length} exercises</span>
              {template.estimatedDurationMin ? (
                <>
                  <span className="opacity-80">•</span>
                  <span>{template.estimatedDurationMin} min est.</span>
                </>
              ) : null}
            </div>
          </div>
          <div className="grid gap-2">
            <div className="text-right">
              <div className="text-xs opacity-90">Timer</div>
              <div className="text-2xl sm:text-3xl font-semibold tabular-nums tracking-tight">{new Date(elapsedMs).toISOString().substring(11,19)}</div>
            </div>
            {template.estimatedDurationMin ? (
              <div className="grid gap-1">
                <Progress value={Math.min(100, Math.round((elapsedMin / (template.estimatedDurationMin || 1)) * 100))} className="h-2 bg-white/20" />
                <div className="text-[11px] opacity-90 flex items-center justify-between">
                  <span>{elapsedMin} / {template.estimatedDurationMin} min</span>
                  <span>{Math.min(100, Math.round((elapsedMin / (template.estimatedDurationMin || 1)) * 100))}%</span>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="p-4 lg:p-6 space-y-4 pb-28">
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-lg">Session Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              <div>
                <div className="text-xs text-muted-foreground mb-2">Exercises</div>
                <div className="flex flex-wrap gap-2">
                  {(template.exercises || []).length > 0 ? (
                    (template.exercises || []).map((ex: string, idx: number) => (
                      <Badge key={idx} variant="outline" className="text-xs">{ex}</Badge>
                    ))
                  ) : (
                    <div className="flex items-center text-sm text-muted-foreground"><ListChecks className="h-4 w-4 mr-2" />No exercises listed</div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="rounded-lg border p-3 shadow-sm bg-card/50">
                  <div className="text-xs text-muted-foreground flex items-center justify-between">
                    <span>Elapsed</span>
                    {isPaused && <span className="text-[10px] rounded px-1 py-0.5 border">Paused</span>}
                  </div>
                  <div className="text-lg font-semibold">{elapsedMin} min</div>
                </div>
                <div className="rounded-lg border p-3 shadow-sm bg-card/50">
                  <div className="flex items-center justify-between">
                    <div className="text-xs text-muted-foreground">Est. Calories</div>
                    <Flame className="h-4 w-4 text-primary" />
                  </div>
                  <div className="text-lg font-semibold">{estCalories}</div>
                </div>
                <div className="rounded-lg border p-3 hidden sm:block shadow-sm bg-card/50">
                  <div className="text-xs text-muted-foreground">Exercises</div>
                  <div className="text-lg font-semibold">{(template.exercises || []).length}</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sticky bottom bar */}
        <div className="fixed bottom-0 left-0 right-0 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 p-4">
          <div className="max-w-5xl mx-auto grid grid-cols-3 gap-3">
            <Button variant="outline" className="col-span-1" onClick={() => navigate(-1)}>Back</Button>
            <Button variant={isPaused ? "energy" : "secondary"} className="col-span-1" onClick={togglePause}>{isPaused ? 'Resume' : 'Pause'}</Button>
            <Button className="col-span-1" variant="hero" onClick={openFinish}>Finish</Button>
          </div>
        </div>
      </div>

      {/* Finish Dialog */}
      <Dialog open={finishDialogOpen} onOpenChange={handleDialogOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Finish Workout</DialogTitle>
            <DialogDescription>Review and save this session.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3">
            <div className="text-center">
              <div className="text-2xl font-semibold tabular-nums">{new Date(elapsedMs).toISOString().substring(11,19)}</div>
              <div className="text-xs text-muted-foreground">Live timer</div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs text-muted-foreground">Duration</div>
                <div className="text-lg font-semibold">{elapsedMin} min</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Calories</div>
                <Input type="number" inputMode="numeric" value={caloriesInput} onChange={(e) => setCaloriesInput(e.target.value)} placeholder={String(estCalories)} />
              </div>
            </div>
            <div className="grid gap-1">
              <label className="text-sm">Notes (optional)</label>
              <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g., Hit a PR on bench" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => handleDialogOpenChange(false)}>Back</Button>
            <Button onClick={() => finishMutation.mutate()} disabled={finishMutation.isPending}>Save Log</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}


