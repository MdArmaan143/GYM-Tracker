import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon: LucideIcon;
  variant?: "default" | "primary" | "energy" | "motivation";
  className?: string;
}

export function StatsCard({
  title,
  value,
  change,
  changeType = "neutral",
  icon: Icon,
  variant = "default",
  className
}: StatsCardProps) {
  const getVariantStyles = () => {
    switch (variant) {
      case "primary":
        return "bg-gradient-primary text-primary-foreground shadow-primary";
      case "energy":
        return "bg-gradient-energy text-energy-foreground shadow-energy";
      case "motivation":
        return "bg-gradient-motivation text-accent-foreground shadow-primary";
      default:
        return "bg-card text-card-foreground shadow-card";
    }
  };

  const getChangeColor = () => {
    switch (changeType) {
      case "positive":
        return "text-primary";
      case "negative":
        return "text-destructive";
      default:
        return "text-muted-foreground";
    }
  };

  return (
    <Card className={cn(
      "transition-smooth hover:scale-105 hover:shadow-lg",
      getVariantStyles(),
      className
    )}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium opacity-90">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 opacity-90" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {change && (
          <p className={cn("text-xs mt-1", getChangeColor())}>
            {change}
          </p>
        )}
      </CardContent>
    </Card>
  );
}