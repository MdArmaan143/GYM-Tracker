import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Play, Camera, Apple } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "@/lib/api";

export function QuickActions() {
  const navigate = useNavigate();

  const logMealQuick = async () => {
    // Simple placeholder log to demonstrate wiring; real UI should gather details
    await api.post('/nutrition', { date: new Date().toISOString(), meals: [{ name: 'Quick Meal', calories: 400, protein: 25, carbs: 45, fat: 12 }] });
  };

  const createProgressPhotoEntry = async (file?: File) => {
    // Create a progress entry then optionally upload a photo via existing route
    const { data } = await api.post('/progress', { date: new Date().toISOString() });
    if (file) {
      const form = new FormData();
      form.append('photos', file);
      await api.post(`/progress/${data._id}/photos`, form, { headers: { 'Content-Type': 'multipart/form-data' } });
    }
    return data;
  };

  return (
    <Card className="shadow-card">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <span>Quick Actions</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="hero" size="lg" className="h-20 flex-col space-y-2" onClick={() => navigate('/workouts', { state: { openCreate: true } })}>
            <Play className="h-6 w-6" />
            <span className="text-sm">Start Workout</span>
          </Button>
          <Button variant="energy" size="lg" className="h-20 flex-col space-y-2" onClick={() => { navigate('/nutrition'); logMealQuick(); }}>
            <Apple className="h-6 w-6" />
            <span className="text-sm">Log Meal</span>
          </Button>
          <Button variant="motivation" size="lg" className="h-20 flex-col space-y-2" onClick={() => navigate('/progress')}>
            <Camera className="h-6 w-6" />
            <span className="text-sm">Progress Photo</span>
          </Button>
          <Button variant="glass" size="lg" className="h-20 flex-col space-y-2" onClick={() => navigate('/coming-soon')}>
            <Plus className="h-6 w-6" />
            <span className="text-sm">Custom Entry</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}