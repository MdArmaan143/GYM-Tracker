import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dumbbell, Apple, TrendingUp, Clock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

const typeToIcon: Record<string, any> = {
  workout: Dumbbell,
  meal: Apple,
  weight: TrendingUp,
};

export function RecentActivity() {
  const { data } = useQuery({
    queryKey: ["recent-activity"],
    queryFn: async () => (await api.get("/user/activity/recent", { params: { limit: 5 } })).data,
    staleTime: 30_000,
  });

  const items = data?.items || [];

  return (
    <Card className="shadow-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Recent Activity</CardTitle>
        <Button variant="ghost" size="sm">
          View All
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {items.map((activity: any) => {
            const Icon = typeToIcon[activity.type] || Clock;
            const when = new Date(activity.timestamp);
            const timeStr = when.toLocaleString();
            return (
              <div key={activity._id} className="flex items-center space-x-4 p-3 rounded-lg hover:bg-muted/50 transition-smooth">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-gradient-primary rounded-full flex items-center justify-center">
                    <Icon className="h-5 w-5 text-primary-foreground" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {activity.title}
                  </p>
                  <div className="flex items-center space-x-2 mt-1">
                    <Clock className="h-3 w-3 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">{timeStr}</p>
                  </div>
                </div>
                <div className="flex-shrink-0 flex items-center space-x-2">
                  {activity.caloriesBurned != null && (
                    <Badge variant="secondary" className="text-xs">
                      {activity.caloriesBurned} cal
                    </Badge>
                  )}
                  {activity.calories != null && (
                    <Badge variant="outline" className="text-xs">
                      {activity.calories} cal
                    </Badge>
                  )}
                  {activity.weight != null && (
                    <Badge variant="outline" className="text-xs">
                      {activity.weight} kg
                    </Badge>
                  )}
                </div>
              </div>
            );
          })}
          {items.length === 0 && (
            <div className="text-sm text-muted-foreground">No recent activity yet.</div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}