import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "@/components/ui/use-toast";
import { useLocation, useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import {
  Play,
  Plus,
  Clock,
  Dumbbell,
  Target,
  Search,
  Filter,
  Timer
} from "lucide-react";

export default function Workouts() {
  const [searchQuery, setSearchQuery] = useState("");
  const [openTemplateDialog, setOpenTemplateDialog] = useState(false);
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [tplName, setTplName] = useState("");
  const [tplDay, setTplDay] = useState("");
  const [tplMuscle, setTplMuscle] = useState("");
  const [tplExercises, setTplExercises] = useState<string>("");
  const [tplDuration, setTplDuration] = useState<number>(0);

  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<Date | null>(null);
  const [notes, setNotes] = useState("");
  const [finishDialogOpen, setFinishDialogOpen] = useState(false);
  const intervalRef = useRef<number | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [editLogDialogOpen, setEditLogDialogOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<any | null>(null);
  const [logNotes, setLogNotes] = useState("");
  const [logCalories, setLogCalories] = useState<number>(0);

  const location = useLocation() as any;
  const navigate = useNavigate();
  useEffect(() => { if (location?.state?.openCreate) { openCreateTemplate(); } }, [location]);

  const queryClient = useQueryClient();

  // Templates
  const { data: templates, isLoading: templatesLoading, error: templatesError } = useQuery({
    queryKey: ["workout-templates"],
    queryFn: async () => (await api.get("/workouts/templates")).data,
  });

  // Recent PR/Notes
  const { data: recentLogs } = useQuery({
    queryKey: ["workout-logs-notes"],
    queryFn: async () => (await api.get("/workouts/logs", { params: { limit: 8 } })).data,
    staleTime: 30_000
  });

  const updateLog = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: any }) => (await api.put(`/workouts/logs/${id}`, payload)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workout-logs-notes"] });
      setEditLogDialogOpen(false);
      setEditingLog(null);
    }
  });
  const deleteLog = useMutation({
    mutationFn: async (id: string) => (await api.delete(`/workouts/logs/${id}`)).data,
    onSuccess: () => {
      toast({ description: "Entry removed" });
      queryClient.invalidateQueries({ queryKey: ["workout-logs-notes"] });
    }
  });

  const openCreateTemplate = () => {
    setEditingTemplateId(null);
    setTplName("");
    setTplDay("");
    setTplMuscle("");
    setTplExercises("");
    setTplDuration(0);
    setOpenTemplateDialog(true);
  };

  const openEditTemplate = (tpl: any) => {
    setEditingTemplateId(tpl._id);
    setTplName(tpl.name || "");
    setTplDay(tpl.day || "");
    setTplMuscle(tpl.muscleGroup || "");
    setTplExercises((tpl.exercises || []).join(", "));
    setTplDuration(tpl.estimatedDurationMin || 0);
    setOpenTemplateDialog(true);
  };

  const createTemplate = useMutation({
    mutationFn: async (payload: any) => (await api.post("/workouts/templates", payload)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["workout-templates"] })
  });
  const updateTemplate = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: any }) => (await api.put(`/workouts/templates/${id}`, payload)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["workout-templates"] })
  });
  const deleteTemplate = useMutation({
    mutationFn: async (id: string) => (await api.delete(`/workouts/templates/${id}`)).data,
    onSuccess: () => {
      toast({ description: "Template removed" });
      queryClient.invalidateQueries({ queryKey: ["workout-templates"] });
      setDeleteDialogOpen(false);
      setDeleteTarget(null);
    },
    onError: (err: any) => {
      toast({ description: err?.response?.data?.message || "Failed to remove template" });
    }
  });

  const submitTemplate = () => {
    const payload = {
      name: tplName.trim() || "Workout",
      day: tplDay.trim(),
      muscleGroup: tplMuscle.trim(),
      exercises: tplExercises.split(',').map(s => s.trim()).filter(Boolean),
      estimatedDurationMin: Number(tplDuration) || 0,
    };
    if (editingTemplateId) updateTemplate.mutate({ id: editingTemplateId, payload }); else createTemplate.mutate(payload);
    setOpenTemplateDialog(false);
  };

  // Session timer
  const isActive = !!activeTemplateId && !!startedAt;
  const elapsedMs = useMemo(() => isActive ? Date.now() - (startedAt as Date).getTime() : 0, [isActive, startedAt]);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!isActive) return;
    intervalRef.current = window.setInterval(() => setTick(t => t + 1), 1000);
    return () => { if (intervalRef.current) window.clearInterval(intervalRef.current); };
  }, [isActive]);

  const startWorkout = (tplId: string) => {
    setActiveTemplateId(tplId);
    setStartedAt(new Date());
    setNotes("");
  };

  const finishWorkout = () => {
    setFinishDialogOpen(true);
  };

  const finishMutation = useMutation({
    mutationFn: async ({ caloriesBurned }: { caloriesBurned: number }) => api.post('/workouts/finish', {
      templateId: activeTemplateId,
      startedAt: startedAt?.toISOString(),
      finishedAt: new Date().toISOString(),
      caloriesBurned,
      notes,
    }),
    onSuccess: async () => {
      setFinishDialogOpen(false);
      setActiveTemplateId(null);
      setStartedAt(null);
      setNotes("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["workout-templates"] }),
        queryClient.invalidateQueries({ queryKey: ["recent-activity"] }),
        queryClient.invalidateQueries({ queryKey: ["calories-week"] }),
        queryClient.invalidateQueries({ queryKey: ["workouts-week"] }),
        queryClient.invalidateQueries({ queryKey: ["goal","workouts"] }),
        queryClient.invalidateQueries({ queryKey: ["goal","calories"] }),
      ]);
    }
  });

  const elapsedMin = Math.max(0, Math.round(elapsedMs / 60000));
  const estCalories = Math.max(0, Math.round(elapsedMin * 8));

  const filteredTemplates = (templates || []).filter((t: any) => {
    const q = searchQuery.toLowerCase();
    return !q || (t.name || '').toLowerCase().includes(q) || (t.muscleGroup || '').toLowerCase().includes(q) || (t.exercises || []).some((e: string) => e.toLowerCase().includes(q));
  });

  const lastCompletedText = (d?: string | Date | null) => {
    if (!d) return "—";
    const dt = new Date(d);
    const diff = Math.round((Date.now() - dt.getTime()) / (1000*60*60*24));
    if (diff <= 0) return "Today";
    if (diff === 1) return "Yesterday";
    return `${diff} days ago`;
  };

  const activeTemplate = (templates || []).find((t: any) => t._id === activeTemplateId);

  return (
    <div className="min-h-screen bg-background p-4 lg:p-6">
      <div className="space-y-6">
        {isActive && (
          <Card className="shadow-card border-primary/30">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <CardTitle className="text-xl flex items-center gap-2">
                  <Dumbbell className="h-5 w-5" />
                  {activeTemplate?.name || 'Active Workout'}
                </CardTitle>
                <div className="text-sm text-muted-foreground">
                  {(activeTemplate?.exercises || []).join(', ') || '—'}
                </div>
              </div>
              <div className="text-2xl font-semibold tabular-nums flex items-center gap-2">
                <Timer className="h-5 w-5" />
                {new Date(elapsedMs).toISOString().substring(11,19)}
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-muted-foreground">Elapsed</div>
                  <div className="text-lg font-semibold">{elapsedMin} min</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Est. Calories</div>
                  <div className="text-lg font-semibold">{estCalories}</div>
                </div>
              </div>
              <div className="pt-4">
                <Button variant="hero" size="lg" className="w-full" onClick={finishWorkout}>
                  Finish Workout
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Workouts</h1>
            <p className="text-muted-foreground">Track and manage your fitness routines</p>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="energy" size="lg" onClick={openCreateTemplate}>
              <Plus className="h-5 w-5 mr-2" />
              Create Workout
            </Button>
          </div>
        </div>

        {/* Backend data status */}
        <div className="text-sm text-muted-foreground">
          {templatesLoading && <div>Loading templates...</div>}
          {templatesError && <div className="text-red-500">Failed to load templates</div>}
          {!!templates && <div>Templates: {templates.length}</div>}
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search workouts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button variant="outline" size="lg">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
        </div>

        <Tabs defaultValue="templates" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="templates">Templates</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>

          <TabsContent value="templates" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredTemplates.map((workout: any) => (
                <Card key={workout._id} className="shadow-card hover:shadow-lg transition-smooth">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{workout.name}</CardTitle>
                      <div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
                          <span className="flex items-center">
                            <Target className="h-4 w-4 mr-1" />
                            {(workout.exercises || []).length} exercises
                          </span>
                          <span className="flex items-center">
                            <Clock className="h-4 w-4 mr-1" />
                            {workout.estimatedDurationMin ? `${workout.estimatedDurationMin} min` : '—'}
                          </span>
                        </div>
                      </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="sm" onClick={() => openEditTemplate(workout)}>
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => { setDeleteTarget(workout); setDeleteDialogOpen(true); }}
                        disabled={deleteTemplate.isPending}
                      >
                        Remove
                      </Button>
                    </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                    <div className="flex flex-wrap gap-1">
                      {(workout.muscleGroup ? [workout.muscleGroup] : []).filter(Boolean).map((group: string) => (
                        <Badge key={group} variant="secondary" className="text-xs">
                          {group}
                        </Badge>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {(workout.exercises || []).map((ex: string, idx: number) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {ex}
                        </Badge>
                      ))}
                    </div>
                      <div className="text-xs text-muted-foreground">
                        {workout.day ? `Day: ${workout.day}` : ''}
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="text-sm space-x-3">
                          <span>
                            <span className="text-muted-foreground">Last: </span>
                            <span>{lastCompletedText(workout.lastCompletedAt)}</span>
                          </span>
                          <span>
                            <span className="text-muted-foreground">Duration: </span>
                            <span>{workout.lastDurationMin ? `${workout.lastDurationMin} min` : '—'}</span>
                          </span>
                        </div>
                      </div>
                      <div className="flex space-x-2 pt-2">
                        <Button variant="hero" className="flex-1" onClick={() => navigate(`/workouts/session/${workout._id}`)}>
                          <Play className="h-4 w-4 mr-2" />
                          Start Workout
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          

          <TabsContent value="history" className="space-y-4">
            <div className="text-sm text-muted-foreground">History view coming soon.</div>
          </TabsContent>
        </Tabs>

        {/* Recent PR Notes Section */}
        <div className="mt-6">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="text-lg">Recent Personal Records & Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {(recentLogs || []).map((log: any) => {
                  const when = new Date(log.timestamp);
                  return (
                    <div key={log._id} className="group relative rounded-xl border p-4 bg-gradient-to-br from-card to-muted/50 hover:shadow-lg transition-smooth">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-sm font-semibold truncate">{log.workoutType || 'Workout'}</div>
                          <div className="text-xs text-muted-foreground">{when.toLocaleString()}</div>
                        </div>
                        <div className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-smooth flex items-center gap-2">
                          <Button size="sm" variant="outline" onClick={() => { setEditingLog(log); setLogNotes(log.notes || ""); setLogCalories(log.caloriesBurned || 0); setEditLogDialogOpen(true); }}>Edit</Button>
                          <Button size="sm" variant="destructive" onClick={() => deleteLog.mutate(log._id)}>Remove</Button>
                        </div>
                      </div>
                      <div className="mt-2 text-sm break-words">{log.notes}</div>
                      <div className="mt-3 text-xs text-muted-foreground flex items-center justify-between">
                        <span className="rounded-full border px-2 py-0.5">{log.durationMin || 0} min</span>
                        <span className="rounded-full border px-2 py-0.5">{log.caloriesBurned || 0} cal</span>
                      </div>
                    </div>
                  );
                })}
                {(!recentLogs || recentLogs.length === 0) && (
                  <div className="text-sm text-muted-foreground">No notes yet. Finish a workout and add a note to see it here.</div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Edit Log Dialog */}
        <Dialog open={editLogDialogOpen} onOpenChange={setEditLogDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Note</DialogTitle>
              <DialogDescription>Update your note and calories.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-3">
              <div className="grid gap-1">
                <label className="text-sm">Notes</label>
                <Input value={logNotes} onChange={(e) => setLogNotes(e.target.value)} placeholder="Updated note" />
              </div>
              <div className="grid gap-1">
                <label className="text-sm">Calories</label>
                <Input type="number" inputMode="numeric" value={logCalories} onChange={(e) => setLogCalories(Number(e.target.value || 0))} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditLogDialogOpen(false)}>Cancel</Button>
              <Button onClick={() => editingLog && updateLog.mutate({ id: editingLog._id, payload: { notes: logNotes, caloriesBurned: logCalories } })} disabled={updateLog.isPending}>Save</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Create/Edit Template Dialog */}
        <Dialog open={openTemplateDialog} onOpenChange={setOpenTemplateDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingTemplateId ? 'Edit Workout Template' : 'Create Workout Template'}</DialogTitle>
              <DialogDescription>Define day, muscle group, exercises, and estimated duration.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-3">
              <div className="grid gap-1">
                <label className="text-sm">Name</label>
                <Input value={tplName} onChange={(e) => setTplName(e.target.value)} placeholder="e.g., Push Day" />
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <div className="grid gap-1">
                  <label className="text-sm">Day</label>
                  <Input value={tplDay} onChange={(e) => setTplDay(e.target.value)} placeholder="e.g., Monday" />
                </div>
                <div className="grid gap-1 sm:col-span-2">
                  <label className="text-sm">Muscle Group</label>
                  <Input value={tplMuscle} onChange={(e) => setTplMuscle(e.target.value)} placeholder="e.g., Chest" />
                </div>
              </div>
              <div className="grid gap-1">
                <label className="text-sm">Exercises (comma-separated)</label>
                <Input value={tplExercises} onChange={(e) => setTplExercises(e.target.value)} placeholder="Bench Press, Incline DB Press" />
              </div>
              <div className="grid gap-1">
                <label className="text-sm">Estimated Duration (min)</label>
                <Input type="number" inputMode="numeric" value={tplDuration} onChange={(e) => setTplDuration(Number(e.target.value || 0))} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpenTemplateDialog(false)}>Cancel</Button>
              <Button onClick={submitTemplate}>Save</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Remove Template Confirmation */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Remove this template?</AlertDialogTitle>
              <AlertDialogDescription>
                {deleteTarget?.name ? `"${deleteTarget.name}" will be permanently deleted.` : 'This template will be permanently deleted.'}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={deleteTemplate.isPending}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deleteTarget && deleteTemplate.mutate(deleteTarget._id)}
                disabled={deleteTemplate.isPending}
              >
                OK
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Finish Workout Dialog */}
        <Dialog open={finishDialogOpen} onOpenChange={setFinishDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Finish Workout</DialogTitle>
              <DialogDescription>Review session details and save the workout log.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-3">
              <div className="text-center">
                {startedAt && (
                  <div className="text-2xl font-semibold tabular-nums">{new Date(elapsedMs).toISOString().substring(11,19)}</div>
                )}
                <div className="text-xs text-muted-foreground">Live timer</div>
                <div className="text-xs text-muted-foreground">{(activeTemplate?.exercises || []).join(', ') || '—'}</div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-xs text-muted-foreground">Duration</div>
                  <div className="text-lg font-semibold">{elapsedMin} min</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Calories</div>
                  <div className="text-lg font-semibold">{estCalories}</div>
                </div>
              </div>
              <div className="grid gap-1">
                <label className="text-sm">Notes</label>
                <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setFinishDialogOpen(false)}>Cancel</Button>
              <Button onClick={() => finishMutation.mutate({ caloriesBurned: estCalories })}>Save Log</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}