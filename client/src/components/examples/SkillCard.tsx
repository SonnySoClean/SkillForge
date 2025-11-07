import SkillCard from '../SkillCard';

export default function SkillCardExample() {
  return (
    <div className="max-w-sm p-4">
      <SkillCard 
        name="JavaScript"
        level={8}
        demand={92}
        trend="up"
        repoCount={12}
      />
    </div>
  );
}
