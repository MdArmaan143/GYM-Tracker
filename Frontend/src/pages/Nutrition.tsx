import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Apple,
  Plus,
  Search,
  Camera,
  Target,
  Droplets,
  Zap,
  TrendingUp,
  Clock
} from "lucide-react";

const todaysMeals = [
  {
    id: 1,
    name: "Breakfast",
    time: "8:00 AM",
    foods: [
      { name: "Oatmeal with berries", calories: 320, protein: 12, carbs: 58, fat: 8 },
      { name: "Greek yogurt", calories: 150, protein: 20, carbs: 8, fat: 0 }
    ],
    totalCalories: 470,
    completed: true
  },
  {
    id: 2,
    name: "Lunch",
    time: "12:30 PM",
    foods: [
      { name: "Grilled chicken breast", calories: 280, protein: 54, carbs: 0, fat: 6 },
      { name: "Brown rice", calories: 220, protein: 5, carbs: 45, fat: 2 },
      { name: "Mixed vegetables", calories: 80, protein: 3, carbs: 16, fat: 1 }
    ],
    totalCalories: 580,
    completed: true
  },
  {
    id: 3,
    name: "Snack",
    time: "3:30 PM",
    foods: [
      { name: "Protein shake", calories: 320, protein: 30, carbs: 8, fat: 8 }
    ],
    totalCalories: 320,
    completed: true
  },
  {
    id: 4,
    name: "Dinner",
    time: "7:00 PM",
    foods: [],
    totalCalories: 0,
    completed: false
  }
];

const nutritionGoals = {
  calories: { current: 1370, target: 2200 },
  protein: { current: 124, target: 165 },
  carbs: { current: 135, target: 275 },
  fat: { current: 25, target: 73 }
};

export default function Nutrition() {
  const [searchQuery, setSearchQuery] = useState("");
  const [openCreate, setOpenCreate] = useState(false);
  const [mealType, setMealType] = useState("breakfast");
  const [foodName, setFoodName] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fats, setFats] = useState("");
  const queryClient = useQueryClient();
  const { data: nutrition, isLoading, error } = useQuery({
    queryKey: ["nutrition"],
    queryFn: async () => (await api.get("/nutrition")).data,
    retry: false,
  });

  const addDay = useMutation({
    mutationFn: async () => (await api.post("/nutrition", { date: new Date().toISOString(), meals: [{ type: mealType, items: [{ name: foodName, calories: Number(calories || 0), macros: { protein: Number(protein || 0), carbs: Number(carbs || 0), fats: Number(fats || 0) } }] }] })).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["nutrition"] })
  });

  const deleteEntry = useMutation({
    mutationFn: async (id: string) => (await api.delete(`/nutrition/${id}`)).data,
    onError: () => {},
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["nutrition"] })
  });

  const getProgressPercentage = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100);
  };

  const getRemainingCalories = () => {
    return nutritionGoals.calories.target - nutritionGoals.calories.current;
  };

  return (
    <div className="min-h-screen bg-background p-4 lg:p-6">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Nutrition</h1>
            <p className="text-muted-foreground">Track your daily nutrition and reach your goals</p>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="energy" size="lg" onClick={() => setOpenCreate(true)}>
              <Plus className="h-5 w-5 mr-2" />
              Add Food
            </Button>
          </div>
        </div>

        <div className="text-sm text-muted-foreground">
          {isLoading && <div>Loading nutrition...</div>}
          {error && <div className="text-red-500">Failed to load nutrition</div>}
          {!!nutrition && <div>Nutrition entries: {nutrition.length}</div>}
        </div>

        {!!nutrition && nutrition.length > 0 && (
          <div className="space-y-3">
            {nutrition.map((n: any) => (
              <div key={n._id} className="flex items-center gap-2 border rounded p-2">
                <div className="flex-1 text-sm">
                  <div className="font-medium">{new Date(n.date).toLocaleDateString()}</div>
                  <div className="text-muted-foreground">Meals: {n.meals?.length || 0}</div>
                </div>
                <Button variant="outline" size="sm" onClick={() => deleteEntry.mutate(n._id)}>Delete</Button>
              </div>
            ))}
          </div>
        )}

        <Dialog open={openCreate} onOpenChange={setOpenCreate}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Meal & Food</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-sm">Meal</label>
                <select className="border rounded px-2 py-1" value={mealType} onChange={(e) => setMealType(e.target.value)}>
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                  <option value="dinner">Dinner</option>
                  <option value="snack">Snack</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-sm">Food name</label>
                <input className="border rounded px-2 py-1" value={foodName} onChange={(e) => setFoodName(e.target.value)} />
              </div>
              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="text-xs">Calories</label>
                  <input type="number" className="border rounded px-2 py-1 w-full" value={calories} onChange={(e) => setCalories(e.target.value)} />
                </div>
                <div>
                  <label className="text-xs">Protein</label>
                  <input type="number" className="border rounded px-2 py-1 w-full" value={protein} onChange={(e) => setProtein(e.target.value)} />
                </div>
                <div>
                  <label className="text-xs">Carbs</label>
                  <input type="number" className="border rounded px-2 py-1 w-full" value={carbs} onChange={(e) => setCarbs(e.target.value)} />
                </div>
                <div>
                  <label className="text-xs">Fats</label>
                  <input type="number" className="border rounded px-2 py-1 w-full" value={fats} onChange={(e) => setFats(e.target.value)} />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button onClick={() => { addDay.mutate(); setOpenCreate(false); }}>Save</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Daily Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calorie Progress */}
          <Card className="lg:col-span-2 shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-5 w-5 text-primary" />
                <span>Daily Goals</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Calories */}
                <div className="text-center space-y-2">
                  <div className="text-3xl font-bold">
                    {getRemainingCalories() > 0 ? getRemainingCalories() : 0}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {getRemainingCalories() > 0 ? "Calories remaining" : "Calories over goal"}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {nutritionGoals.calories.current} / {nutritionGoals.calories.target} calories
                  </div>
                </div>

                {/* Macros */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center space-y-2">
                    <div className="text-lg font-semibold text-secondary">
                      {nutritionGoals.protein.current}g
                    </div>
                    <div className="text-xs text-muted-foreground">Protein</div>
                    <Progress 
                      value={getProgressPercentage(nutritionGoals.protein.current, nutritionGoals.protein.target)} 
                      className="h-2"
                    />
                    <div className="text-xs text-muted-foreground">
                      {nutritionGoals.protein.target - nutritionGoals.protein.current}g left
                    </div>
                  </div>
                  
                  <div className="text-center space-y-2">
                    <div className="text-lg font-semibold text-accent">
                      {nutritionGoals.carbs.current}g
                    </div>
                    <div className="text-xs text-muted-foreground">Carbs</div>
                    <Progress 
                      value={getProgressPercentage(nutritionGoals.carbs.current, nutritionGoals.carbs.target)} 
                      className="h-2"
                    />
                    <div className="text-xs text-muted-foreground">
                      {nutritionGoals.carbs.target - nutritionGoals.carbs.current}g left
                    </div>
                  </div>
                  
                  <div className="text-center space-y-2">
                    <div className="text-lg font-semibold text-energy">
                      {nutritionGoals.fat.current}g
                    </div>
                    <div className="text-xs text-muted-foreground">Fat</div>
                    <Progress 
                      value={getProgressPercentage(nutritionGoals.fat.current, nutritionGoals.fat.target)} 
                      className="h-2"
                    />
                    <div className="text-xs text-muted-foreground">
                      {nutritionGoals.fat.target - nutritionGoals.fat.current}g left
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <div className="space-y-4">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="text-lg">Quick Add</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="hero" className="w-full justify-start">
                  <Camera className="h-4 w-4 mr-2" />
                  Scan Barcode
                </Button>
                <Button variant="energy" className="w-full justify-start">
                  <Search className="h-4 w-4 mr-2" />
                  Search Foods
                </Button>
                <Button variant="motivation" className="w-full justify-start">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Meal
                </Button>
              </CardContent>
            </Card>

            <Card className="shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Droplets className="h-5 w-5 text-blue-500" />
                  <span>Water Intake</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center space-y-2">
                  <div className="text-2xl font-bold">6 / 8</div>
                  <div className="text-sm text-muted-foreground">Glasses today</div>
                  <Button variant="outline" size="sm" className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Glass
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Meals Timeline */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-primary" />
              <span>Today's Meals</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {todaysMeals.map((meal) => (
                <div key={meal.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-smooth">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${meal.completed ? 'bg-primary' : 'bg-muted'}`} />
                      <div>
                        <h3 className="font-semibold">{meal.name}</h3>
                        <p className="text-sm text-muted-foreground">{meal.time}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="font-semibold">{meal.totalCalories} cal</div>
                        <div className="text-xs text-muted-foreground">
                          {meal.foods.length} {meal.foods.length === 1 ? 'item' : 'items'}
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  {meal.foods.length > 0 && (
                    <div className="space-y-2">
                      {meal.foods.map((food, index) => (
                        <div key={index} className="flex items-center justify-between text-sm bg-muted/30 rounded p-2">
                          <span>{food.name}</span>
                          <div className="flex items-center space-x-3 text-xs text-muted-foreground">
                            <span>{food.calories} cal</span>
                            <span>P: {food.protein}g</span>
                            <span>C: {food.carbs}g</span>
                            <span>F: {food.fat}g</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {meal.foods.length === 0 && (
                    <div className="text-center py-4 text-muted-foreground text-sm">
                      No foods added yet
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Weekly Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="shadow-card">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary">2,180</div>
              <div className="text-sm text-muted-foreground">Avg Daily Calories</div>
            </CardContent>
          </Card>
          <Card className="shadow-card">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-secondary">158g</div>
              <div className="text-sm text-muted-foreground">Avg Daily Protein</div>
            </CardContent>
          </Card>
          <Card className="shadow-card">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-accent">6.8L</div>
              <div className="text-sm text-muted-foreground">Daily Water Intake</div>
            </CardContent>
          </Card>
          <Card className="shadow-card">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-energy">94%</div>
              <div className="text-sm text-muted-foreground">Goal Achievement</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}