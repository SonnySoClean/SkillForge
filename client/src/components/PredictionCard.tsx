import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lightbulb, TrendingUp, AlertCircle, Target } from "lucide-react";

interface PredictionCardProps {
  type: "insight" | "recommendation" | "warning" | "opportunity";
  title: string;
  description: string;
  action?: string;
  onActionClick?: () => void;
}

export default function PredictionCard({ type, title, description, action, onActionClick }: PredictionCardProps) {
  const getIcon = () => {
    switch (type) {
      case "insight":
        return <Lightbulb className="w-6 h-6 text-chart-4" />;
      case "recommendation":
        return <Target className="w-6 h-6 text-primary" />;
      case "warning":
        return <AlertCircle className="w-6 h-6 text-destructive" />;
      case "opportunity":
        return <TrendingUp className="w-6 h-6 text-chart-2" />;
    }
  };

  const getBackgroundColor = () => {
    switch (type) {
      case "insight":
        return "bg-chart-4/10";
      case "recommendation":
        return "bg-primary/10";
      case "warning":
        return "bg-destructive/10";
      case "opportunity":
        return "bg-chart-2/10";
    }
  };

  return (
    <Card className="hover-elevate transition-all" data-testid={`card-prediction-${type}`}>
      <CardContent className="p-6 space-y-4">
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-lg ${getBackgroundColor()} shrink-0`}>
            {getIcon()}
          </div>
          <div className="flex-1 space-y-2">
            <h3 className="font-semibold text-lg">{title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {description}
            </p>
            {action && (
              <Button 
                variant="outline" 
                size="sm" 
                className="mt-2"
                onClick={onActionClick}
                data-testid={`button-prediction-action`}
              >
                {action}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
