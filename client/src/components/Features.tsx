import { Code2, TrendingUp, Sparkles, Github } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    icon: Github,
    title: "GitHub Sync",
    description: "One-click import of your public repositories. Auto-detect skills from your code, languages, and project patterns.",
  },
  {
    icon: TrendingUp,
    title: "Trend Radar",
    description: "Real-time analysis of job market trends using live APIs. See which of your skills are rising or falling in demand.",
  },
  {
    icon: Sparkles,
    title: "AI Predictions",
    description: "Get personalized career recommendations and skill gap analysis powered by advanced AI algorithms.",
  },
  {
    icon: Code2,
    title: "Skill Scoring",
    description: "Match your abilities against current job requirements. Track your progress and skill development over time.",
  },
];

export default function Features() {
  return (
    <section className="py-24 bg-background" id="features">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">
            Everything you need to stay ahead
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Comprehensive tools to analyze, predict, and optimize your career path
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card 
              key={index} 
              className="hover-elevate transition-all duration-300"
              data-testid={`card-feature-${index}`}
            >
              <CardContent className="p-6 space-y-4">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
