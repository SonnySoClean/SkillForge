import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, TrendingUp } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import AuthDialog from "./AuthDialog";
import heroImage from "@assets/generated_images/Dashboard_mockup_for_hero_a1563542.png";

export default function Hero() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("signup");

  function handleGetStarted() {
    if (user) {
      setLocation("/dashboard");
    } else {
      setAuthMode("signup");
      setAuthDialogOpen(true);
    }
  }

  function handleSeeDemo() {
    const section = document.getElementById("how-it-works");
    section?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <>
      <section className="relative min-h-screen flex items-center bg-gradient-to-br from-background via-background to-accent/5">
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20">
                <TrendingUp className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">Career Intelligence Platform</span>
              </div>
              
              <h1 className="text-5xl lg:text-6xl font-bold tracking-tight">
                Analyze Your Skills.{" "}
                <span className="text-primary">Predict Your Career.</span>
              </h1>
              
              <p className="text-xl text-muted-foreground max-w-2xl leading-relaxed">
                Connect your GitHub profile and discover how your skills align with job market trends. 
                Get AI-powered insights and actionable recommendations to future-proof your career.
              </p>
              
              <div className="flex flex-wrap gap-4">
                <Button 
                  size="lg" 
                  className="gap-2 group"
                  onClick={handleGetStarted}
                  data-testid="button-start-free"
                >
                  {user ? "Go to Dashboard" : "Start Free"}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Button 
                  size="lg" 
                  variant="outline"
                  onClick={handleSeeDemo}
                  data-testid="button-see-demo"
                >
                  See How It Works
                </Button>
              </div>
            
            <div className="flex items-center gap-8 pt-4">
              <div>
                <div className="text-3xl font-bold">10K+</div>
                <div className="text-sm text-muted-foreground">Active Users</div>
              </div>
              <div className="h-12 w-px bg-border"></div>
              <div>
                <div className="text-3xl font-bold">50K+</div>
                <div className="text-sm text-muted-foreground">Skills Analyzed</div>
              </div>
              <div className="h-12 w-px bg-border"></div>
              <div>
                <div className="text-3xl font-bold">95%</div>
                <div className="text-sm text-muted-foreground">Accuracy Rate</div>
              </div>
            </div>
          </div>
          
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-chart-2/20 blur-3xl opacity-50 rounded-full"></div>
            <div className="relative rounded-xl overflow-hidden shadow-2xl border border-card-border bg-card p-2">
              <img 
                src={heroImage} 
                alt="SkillForge Dashboard Preview" 
                className="w-full h-auto rounded-lg"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
      
      <AuthDialog
        open={authDialogOpen}
        onOpenChange={setAuthDialogOpen}
        mode={authMode}
        onModeChange={setAuthMode}
      />
    </>
  );
}
