import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";
import step1Image from "@assets/generated_images/GitHub_sync_interface_ddca1976.png";
import step2Image from "@assets/generated_images/Skills_extraction_visualization_15478987.png";
import step3Image from "@assets/generated_images/Trend_predictions_display_323a294c.png";

const steps = [
  {
    number: "01",
    title: "Connect Your Profile",
    description: "Link your GitHub account in seconds. We'll analyze your repositories, languages, and contributions to build your skill profile.",
    image: step1Image,
  },
  {
    number: "02",
    title: "Extract Your Skills",
    description: "Our AI automatically detects your technical skills, experience levels, and areas of expertise from your code and projects.",
    image: step2Image,
  },
  {
    number: "03",
    title: "Get AI Insights",
    description: "Receive personalized predictions, trend analysis, and actionable recommendations to advance your career.",
    image: step3Image,
  },
];

export default function HowItWorks() {
  return (
    <section className="py-24 bg-accent/5" id="how-it-works">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold mb-4">
            How It Works
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Three simple steps to unlock your career potential
          </p>
        </div>
        
        <div className="space-y-16">
          {steps.map((step, index) => (
            <div 
              key={index}
              className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center"
            >
              <div className={`space-y-6 ${index % 2 === 1 ? 'lg:order-2' : ''}`}>
                <div className="inline-block">
                  <div className="text-6xl font-bold text-primary/20">
                    {step.number}
                  </div>
                </div>
                <h3 className="text-3xl font-bold">{step.title}</h3>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
                {index < steps.length - 1 && (
                  <div className="flex items-center gap-2 text-primary font-medium">
                    <span>Next Step</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                )}
              </div>
              
              <div className={index % 2 === 1 ? 'lg:order-1' : ''}>
                <Card className="overflow-hidden shadow-lg">
                  <CardContent className="p-0">
                    <img 
                      src={step.image} 
                      alt={step.title}
                      className="w-full h-auto"
                    />
                  </CardContent>
                </Card>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
