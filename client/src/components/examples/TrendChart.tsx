import TrendChart from '../TrendChart';

//todo: remove mock functionality
const mockData = [
  { month: 'Jan', demand: 65, growth: 5 },
  { month: 'Feb', demand: 68, growth: 7 },
  { month: 'Mar', demand: 72, growth: 10 },
  { month: 'Apr', demand: 78, growth: 15 },
  { month: 'May', demand: 82, growth: 18 },
  { month: 'Jun', demand: 88, growth: 22 },
];

export default function TrendChartExample() {
  return (
    <div className="p-4">
      <TrendChart data={mockData} />
    </div>
  );
}
