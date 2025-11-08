import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Github } from "lucide-react";
import { useState } from "react";

interface ProfileSyncFormProps {
  onSync?: (username: string) => void;
  isLoading?: boolean;
  defaultValue?: string;
}

export default function ProfileSyncForm({ onSync, isLoading = false, defaultValue = "" }: ProfileSyncFormProps) {
  const [username, setUsername] = useState(defaultValue);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      onSync?.(username);
      console.log('Syncing GitHub profile:', username);
    }
  };

  return (
    <Card className="max-w-xl mx-auto" data-testid="card-profile-sync">
      <CardHeader className="space-y-4 text-center">
        <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
          <Github className="w-8 h-8 text-primary" />
        </div>
        <div>
          <CardTitle className="text-2xl">Sync Your GitHub Profile</CardTitle>
          <CardDescription className="mt-2">
            Enter your GitHub username to analyze your repositories and extract your skills
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="github-username">GitHub Username</Label>
            <div className="flex gap-3">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  github.com/ 
                </span>
                <Input
                  id="github-username"
                  type="text"
                  placeholder="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="pl-28 h-12"
                  disabled={isLoading}
                  data-testid="input-github-username"
                />
              </div>
              <Button 
                type="submit" 
                size="lg"
                disabled={!username.trim() || isLoading}
                data-testid="button-sync-profile"
              >
                {isLoading ? 'Syncing...' : 'Sync Profile'}
              </Button>
            </div>
          </div>
          
          <div className="bg-accent/50 rounded-lg p-4 space-y-2">
            <p className="text-sm font-medium">What we'll analyze:</p>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Programming languages used in your repositories</li>
              <li>• Most active projects and technologies</li>
              <li>• Contribution patterns and expertise levels</li>
            </ul>
            <p className="text-xs text-muted-foreground pt-2">
              Note: We only access public repository data. No private information is stored.
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
