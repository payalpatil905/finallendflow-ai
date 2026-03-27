export default function LoanResultCard({ creditScore, status, risk }) {
  return (
    <div className="bg-white p-8 rounded-xl shadow-md max-w-md mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-center">Loan Application Result</h2>
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <span className="font-medium text-gray-700">Credit Score:</span>
          <span className="text-lg font-bold text-blue-600">{creditScore}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="font-medium text-gray-700">Loan Status:</span>
          <span className={`text-lg font-bold ${status === 'Approved' ? 'text-green-600' : 'text-red-600'}`}>
            {status}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="font-medium text-gray-700">Risk Level:</span>
          <span className={`text-lg font-bold ${risk === 'Low' ? 'text-green-600' : 'text-red-600'}`}>
            {risk}
          </span>
        </div>
      </div>
    </div>
  );
}