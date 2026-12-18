interface AcilisScreenProps {
  baslik: string;
  metin: string;
  onContinue: () => void;
}

export function AcilisScreen({ baslik, metin, onContinue }: AcilisScreenProps) {
  return (
    <div data-cy="acilis" className="animate-surface-enter space-y-6 pt-2">
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="w-2.5 h-2.5 rounded-full bg-[#F59E0B] shrink-0"
        />
        <span className="font-mono text-xs font-semibold tracking-[0.08em] uppercase text-[#FFC174]">
          08:00 · ACİL NÖBET
        </span>
      </div>

      <section className="bg-[#131B2E] border border-[#283044] rounded-2xl p-5 space-y-4">
        <h1 className="text-[24px] leading-[30px] font-bold tracking-[-0.2px] text-[#DAE2FD]">
          {baslik}
        </h1>
        <p className="text-[16px] leading-[24px] text-[#DAE2FD]/90">{metin}</p>
      </section>

      <button
        type="button"
        data-cy="devam"
        onClick={onContinue}
        className="w-full min-h-[50px] px-6 py-3 rounded-xl bg-[#F59E0B] text-[#2A1700] hover:bg-[#FFC174] active:scale-[0.99] text-[15px] font-semibold transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
      >
        Devam
      </button>
    </div>
  );
}
