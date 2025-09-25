import { StatsCard } from "@/components/dashboard/StatsCard";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation, useNavigate } from "react-router-dom";
import { Progress } from "@/components/ui/progress";
import {
  Flame,
  Target,
  Activity,
  TrendingUp,
  Calendar,
  Award
} from "lucide-react";
import heroImage from "@/assets/gym-hero.jpg";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import React from "react";

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: summary } = useQuery({ queryKey: ["summary"], queryFn: async () => (await api.get("/auth/summary")).data, retry: false });
  const { data: streakData } = useQuery({ queryKey: ["streak"], queryFn: async () => (await api.get("/activity/streak")).data, retry: false });
  const { data: calories } = useQuery({ queryKey: ["calories-week"], queryFn: async () => (await api.get("/user/summary/calories", { params: { week: "current" } })).data, retry: false });
  const { data: workouts } = useQuery({ queryKey: ["workouts-week"], queryFn: async () => (await api.get("/user/summary/workouts", { params: { week: "current" } })).data, retry: false });
  const { data: latestWeight } = useQuery({ queryKey: ["weight-latest"], queryFn: async () => (await api.get("/user/weight/latest")).data, retry: false });
  const { data: personalRecord } = useQuery({ queryKey: ["streak-pr"], queryFn: async () => (await api.get("/user/streak/personal-record")).data, retry: false });

  // Weekly goals queries
  const { data: workoutsGoal } = useQuery({ queryKey: ["goal","workouts"], queryFn: async () => (await api.get("/user/goals/workouts")).data });
  const { data: caloriesGoal } = useQuery({ queryKey: ["goal","calories"], queryFn: async () => (await api.get("/user/goals/calories")).data });
  const { data: caloriesIntakeGoal } = useQuery({ queryKey: ["goal","calories-intake"], queryFn: async () => (await api.get("/user/goals/calories-intake")).data });
  const { data: proteinGoal } = useQuery({ queryKey: ["goal","protein"], queryFn: async () => (await api.get("/user/goals/protein")).data });

  // Update goal mutations
  const updateWorkoutsGoal = useMutation({
    mutationFn: async (target: number) => api.put("/user/goals/workouts", { target }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["goal","workouts"] })
  });
  const updateCaloriesGoal = useMutation({
    mutationFn: async (target: number) => api.put("/user/goals/calories", { target }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["goal","calories"] })
  });
  const updateCaloriesIntakeGoal = useMutation({
    mutationFn: async (target: number) => api.put("/user/goals/calories-intake", { target }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["goal","calories-intake"] })
  });
  const updateProteinGoal = useMutation({
    mutationFn: async (target: number) => api.put("/user/goals/protein", { target }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["goal","protein"] })
  });

  // Weekly schedule queries and state
  const { data: scheduleData } = useQuery({ queryKey: ["schedule-week"], queryFn: async () => (await api.get("/user/schedule/week")).data });
  const scheduleItems = (scheduleData?.items || []) as Array<{ dayOfWeek: string; muscleGroup: string; exercises: string[]; completed: boolean; }>;

  const [scheduleDialogOpen, setScheduleDialogOpen] = React.useState(false as boolean);
  const [draftSchedule, setDraftSchedule] = React.useState<Record<string, { muscleGroup: string; exercises: string }>>({});
  const saveSchedule = useMutation({
    mutationFn: async (plan: Array<{ dayOfWeek: string; muscleGroup: string; exercises: string[] }>) => api.put('/user/schedule/week', { plan }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["schedule-week"] }); setScheduleDialogOpen(false); }
  });

  React.useEffect(() => {
    const map: Record<string, { muscleGroup: string; exercises: string }> = {};
    const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    for (const d of days) {
      const found = scheduleItems.find(s => s.dayOfWeek === d);
      map[d] = {
        muscleGroup: found?.muscleGroup || '',
        exercises: (found?.exercises || []).join(', ')
      };
    }
    setDraftSchedule(map);
  }, [scheduleData]);

  const handleDraftChange = (day: string, field: 'muscleGroup' | 'exercises', value: string) => {
    setDraftSchedule(prev => ({ ...prev, [day]: { ...prev[day], [field]: value } }));
  };

  const confirmSaveSchedule = () => {
    const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const plan = days.map(d => ({
      dayOfWeek: d,
      muscleGroup: (draftSchedule[d]?.muscleGroup || '').trim(),
      exercises: (draftSchedule[d]?.exercises || '').split(',').map(s => s.trim()).filter(Boolean)
    }));
    saveSchedule.mutate(plan);
  };

  // Dialog state
  const [goalDialogOpen, setGoalDialogOpen] = React.useState(false as boolean);
  const [goalKind, setGoalKind] = React.useState<"workouts" | "calories" | "caloriesIntake" | "protein" | null>(null);
  const [goalInput, setGoalInput] = React.useState<string>("");

  const openGoalDialog = (kind: "workouts" | "calories" | "caloriesIntake" | "protein") => {
    setGoalKind(kind);
    const current = kind === "workouts" ? (workoutsGoal?.target || 7)
      : kind === "calories" ? (caloriesGoal?.target || 20000)
      : kind === "caloriesIntake" ? (caloriesIntakeGoal?.target || 14000)
      : (proteinGoal?.target || 600);
    setGoalInput(String(current));
    setGoalDialogOpen(true);
  };

  const submitGoalDialog = () => {
    const value = Number(goalInput);
    if (!Number.isFinite(value)) return;
    if (goalKind === "workouts") updateWorkoutsGoal.mutate(Math.round(value));
    if (goalKind === "calories") updateCaloriesGoal.mutate(Math.round(value));
    if (goalKind === "caloriesIntake") updateCaloriesIntakeGoal.mutate(Math.round(value));
    if (goalKind === "protein") updateProteinGoal.mutate(Math.round(value));
    setGoalDialogOpen(false);
  };

  const percent = (value: number, target: number) => {
    if (!target || target <= 0) return 0;
    return Math.min(100, Math.round((value / target) * 100));
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div 
        className="relative h-64 bg-cover bg-center bg-no-repeat rounded-xl mx-4 lg:mx-6 mt-4 lg:mt-6 overflow-hidden"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/30" />
        <div className="relative h-full flex items-center justify-between p-6 text-white">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">{(location.state as any)?.firstWelcome ? 'Welcome' : 'Welcome Back'}{user?.name ? `, ${user.name}` : ''}!</h1>
            <p className="text-lg opacity-90">{user?.onboarding?.basicInfo?.fitnessExperience ? `${user.onboarding.basicInfo.fitnessExperience} level` : 'Ready to crush your fitness goals today?'}</p>
            <div className="flex items-center space-x-4 mt-4">
              <Button variant="hero" size="lg" onClick={() => navigate('/workouts', { state: { openCreate: true } })}>
                Start Today's Workout
              </Button>
              <Button variant="glass" size="lg" onClick={() => navigate('/progress')}>
                View Progress
              </Button>
            </div>
          </div>
          <div className="hidden md:block text-right">
            <div className="text-4xl font-bold">Day {streakData?.streak || summary?.streak || 1}</div>
            <div className="text-sm opacity-75">Current Streak</div>
          </div>
        </div>
      </div>

      <div className="p-4 lg:p-6 space-y-6">
        {/* Stats Overview */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Calories Burned"
            value={(calories?.totalCalories || 0).toLocaleString()}
            change=""
            changeType="positive"
            icon={Flame}
            variant="primary"
          />
          <StatsCard
            title="Workouts This Week"
            value={String(workouts?.workoutsThisWeek || 0)}
            change=""
            changeType="positive"
            icon={Activity}
            variant="energy"
          />
          <StatsCard
            title="Current Weight"
            value={`${(latestWeight?.weight ?? summary?.startWeightKg) ?? "-"} kg`}
            change=""
            changeType="positive"
            icon={TrendingUp}
            variant="motivation"
          />
          <StatsCard
            title="Streak"
            value={`${streakData?.streak || summary?.streak || 1} days`}
            change={`Best: ${personalRecord?.personalRecord || summary?.highestStreak || 1}`}
            changeType="positive"
            icon={Award}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <div className="lg:col-span-1">
            <QuickActions />
          </div>

          {/* Recent Activity */}
          <div className="lg:col-span-2">
            <RecentActivity />
          </div>
        </div>

        {/* Weekly Goals Progress */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-5 w-5 text-primary" />
                <span>Weekly Goals</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>
                    Workouts ({String(workoutsGoal?.value || 0)}/{String(workoutsGoal?.target || 7)})
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-primary font-medium">{percent(workoutsGoal?.value || 0, workoutsGoal?.target || 7)}%</span>
                    <Button variant="ghost" size="sm" onClick={() => openGoalDialog("workouts")}>Edit</Button>
                  </div>
                </div>
                <Progress value={percent(workoutsGoal?.value || 0, workoutsGoal?.target || 7)} className="h-2" />
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>
                    Calories Intake ({(caloriesIntakeGoal?.value || 0).toLocaleString()}/{(caloriesIntakeGoal?.target || 14000).toLocaleString()})
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-secondary font-medium">{percent(caloriesIntakeGoal?.value || 0, caloriesIntakeGoal?.target || 14000)}%</span>
                    <Button variant="ghost" size="sm" onClick={() => openGoalDialog("caloriesIntake")}>Edit</Button>
                  </div>
                </div>
                <Progress value={percent(caloriesIntakeGoal?.value || 0, caloriesIntakeGoal?.target || 14000)} className="h-2" />
              </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>
                    Calories Burned ({(caloriesGoal?.value || 0).toLocaleString()}/{(caloriesGoal?.target || 20000).toLocaleString()})
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-primary font-medium">{percent(caloriesGoal?.value || 0, caloriesGoal?.target || 20000)}%</span>
                    <Button variant="ghost" size="sm" onClick={() => openGoalDialog("calories")}>Edit</Button>
                  </div>
                </div>
                <Progress value={percent(caloriesGoal?.value || 0, caloriesGoal?.target || 20000)} className="h-2" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>
                    Protein Goal ({String(Math.round(proteinGoal?.value || 0))}/{String(proteinGoal?.target || 600)}g)
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-secondary font-medium">{percent(proteinGoal?.value || 0, proteinGoal?.target || 600)}%</span>
                    <Button variant="ghost" size="sm" onClick={() => openGoalDialog("protein")}>Edit</Button>
                  </div>
                </div>
                <Progress value={percent(proteinGoal?.value || 0, proteinGoal?.target || 600)} className="h-2" />
              </div>

              <Dialog open={goalDialogOpen} onOpenChange={setGoalDialogOpen}>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>
                      {goalKind === 'workouts' && 'Edit Weekly Workouts Goal'}
                      {goalKind === 'calories' && 'Edit Weekly Calories Goal'}
                      {goalKind === 'caloriesIntake' && 'Edit Weekly Calories Intake Goal'}
                      {goalKind === 'protein' && 'Edit Weekly Protein Goal'}
                    </DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 py-2">
                    <div className="grid gap-2">
                      <Label htmlFor="goalTarget">
                        {goalKind === 'workouts' && 'Workouts per week'}
                        {goalKind === 'calories' && 'Calories per week'}
                        {goalKind === 'caloriesIntake' && 'Calories intake per week'}
                        {goalKind === 'protein' && 'Protein per week (g)'}
                      </Label>
                      <Input
                        id="goalTarget"
                        type="number"
                        inputMode="numeric"
                        value={goalInput}
                        onChange={(e) => setGoalInput(e.target.value)}
                        min={goalKind === 'workouts' ? 1 : 0}
                        max={goalKind === 'workouts' ? 14 : undefined}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setGoalDialogOpen(false)}>Cancel</Button>
                    <Button onClick={submitGoalDialog} disabled={
                      goalKind === 'workouts' ? (Number(goalInput) < 1 || Number(goalInput) > 14) : (Number(goalInput) < 0)
                    }>Save</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-primary" />
                <span>This Week's Schedule</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {scheduleItems.map((entry) => (
                  <div key={entry.dayOfWeek} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50">
                    <div className="flex items-center gap-3">
                      <input type="checkbox" checked={!!entry.completed} readOnly />
                      <div>
                        <div className="font-medium text-sm">{entry.dayOfWeek} {entry.muscleGroup ? `• ${entry.muscleGroup}` : ''}</div>
                        <div className="text-xs text-muted-foreground truncate max-w-[58vw] lg:max-w-[32vw]">
                          {(entry.exercises || []).join(', ') || 'No exercises set'}
                        </div>
                      </div>
                    </div>
                    <div className={`text-xs px-2 py-1 rounded-full ${entry.completed ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}`}>
                      {entry.completed ? "✓" : "○"}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex justify-end">
                <Button variant="outline" size="sm" onClick={() => setScheduleDialogOpen(true)}>Edit Schedule</Button>
              </div>

              <Dialog open={scheduleDialogOpen} onOpenChange={setScheduleDialogOpen}>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>This Week's Detailed Training Schedule</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4">
                    {['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].map((dow) => (
                      <div key={dow} className="grid sm:grid-cols-3 gap-3 items-start">
                        <div className="text-sm font-medium pt-2">{dow}</div>
                        <div className="grid gap-2">
                          <Label htmlFor={`mg-${dow}`}>Muscle Group</Label>
                          <Input id={`mg-${dow}`} value={draftSchedule[dow]?.muscleGroup || ''} onChange={(e) => handleDraftChange(dow, 'muscleGroup', e.target.value)} placeholder="e.g., Chest" />
                        </div>
                        <div className="grid gap-2 sm:col-span-1">
                          <Label htmlFor={`ex-${dow}`}>Exercises (comma-separated)</Label>
                          <Input id={`ex-${dow}`} value={draftSchedule[dow]?.exercises || ''} onChange={(e) => handleDraftChange(dow, 'exercises', e.target.value)} placeholder="Bench Press, Incline DB Press" />
                        </div>
                      </div>
                    ))}
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setScheduleDialogOpen(false)}>Cancel</Button>
                    <Button onClick={confirmSaveSchedule} disabled={saveSchedule.isPending}>Save</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}