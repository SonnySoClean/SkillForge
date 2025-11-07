import UsageBanner from '../UsageBanner';

export default function UsageBannerExample() {
  return (
    <div className="max-w-2xl p-4">
      <UsageBanner 
        usedCount={2}
        totalCount={3}
        onUpgrade={() => console.log('Upgrade clicked')}
      />
    </div>
  );
}
