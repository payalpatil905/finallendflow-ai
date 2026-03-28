export default function TrustedBy() {
  return (
    <section className="px-12 py-20 bg-white">
      <div className="max-w-6xl mx-auto text-center">
        <p className="text-[10px] font-bold text-secondary/60 uppercase tracking-[0.2em] mb-12">
          Trusted by Financial Leaders
        </p>
        <div className="flex flex-wrap justify-center items-center gap-12 md:gap-24 grayscale opacity-40">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-3xl">account_balance</span>
            <span className="font-headline font-bold text-xl">Global Trust</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-3xl">shield_with_heart</span>
            <span className="font-headline font-bold text-xl">SecureBank</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-3xl">finance</span>
            <span className="font-headline font-bold text-xl">Apex Capital</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-3xl">token</span>
            <span className="font-headline font-bold text-xl">VaultCore</span>
          </div>
        </div>
      </div>
    </section>
  );
}