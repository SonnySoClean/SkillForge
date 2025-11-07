import PredictionCard from '../PredictionCard';

export default function PredictionCardExample() {
  return (
    <div className="max-w-2xl p-4 space-y-4">
      <PredictionCard 
        type="opportunity"
        title="TypeScript Demand Rising"
        description="Based on market trends, TypeScript skills are in high demand. Your proficiency could open up 40% more job opportunities."
        action="Explore Courses"
        onActionClick={() => console.log('Explore courses clicked')}
      />
      <PredictionCard 
        type="recommendation"
        title="Upskill in React"
        description="With your JavaScript background, learning React would complement your skillset and match 78% of job postings in your area."
        action="View Learning Path"
        onActionClick={() => console.log('View learning path clicked')}
      />
    </div>
  );
}
