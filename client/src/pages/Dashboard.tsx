import { SidebarProvider, SidebarTrigger, Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarGroupContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@/components/ui/sidebar";
import { LayoutDashboard, TrendingUp, Github, User, Settings, Moon, Sun } from "lucide-react";
import { useState } from "react";
import StatsCard from "@/components/StatsCard";
import SkillCard from "@/components/SkillCard";
import TrendChart from "@/components/TrendChart";
import PredictionCard from "@/components/PredictionCard";
import UsageBanner from "@/components/UsageBanner";
import ProfileSyncForm from "@/components/ProfileSyncForm";
import { Button } from "@/components/ui/button";

//todo: remove mock functionality
const mockSkills = [
  { name: "JavaScript", level: 8, demand: 92, trend: "up" as const, repoCount: 15 },
  { name: "Python", level: 7, demand: 88, trend: "up" as const, repoCount: 8 },
  { name: "React", level: 9, demand: 85, trend: "up" as const, repoCount: 12 },
  { name: "TypeScript", level: 7, demand: 90, trend: "up" as const, repoCount: 10 },
  { name: "Node.js", level: 8, demand: 82, trend: "stable" as const, repoCount: 11 },
  { name: "CSS", level: 6, demand: 65, trend: "down" as const, repoCount: 18 },
];

const mockTrendData = [
  { month: 'Jan', demand: 65, growth: 5 },
  { month: 'Feb', demand: 68, growth: 7 },
  { month: 'Mar', demand: 72, growth: 10 },
  { month: 'Apr', demand: 78, growth: 15 },
  { month: 'May', demand: 82, growth: 18 },
  { month: 'Jun', demand: 88, growth: 22 },
];

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", id: "dashboard" },
  { icon: TrendingUp, label: "Trends", id: "trends" },
  { icon: Github, label: "Sync Profile", id: "sync" },
  { icon: User, label: "Profile", id: "profile" },
  { icon: Settings, label: "Settings", id: "settings" },
];

export default function Dashboard() {
  const [activeView, setActiveView] = useState("dashboard");
  const [darkMode, setDarkMode] = useState(false);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
    console.log('Dark mode toggled:', !darkMode);
  };

  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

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
                        onClick={() => {
                          setActiveView(item.id);
                          console.log('View changed to:', item.id);
                        }}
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
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleDarkMode}
                data-testid="button-theme-toggle"
              >
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </Button>
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="w-4 h-4 text-primary" />
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto p-6 bg-background">
            {activeView === "dashboard" && (
              <div className="max-w-7xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-3xl font-bold">Welcome back, Alex</h2>
                    <p className="text-muted-foreground mt-1">Here's your career analytics overview</p>
                  </div>
                </div>

                <UsageBanner usedCount={2} totalCount={3} onUpgrade={() => console.log('Upgrade clicked')} />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <StatsCard title="Total Skills" value={12} subtitle="Last synced 2 hours ago" trend={{ value: '+3 this month', isPositive: true }} />
                  <StatsCard title="Avg Demand Score" value="85%" subtitle="Above market average" trend={{ value: '+5% this week', isPositive: true }} />
                  <StatsCard title="Job Matches" value={247} subtitle="Based on your skills" trend={{ value: '+18 new today', isPositive: true }} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {mockSkills.slice(0, 6).map((skill, index) => (
                    <SkillCard key={index} {...skill} />
                  ))}
                </div>

                <TrendChart data={mockTrendData} title="JavaScript Demand Trends (Last 6 Months)" />

                <div className="space-y-4">
                  <h3 className="text-xl font-bold">AI Predictions & Insights</h3>
                  <div className="grid gap-4">
                    <PredictionCard 
                      type="opportunity"
                      title="TypeScript Demand Rising"
                      description="Based on market trends, TypeScript skills are in high demand. Your proficiency could open up 40% more job opportunities in the next quarter."
                      action="Explore Courses"
                      onActionClick={() => console.log('Explore courses')}
                    />
                    <PredictionCard 
                      type="recommendation"
                      title="Upskill in React Native"
                      description="With your React background, learning React Native would complement your skillset and match 78% of mobile development jobs."
                      action="View Learning Path"
                      onActionClick={() => console.log('View learning path')}
                    />
                    <PredictionCard 
                      type="insight"
                      title="Strong JavaScript Foundation"
                      description="Your JavaScript skills are well-rounded across 15 repositories. This positions you competitively for full-stack roles."
                    />
                  </div>
                </div>
              </div>
            )}

            {activeView === "sync" && (
              <div className="max-w-7xl mx-auto">
                <ProfileSyncForm onSync={(username) => console.log('Syncing:', username)} />
              </div>
            )}

            {activeView === "trends" && (
              <div className="max-w-7xl mx-auto space-y-6">
                <div>
                  <h2 className="text-3xl font-bold">Market Trends</h2>
                  <p className="text-muted-foreground mt-1">Analyze how your skills align with job market demands</p>
                </div>

                <div className="grid gap-6">
                  <TrendChart data={mockTrendData} title="Overall Skill Demand Trends" />
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <TrendChart 
                      data={[
                        { month: 'Jan', demand: 70 },
                        { month: 'Feb', demand: 73 },
                        { month: 'Mar', demand: 76 },
                        { month: 'Apr', demand: 82 },
                        { month: 'May', demand: 85 },
                        { month: 'Jun', demand: 90 },
                      ]} 
                      title="React Demand"
                    />
                    <TrendChart 
                      data={[
                        { month: 'Jan', demand: 60 },
                        { month: 'Feb', demand: 62 },
                        { month: 'Mar', demand: 65 },
                        { month: 'Apr', demand: 70 },
                        { month: 'May', demand: 75 },
                        { month: 'Jun', demand: 82 },
                      ]} 
                      title="Python Demand"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeView === "profile" && (
              <div className="max-w-3xl mx-auto">
                <div className="text-center py-20">
                  <User className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                  <h2 className="text-2xl font-bold mb-2">Profile Settings</h2>
                  <p className="text-muted-foreground">Profile management features coming soon</p>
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
