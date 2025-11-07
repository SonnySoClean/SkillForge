import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface SkillCardProps {
  name: string;
  level: number;
  demand: number;
  trend: "up" | "down" | "stable";
  repoCount?: number;
}

export default function SkillCard({ name, level, demand, trend, repoCount }: SkillCardProps) {
  const getTrendIcon = () => {
    switch (trend) {
      case "up":
        return <TrendingUp className="w-4 h-4 text-chart-2" />;
      case "down":
        return <TrendingDown className="w-4 h-4 text-destructive" />;
      default:
        return <Minus className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getTrendColor = () => {
    switch (trend) {
      case "up":
        return "text-chart-2";
      case "down":
        return "text-destructive";
      default:
        return "text-muted-foreground";
    }
  };

  return (
    <Card className="hover-elevate transition-all" data-testid={`card-skill-${name.toLowerCase()}`}>
      <CardContent className="p-6 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <h3 className="font-mono font-semibold text-lg">{name}</h3>
            {repoCount !== undefined && (
              <p className="text-sm text-muted-foreground mt-1">
                {repoCount} {repoCount === 1 ? 'repository' : 'repositories'}
              </p>
            )}
          </div>
          <div className="flex items-center gap-1">
            {getTrendIcon()}
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between items-center text-sm">
            <span className="text-muted-foreground">Your Level</span>
            <span className="font-medium">{level}/10</span>
          </div>
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary rounded-full transition-all"
              style={{ width: `${level * 10}%` }}
            />
          </div>
        </div>
        
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Market Demand</span>
            <Badge variant="secondary" className="text-xs">
              {demand}%
            </Badge>
          </div>
          <span className={`text-sm font-medium ${getTrendColor()}`}>
            {trend === "up" ? "Rising" : trend === "down" ? "Falling" : "Stable"}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
