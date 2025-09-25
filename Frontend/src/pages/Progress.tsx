import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress as ProgressBar } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  TrendingUp,
  Camera,
  Plus,
  Calendar,
  Target,
  Scale,
  Ruler,
  Award,
  BarChart3,
  Camera as CameraIcon
} from "lucide-react";

const weightData = [
  { date: "2024-01-01", weight: 78.5 },
  { date: "2024-01-15", weight: 77.8 },
  { date: "2024-02-01", weight: 77.2 },
  { date: "2024-02-15", weight: 76.5 },
  { date: "2024-03-01", weight: 75.8 },
  { date: "2024-03-15", weight: 75.2 }
];

const measurements = [
  { name: "Chest", current: 102, previous: 98, unit: "cm", change: "+4" },
  { name: "Waist", current: 82, previous: 86, unit: "cm", change: "-4" },
  { name: "Arms", current: 38, previous: 36, unit: "cm", change: "+2" },
  { name: "Thighs", current: 58, previous: 55, unit: "cm", change: "+3" },
];

const achievements = [
  {
    id: 1,
    title: "First 5K Run",
    description: "Completed your first 5 kilometer run",
    date: "2024-03-10",
    icon: "🏃‍♀️",
    type: "cardio"
  },
  {
    id: 2,
    title: "100 Push-ups",
    description: "Did 100 push-ups in a single workout",
    date: "2024-03-08",
    icon: "💪",
    type: "strength"
  },
  {
    id: 3,
    title: "30-Day Streak",
    description: "Maintained a 30-day workout streak",
    date: "2024-03-05",
    icon: "🔥",
    type: "consistency"
  },
  {
    id: 4,
    title: "Personal Record",
    description: "New bench press PR: 80kg",
    date: "2024-03-01",
    icon: "🏆",
    type: "strength"
  }
];

export default function Progress() {
  const [newWeight, setNewWeight] = useState("");
  const queryClient = useQueryClient();
  const { data: progressList, isLoading, error } = useQuery({
    queryKey: ["progress"],
    queryFn: async () => (await api.get("/progress")).data,
    retry: false,
  });

  const createProgress = useMutation({
    mutationFn: async () => (await api.post("/progress", { date: new Date().toISOString(), measurements: {} })).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["progress"] })
  });

  const deleteProgress = useMutation({
    mutationFn: async (id: string) => (await api.delete(`/progress/${id}`)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["progress"] })
  });

  const uploadPhotos = useMutation({
    mutationFn: async ({ id, files }: { id: string; files: FileList }) => {
      const form = new FormData();
      Array.from(files).forEach((f) => form.append("photos", f));
      return (await api.post(`/progress/${id}/photos`, form, { headers: { "Content-Type": "multipart/form-data" } })).data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["progress"] })
  });

  const getCurrentWeight = () => weightData[weightData.length - 1]?.weight || 0;
  const getWeightChange = () => {
    if (weightData.length < 2) return 0;
    return weightData[weightData.length - 1].weight - weightData[weightData.length - 2].weight;
  };

  return (
    <div className="min-h-screen bg-background p-4 lg:p-6">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Progress Tracking</h1>
            <p className="text-muted-foreground">Monitor your fitness journey and celebrate achievements</p>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="energy" size="lg" onClick={() => createProgress.mutate()}>
              <Camera className="h-5 w-5 mr-2" />
              Progress Photo
            </Button>
          </div>
        </div>

        <div className="text-sm text-muted-foreground">
          {isLoading && <div>Loading progress...</div>}
          {error && <div className="text-red-500">Failed to load progress</div>}
          {!!progressList && <div>Progress entries: {progressList.length}</div>}
        </div>

        {!!progressList && progressList.length > 0 && (
          <div className="space-y-3">
            {progressList.map((p: any) => (
              <div key={p._id} className="border rounded p-2 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium">{new Date(p.date).toLocaleDateString()}</div>
                  <Button variant="outline" size="sm" onClick={() => deleteProgress.mutate(p._id)}>Delete</Button>
                </div>
                <div className="text-xs text-muted-foreground">Photos: {p.photos?.length || 0}</div>
                <div className="flex items-center gap-2">
                  <input type="file" multiple accept="image/*" onChange={(e) => e.target.files && uploadPhotos.mutate({ id: p._id, files: e.target.files })} />
                </div>
              </div>
            ))}
          </div>
        )}

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="weight">Weight</TabsTrigger>
            <TabsTrigger value="measurements">Body</TabsTrigger>
            <TabsTrigger value="achievements">Achievements</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="shadow-card">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-primary">{getCurrentWeight()} kg</div>
                  <div className="text-sm text-muted-foreground">Current Weight</div>
                  <div className={`text-xs mt-1 ${getWeightChange() < 0 ? 'text-primary' : 'text-muted-foreground'}`}>
                    {getWeightChange() > 0 ? '+' : ''}{getWeightChange().toFixed(1)} kg
                  </div>
                </CardContent>
              </Card>
              <Card className="shadow-card">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-secondary">-3.3 kg</div>
                  <div className="text-sm text-muted-foreground">Total Lost</div>
                  <div className="text-xs text-primary mt-1">Since Jan 1st</div>
                </CardContent>
              </Card>
              <Card className="shadow-card">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-accent">22.1</div>
                  <div className="text-sm text-muted-foreground">BMI</div>
                  <div className="text-xs text-primary mt-1">Normal range</div>
                </CardContent>
              </Card>
              <Card className="shadow-card">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-energy">47</div>
                  <div className="text-sm text-muted-foreground">Day Streak</div>
                  <div className="text-xs text-primary mt-1">Personal best!</div>
                </CardContent>
              </Card>
            </div>

            {/* Weekly Progress */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Target className="h-5 w-5 text-primary" />
                    <span>Weekly Goals Progress</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Weight Loss Target</span>
                      <span className="text-primary font-medium">80%</span>
                    </div>
                    <ProgressBar value={80} className="h-2" />
                    <div className="text-xs text-muted-foreground">0.4 kg lost this week (goal: 0.5 kg)</div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Workout Frequency</span>
                      <span className="text-primary font-medium">100%</span>
                    </div>
                    <ProgressBar value={100} className="h-2" />
                    <div className="text-xs text-muted-foreground">5/5 workouts completed</div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Nutrition Adherence</span>
                      <span className="text-secondary font-medium">85%</span>
                    </div>
                    <ProgressBar value={85} className="h-2" />
                    <div className="text-xs text-muted-foreground">6/7 days on track</div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BarChart3 className="h-5 w-5 text-primary" />
                    <span>This Month's Summary</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-3 bg-muted/30 rounded-lg">
                      <div className="text-lg font-bold text-primary">20</div>
                      <div className="text-xs text-muted-foreground">Workouts</div>
                    </div>
                    <div className="text-center p-3 bg-muted/30 rounded-lg">
                      <div className="text-lg font-bold text-secondary">15.5k</div>
                      <div className="text-xs text-muted-foreground">Calories Burned</div>
                    </div>
                    <div className="text-center p-3 bg-muted/30 rounded-lg">
                      <div className="text-lg font-bold text-accent">950 min</div>
                      <div className="text-xs text-muted-foreground">Exercise Time</div>
                    </div>
                    <div className="text-center p-3 bg-muted/30 rounded-lg">
                      <div className="text-lg font-bold text-energy">8</div>
                      <div className="text-xs text-muted-foreground">New PRs</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="weight" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2 shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Scale className="h-5 w-5 text-primary" />
                    <span>Weight Tracking</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <BarChart3 className="h-16 w-16 mx-auto mb-4 opacity-50" />
                      <p>Weight chart visualization would go here</p>
                      <p className="text-sm mt-2">Connect to Supabase for data visualization</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-4">
                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle className="text-lg">Add Weight Entry</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <label className="text-sm font-medium">Weight (kg)</label>
                      <Input
                        type="number"
                        placeholder="75.0"
                        value={newWeight}
                        onChange={(e) => setNewWeight(e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <Button variant="hero" className="w-full">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Entry
                    </Button>
                  </CardContent>
                </Card>

                <Card className="shadow-card">
                  <CardHeader>
                    <CardTitle className="text-lg">Recent Entries</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {weightData.slice(-5).reverse().map((entry, index) => (
                        <div key={index} className="flex justify-between items-center p-2 rounded border">
                          <span className="text-sm">{new Date(entry.date).toLocaleDateString()}</span>
                          <span className="font-medium">{entry.weight} kg</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="measurements" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Ruler className="h-5 w-5 text-primary" />
                    <span>Body Measurements</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {measurements.map((measurement) => (
                      <div key={measurement.name} className="flex items-center justify-between p-3 rounded-lg border">
                        <div>
                          <div className="font-medium">{measurement.name}</div>
                          <div className="text-sm text-muted-foreground">
                            Previous: {measurement.previous} {measurement.unit}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold">{measurement.current} {measurement.unit}</div>
                          <div className={`text-sm ${measurement.change.startsWith('+') ? 'text-primary' : 'text-destructive'}`}>
                            {measurement.change} {measurement.unit}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <CameraIcon className="h-5 w-5 text-primary" />
                    <span>Progress Photos</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Button variant="energy" className="w-full">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Progress Photo
                    </Button>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="aspect-square bg-muted rounded-lg flex items-center justify-center">
                        <CameraIcon className="h-8 w-8 text-muted-foreground" />
                      </div>
                      <div className="aspect-square bg-muted rounded-lg flex items-center justify-center">
                        <CameraIcon className="h-8 w-8 text-muted-foreground" />
                      </div>
                      <div className="aspect-square bg-muted rounded-lg flex items-center justify-center">
                        <CameraIcon className="h-8 w-8 text-muted-foreground" />
                      </div>
                      <div className="aspect-square bg-muted rounded-lg flex items-center justify-center">
                        <CameraIcon className="h-8 w-8 text-muted-foreground" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="achievements" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {achievements.map((achievement) => (
                <Card key={achievement.id} className="shadow-card">
                  <CardContent className="p-4">
                    <div className="flex items-start space-x-4">
                      <div className="text-3xl">{achievement.icon}</div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{achievement.title}</h3>
                        <p className="text-sm text-muted-foreground mb-2">{achievement.description}</p>
                        <div className="flex items-center justify-between">
                          <Badge variant="outline">{achievement.type}</Badge>
                          <span className="text-xs text-muted-foreground">
                            {new Date(achievement.date).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}