import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Zap, X } from "lucide-react";
import { useState } from "react";

interface UsageBannerProps {
  usedCount: number;
  totalCount: number;
  onUpgrade?: () => void;
}

export default function UsageBanner({ usedCount, totalCount, onUpgrade }: UsageBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  const percentage = (usedCount / totalCount) * 100;
  const isNearLimit = usedCount >= totalCount - 1;

  if (dismissed) return null;

  return (
    <Card 
      className={`${isNearLimit ? 'border-destructive' : 'border-chart-4'}`}
      data-testid="banner-usage"
    >
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <div className="p-2 rounded-lg bg-primary/10 shrink-0">
            <Zap className="w-5 h-5 text-primary" />
          </div>
          
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">
                  {usedCount} of {totalCount} free scans used
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {isNearLimit 
                    ? "Upgrade to Pro for unlimited scans" 
                    : `${totalCount - usedCount} remaining this month`}
                </p>
              </div>
              <Button 
                size="sm" 
                onClick={onUpgrade}
                data-testid="button-upgrade"
              >
                Upgrade to Pro
              </Button>
            </div>
            
            <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all ${
                  isNearLimit ? 'bg-destructive' : 'bg-primary'
                }`}
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
          
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0"
            onClick={() => setDismissed(true)}
            data-testid="button-dismiss-banner"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
