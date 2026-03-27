export default function InfoCard({ title, value, color = 'blue' }) {
  const colorClasses = {
    blue: 'border-blue-500 text-blue-600',
    green: 'border-green-500 text-green-600',
    red: 'border-red-500 text-red-600'
  };

  return (
    <div className={`bg-white p-6 rounded-lg shadow-md border-l-4 ${colorClasses[color]}`}>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}