import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Target,
  Plus,
  Edit3,
  Calendar,
  Trophy,
  Flame,
  Scale,
  Dumbbell,
  Activity,
  Clock,
  CheckCircle,
  MoreHorizontal
} from "lucide-react";

const activeGoals = [
  {
    id: 1,
    title: "Lose 5kg",
    description: "Reach target weight of 70kg",
    category: "weight-loss",
    targetValue: 5,
    currentValue: 3.3,
    unit: "kg",
    deadline: "2024-06-01",
    priority: "high",
    status: "in-progress"
  },
  {
    id: 2,
    title: "Run 5K in under 25 minutes",
    description: "Improve cardiovascular endurance",
    category: "cardio",
    targetValue: 25,
    currentValue: 28.5,
    unit: "minutes",
    deadline: "2024-05-15",
    priority: "medium",
    status: "in-progress"
  },
  {
    id: 3,
    title: "Bench Press 80kg",
    description: "Increase upper body strength",
    category: "strength",
    targetValue: 80,
    currentValue: 72.5,
    unit: "kg",
    deadline: "2024-07-01",
    priority: "high",
    status: "in-progress"
  },
  {
    id: 4,
    title: "30-day workout streak",
    description: "Build consistent exercise habit",
    category: "habit",
    targetValue: 30,
    currentValue: 23,
    unit: "days",
    deadline: "2024-04-30",
    priority: "medium",
    status: "in-progress"
  }
];

const completedGoals = [
  {
    id: 5,
    title: "Complete first 5K run",
    description: "Finish a 5 kilometer run without stopping",
    category: "cardio",
    completedDate: "2024-03-10",
    timeTaken: "45 days"
  },
  {
    id: 6,
    title: "Lose first 2kg",
    description: "Initial weight loss milestone",
    category: "weight-loss",
    completedDate: "2024-02-15",
    timeTaken: "30 days"
  }
];

export default function Goals() {
  const [showCreateForm, setShowCreateForm] = useState(false);

  const getProgressPercentage = (current: number, target: number, isReverse = false) => {
    if (isReverse) {
      return Math.min((current / target) * 100, 100);
    }
    return Math.min((current / target) * 100, 100);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-energy text-energy-foreground";
      case "medium":
        return "bg-secondary text-secondary-foreground";
      case "low":
        return "bg-muted text-muted-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "weight-loss":
        return Scale;
      case "strength":
        return Dumbbell;
      case "cardio":
        return Activity;
      case "habit":
        return Flame;
      default:
        return Target;
    }
  };

  const getDaysRemaining = (deadline: string) => {
    const today = new Date();
    const endDate = new Date(deadline);
    const diffTime = endDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="min-h-screen bg-background p-4 lg:p-6">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Goals</h1>
            <p className="text-muted-foreground">Set, track, and achieve your fitness objectives</p>
          </div>
          <div className="flex items-center space-x-2">
            <Button 
              variant="energy" 
              size="lg"
              onClick={() => setShowCreateForm(true)}
            >
              <Plus className="h-5 w-5 mr-2" />
              New Goal
            </Button>
          </div>
        </div>

        {/* Create Goal Form (moved upper) */}
        {showCreateForm && (
          <Card className="shadow-card border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-5 w-5 text-primary" />
                <span>Create New Goal</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Goal Title</label>
                  <Input placeholder="e.g., Run 10K in under 50 minutes" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Category</label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="weight-loss">Weight Loss</SelectItem>
                      <SelectItem value="strength">Strength</SelectItem>
                      <SelectItem value="cardio">Cardio</SelectItem>
                      <SelectItem value="habit">Habit</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Target Value</label>
                  <Input type="number" placeholder="e.g., 50" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Unit</label>
                  <Input placeholder="e.g., minutes, kg, days" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Deadline</label>
                  <Input type="date" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Priority</label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <Textarea placeholder="Describe your goal and why it's important to you..." />
              </div>
              <div className="flex space-x-2 pt-4">
                <Button variant="hero" className="flex-1">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Goal
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowCreateForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="shadow-card">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary">{activeGoals.length}</div>
              <div className="text-sm text-muted-foreground">Active Goals</div>
            </CardContent>
          </Card>
          <Card className="shadow-card">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-secondary">{completedGoals.length}</div>
              <div className="text-sm text-muted-foreground">Completed</div>
            </CardContent>
          </Card>
          <Card className="shadow-card">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-accent">67%</div>
              <div className="text-sm text-muted-foreground">Avg Progress</div>
            </CardContent>
          </Card>
          <Card className="shadow-card">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-energy">12</div>
              <div className="text-sm text-muted-foreground">Days Streak</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="active" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="active">Active Goals</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {activeGoals.map((goal) => {
                const Icon = getCategoryIcon(goal.category);
                const daysRemaining = getDaysRemaining(goal.deadline);
                const progress = getProgressPercentage(goal.currentValue, goal.targetValue);

                return (
                  <Card key={goal.id} className="shadow-card">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3">
                          <div className="w-10 h-10 bg-gradient-primary rounded-full flex items-center justify-center">
                            <Icon className="h-5 w-5 text-primary-foreground" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">{goal.title}</CardTitle>
                            <p className="text-sm text-muted-foreground mt-1">{goal.description}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge className={getPriorityColor(goal.priority)}>
                            {goal.priority}
                          </Badge>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {/* Progress */}
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Progress</span>
                            <span className="font-medium">
                              {goal.currentValue} / {goal.targetValue} {goal.unit}
                            </span>
                          </div>
                          <Progress value={progress} className="h-2" />
                          <div className="text-xs text-muted-foreground">
                            {progress.toFixed(0)}% complete
                          </div>
                        </div>

                        {/* Timeline */}
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center space-x-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span className="text-muted-foreground">
                              {daysRemaining > 0 ? `${daysRemaining} days left` : "Overdue"}
                            </span>
                          </div>
                          <span className="text-muted-foreground">
                            Due: {new Date(goal.deadline).toLocaleDateString()}
                          </span>
                        </div>

                        {/* Actions */}
                        <div className="flex space-x-2 pt-2">
                          <Button variant="hero" size="sm" className="flex-1">
                            <Edit3 className="h-4 w-4 mr-2" />
                            Update Progress
                          </Button>
                          <Button variant="outline" size="sm">
                            <Calendar className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="completed" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {completedGoals.map((goal) => {
                const Icon = getCategoryIcon(goal.category);

                return (
                  <Card key={goal.id} className="shadow-card border-primary/20">
                    <CardContent className="p-4">
                      <div className="flex items-start space-x-3">
                        <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                          <CheckCircle className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold">{goal.title}</h3>
                          <p className="text-sm text-muted-foreground mt-1">{goal.description}</p>
                          <div className="flex items-center space-x-4 mt-3 text-sm text-muted-foreground">
                            <span>Completed: {new Date(goal.completedDate).toLocaleDateString()}</span>
                            <span>Time taken: {goal.timeTaken}</span>
                          </div>
                        </div>
                        <Trophy className="h-5 w-5 text-secondary" />
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>

      </div>
    </div>
  );
}