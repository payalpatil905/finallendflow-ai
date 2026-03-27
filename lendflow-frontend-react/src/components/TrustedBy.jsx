export default function TrustedBy() {
  const companies = [
    { icon: 'account_balance', name: 'Global Trust' },
    { icon: 'shield_with_heart', name: 'SecureBank' },
    { icon: 'finance', name: 'Apex Capital' },
    { icon: 'token', name: 'VaultCore' },
  ];

  const handlePartnerClick = (company) => {
    alert(`Selected partner: ${company}`);
    console.log('Partner clicked:', company);
  };

  return (
    <section className="px-12 py-20 bg-white">
      <div className="max-w-6xl mx-auto">
        <p className="text-center text-[10px] font-bold text-secondary/60 uppercase tracking-[0.2em] mb-12">Trusted by Financial Leaders</p>
        <div className="flex flex-wrap justify-center items-center gap-12 md:gap-24 grayscale opacity-40">
          {companies.map((company, index) => (
            <button
              key={index}
              type="button"
              onClick={() => handlePartnerClick(company.name)}
              className="flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-primary rounded"
            >
              <span className="material-symbols-outlined text-3xl">{company.icon}</span>
              <span className="headline-font font-bold text-xl">{company.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}