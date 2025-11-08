import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { SidebarProvider, SidebarTrigger, Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarGroupContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@/components/ui/sidebar";
import { LayoutDashboard, TrendingUp, Github, User, Settings, Moon, Sun, Loader2, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import StatsCard from "@/components/StatsCard";
import SkillCard from "@/components/SkillCard";
import TrendChart from "@/components/TrendChart";
import PredictionCard from "@/components/PredictionCard";
import UsageBanner from "@/components/UsageBanner";
import ProfileSyncForm from "@/components/ProfileSyncForm";
import UpgradeButton from "@/components/UpgradeButton";

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", id: "dashboard" },
  { icon: TrendingUp, label: "Trends", id: "trends" },
  { icon: Github, label: "Sync Profile", id: "sync" },
  { icon: User, label: "Profile", id: "profile" },
  { icon: Settings, label: "Settings", id: "settings" },
];

interface Skill {
  id: string;
  name: string;
  level: number;
  repoCount: number;
}

interface SkillWithDemand extends Skill {
  demandScore: number;
  trend: "up" | "down" | "stable";
  jobCount: number;
  avgSalary?: number;
}

interface Prediction {
  type: "insight" | "recommendation" | "warning" | "opportunity";
  title: string;
  description: string;
  action?: string;
}

interface UsageStats {
  usageCount: number;
  limit: number;
  isPro: boolean;
  remaining: number;
}

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { user, token, isLoading: authLoading, refreshUser } = useAuth();
  const { toast } = useToast();
  const [activeView, setActiveView] = useState("dashboard");
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      setLocation("/");
    }
  }, [user, authLoading, setLocation]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");
    const success = params.get("success");
    
    if (success === "true" && sessionId) {
      // Complete the checkout by verifying the session
      apiRequest("POST", "/api/payments/complete-checkout", { sessionId })
        .then(async (response) => {
          const data = await response.json();
          if (data.success && data.isPro) {
            toast({
              title: "Welcome to Pro!",
              description: "Your subscription is now active. Enjoy unlimited analyses!",
            });
            await refreshUser();
            await queryClient.invalidateQueries({ queryKey: ["/api/usage"] });
          }
        })
        .catch((error) => {
          console.error("Checkout completion error:", error);
          toast({
            variant: "destructive",
            title: "Upgrade Error",
            description: "Your payment was processed but there was an error activating Pro. Please contact support.",
          });
        })
        .finally(() => {
          window.history.replaceState({}, "", "/dashboard");
        });
    }
  }, [toast, refreshUser]);

  const { data: skills, isLoading: skillsLoading } = useQuery<{skills: Skill[]}>({
    queryKey: ["/api/skills"],
    enabled: !!token,
  });

  const { data: usageStats } = useQuery<UsageStats>({
    queryKey: ["/api/usage"],
    enabled: !!token,
  });

  const { data: trendData, isLoading: trendsLoading } = useQuery<{skills: SkillWithDemand[], totalSkills: number, avgDemand: number}>({
    queryKey: ["/api/trends/analyzed"],
    enabled: false,
  });

  const { data: predictions, isLoading: predictionsLoading } = useQuery<{predictions: Prediction[]}>({
    queryKey: ["/api/predictions/data"],
    enabled: false,
  });

  const syncGitHubMutation = useMutation({
    mutationFn: async (githubUsername: string) => {
      const response = await apiRequest("POST", "/api/profile/sync-github", { githubUsername });
      return response.json();
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["/api/skills"] });
      await refreshUser();
      toast({
        title: "Success!",
        description: "GitHub profile synced successfully",
      });
      setActiveView("dashboard");
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Sync failed",
        description: error.message || "Failed to sync GitHub profile",
      });
    },
  });

  const analyzeTrendsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/trends/analyze", {});
      return response.json();
    },
    onSuccess: async (data) => {
      queryClient.setQueryData(["/api/trends/analyzed"], data);
      await refreshUser();
      toast({
        title: "Analysis complete!",
        description: `Analyzed ${data.totalSkills} skills against job market data`,
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Analysis failed",
        description: error.message || "Failed to analyze trends",
      });
    },
  });

  const loadPredictionsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/predictions", {});
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["/api/predictions/data"], data);
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Failed to load predictions",
        description: error.message || "Could not generate AI predictions",
      });
    },
  });

  useEffect(() => {
    if (activeView === "dashboard" && skills && skills.skills.length > 0 && !trendData) {
      analyzeTrendsMutation.mutate();
    }
  }, [activeView, skills]);

  useEffect(() => {
    if (activeView === "dashboard" && trendData && !predictions) {
      loadPredictionsMutation.mutate();
    }
  }, [activeView, trendData]);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
  };


  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  if (authLoading || !user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const skillsData = skills?.skills || [];
  const trendsData = trendData?.skills || [];
  const predictionsData = predictions?.predictions || [];
  const hasSkills = skillsData.length > 0;

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <Sidebar>
          <SidebarContent>
            <SidebarGroup>
              <div className="px-4 py-6">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                    <span className="text-primary-foreground font-bold text-sm">SF</span>
                  </div>
                  <span className="text-lg font-bold">SkillForge</span>
                </div>
              </div>
            </SidebarGroup>
            
            <SidebarGroup>
              <SidebarGroupLabel>Navigation</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {menuItems.map((item) => (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        onClick={() => setActiveView(item.id)}
                        isActive={activeView === item.id}
                        data-testid={`sidebar-${item.id}`}
                      >
                        <item.icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between px-6 py-4 border-b border-border bg-background">
            <div className="flex items-center gap-4">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <h1 className="text-xl font-semibold">
                {menuItems.find(item => item.id === activeView)?.label || "Dashboard"}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              {usageStats?.isPro && (
                <Badge variant="default" className="gap-1" data-testid="badge-pro">
                  <Crown className="w-3 h-3" />
                  Pro
                </Badge>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleDarkMode}
                data-testid="button-theme-toggle"
              >
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </Button>
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center" data-testid="user-avatar">
                <User className="w-4 h-4 text-primary" />
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto p-6 bg-background">
            {activeView === "dashboard" && (
              <div className="max-w-7xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-3xl font-bold">Welcome back, {user.username}</h2>
                    <p className="text-muted-foreground mt-1">Here's your career analytics overview</p>
                  </div>
                </div>

                {usageStats && !usageStats.isPro && usageStats.remaining === 0 && (
                  <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 rounded-lg p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="font-semibold text-amber-900 dark:text-amber-100 mb-2">
                          You've reached your free analysis limit
                        </h3>
                        <p className="text-sm text-amber-800 dark:text-amber-200 mb-4">
                          Upgrade to Pro for unlimited skill analyses, advanced features, and priority support - only $9.99/month
                        </p>
                        <ul className="text-sm text-amber-800 dark:text-amber-200 space-y-1 mb-4">
                          <li>✓ Unlimited trend analyses</li>
                          <li>✓ AI-powered career predictions</li>
                          <li>✓ Advanced market insights</li>
                          <li>✓ Priority support</li>
                        </ul>
                        <UpgradeButton size="default" />
                      </div>
                    </div>
                  </div>
                )}

                {usageStats && !usageStats.isPro && usageStats.remaining > 0 && (
                  <UsageBanner 
                    usedCount={usageStats.usageCount} 
                    totalCount={usageStats.limit} 
                  />
                )}

                {!hasSkills ? (
                  <div className="text-center py-20 bg-card rounded-lg border border-card-border">
                    <Github className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-2xl font-bold mb-2">No Skills Detected</h3>
                    <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                      Connect your GitHub profile to start analyzing your skills against job market trends
                    </p>
                    <Button onClick={() => setActiveView("sync")} data-testid="button-goto-sync">
                      Sync GitHub Profile
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <StatsCard 
                        title="Total Skills" 
                        value={skillsData.length} 
                        subtitle={user.githubUsername ? `From @${user.githubUsername}` : "No GitHub linked"} 
                        trend={{ value: `${skillsData.length} detected`, isPositive: true }} 
                      />
                      <StatsCard 
                        title="Avg Demand Score" 
                        value={trendData ? `${trendData.avgDemand}%` : "—"} 
                        subtitle={trendsLoading ? "Analyzing..." : "Based on market data"} 
                        trend={trendData ? { value: trendData.avgDemand > 70 ? 'Above average' : 'Below average', isPositive: trendData.avgDemand > 70 } : undefined} 
                      />
                      <StatsCard 
                        title="Job Matches" 
                        value={trendData ? trendData.skills.reduce((sum, s) => sum + s.jobCount, 0) : 0} 
                        subtitle="Based on your skills" 
                        trend={trendData ? { value: `${trendData.totalSkills} skills analyzed`, isPositive: true } : undefined} 
                      />
                    </div>

                    {skillsLoading || trendsLoading ? (
                      <div className="flex justify-center py-12">
                        <Loader2 className="w-8 h-8 animate-spin text-primary" />
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {trendsData.slice(0, 6).map((skill, index) => (
                          <SkillCard 
                            key={skill.id} 
                            name={skill.name}
                            level={skill.level}
                            demand={skill.demandScore}
                            trend={skill.trend}
                            repoCount={skill.repoCount}
                          />
                        ))}
                      </div>
                    )}

                    {trendData && trendsData.length > 0 && (
                      <TrendChart 
                        data={trendsData.slice(0, 8).map((skill, index) => ({
                          month: skill.name,
                          demand: skill.demandScore,
                        }))} 
                        title="Top Skills Demand Overview" 
                      />
                    )}

                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xl font-bold">AI Predictions & Insights</h3>
                        {!predictions && trendData && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => loadPredictionsMutation.mutate()}
                            disabled={loadPredictionsMutation.isPending}
                            data-testid="button-load-predictions"
                          >
                            {loadPredictionsMutation.isPending ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Generating...
                              </>
                            ) : (
                              "Generate Predictions"
                            )}
                          </Button>
                        )}
                      </div>
                      
                      {predictionsLoading ? (
                        <div className="flex justify-center py-12">
                          <Loader2 className="w-8 h-8 animate-spin text-primary" />
                        </div>
                      ) : predictionsData.length > 0 ? (
                        <div className="grid gap-4">
                          {predictionsData.map((pred, index) => (
                            <PredictionCard 
                              key={index}
                              type={pred.type}
                              title={pred.title}
                              description={pred.description}
                              action={pred.action}
                              onActionClick={() => toast({ title: "Feature coming soon!" })}
                            />
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-12 bg-card rounded-lg border border-card-border">
                          <p className="text-muted-foreground">
                            Click "Generate Predictions" to get AI-powered career insights
                          </p>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}

            {activeView === "sync" && (
              <div className="max-w-7xl mx-auto">
                <ProfileSyncForm 
                  onSync={(username) => syncGitHubMutation.mutate(username)}
                  isLoading={syncGitHubMutation.isPending}
                  defaultValue={user.githubUsername || ""}
                />
              </div>
            )}

            {activeView === "trends" && (
              <div className="max-w-7xl mx-auto space-y-6">
                <div>
                  <h2 className="text-3xl font-bold">Market Trends</h2>
                  <p className="text-muted-foreground mt-1">Analyze how your skills align with job market demands</p>
                </div>

                {!hasSkills ? (
                  <div className="text-center py-20 bg-card rounded-lg border border-card-border">
                    <TrendingUp className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-2xl font-bold mb-2">No Skills to Analyze</h3>
                    <p className="text-muted-foreground mb-6">
                      Sync your GitHub profile first to see market trends
                    </p>
                    <Button onClick={() => setActiveView("sync")} data-testid="button-goto-sync-trends">
                      Sync GitHub Profile
                    </Button>
                  </div>
                ) : trendsLoading || analyzeTrendsMutation.isPending ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </div>
                ) : trendData ? (
                  <div className="space-y-6">
                    <TrendChart 
                      data={trendsData.map((skill) => ({
                        month: skill.name,
                        demand: skill.demandScore,
                      }))} 
                      title="All Skills Market Analysis" 
                    />
                    
                    <div className="grid gap-4">
                      {trendsData.map((skill, index) => (
                        <div key={skill.id} className="bg-card rounded-lg border border-card-border p-6">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="text-xl font-bold">{skill.name}</h3>
                              <div className="flex items-center gap-4 mt-2">
                                <Badge variant={skill.trend === "up" ? "default" : skill.trend === "stable" ? "secondary" : "destructive"} data-testid={`badge-trend-${skill.name.toLowerCase()}`}>
                                  {skill.trend === "up" ? "Rising" : skill.trend === "stable" ? "Stable" : "Declining"}
                                </Badge>
                                <span className="text-sm text-muted-foreground">
                                  Level {skill.level} • {skill.repoCount} repos
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-6 text-right">
                              <div>
                                <div className="text-2xl font-bold text-foreground">{skill.demandScore}%</div>
                                <div className="text-xs text-muted-foreground">Demand Score</div>
                              </div>
                              <div>
                                <div className="text-lg font-bold text-foreground">{skill.jobCount.toLocaleString()}</div>
                                <div className="text-xs text-muted-foreground">Available Jobs</div>
                              </div>
                              {skill.avgSalary && (
                                <div>
                                  <div className="text-lg font-bold text-foreground">${(skill.avgSalary / 1000).toFixed(0)}k</div>
                                  <div className="text-xs text-muted-foreground">Avg Salary</div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-20 bg-card rounded-lg border border-card-border">
                    <p className="text-muted-foreground mb-4">
                      Run trend analysis to see detailed market data
                    </p>
                    <Button 
                      onClick={() => analyzeTrendsMutation.mutate()}
                      disabled={analyzeTrendsMutation.isPending}
                      data-testid="button-analyze-trends"
                    >
                      {analyzeTrendsMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Analyzing...
                        </>
                      ) : (
                        "Analyze Trends"
                      )}
                    </Button>
                  </div>
                )}
              </div>
            )}

            {activeView === "profile" && (
              <div className="max-w-3xl mx-auto">
                <div className="bg-card rounded-lg border border-card-border p-8">
                  <h2 className="text-2xl font-bold mb-6">Profile Information</h2>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Username</label>
                      <p className="text-lg" data-testid="text-username">{user.username}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Email</label>
                      <p className="text-lg" data-testid="text-email">{user.email}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">GitHub Username</label>
                      <p className="text-lg" data-testid="text-github">{user.githubUsername || "Not connected"}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">Account Type</label>
                      <p className="text-lg" data-testid="text-account-type">{user.isPro ? "Pro" : "Free"}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeView === "settings" && (
              <div className="max-w-3xl mx-auto">
                <div className="text-center py-20">
                  <Settings className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                  <h2 className="text-2xl font-bold mb-2">Application Settings</h2>
                  <p className="text-muted-foreground">Settings panel coming soon</p>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
