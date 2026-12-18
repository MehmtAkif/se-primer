import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { Sahne, SecenekAnahtari } from '../types/story';

interface SonucScreenProps {
  sahne: Sahne;
  secilen: SecenekAnahtari;
  sureDoldu: boolean;
  onContinue: () => void;
}

export function SonucScreen({
  sahne,
  secilen,
  sureDoldu,
  onContinue,
}: SonucScreenProps) {
  const option = sahne.secenekler[secilen];

  return (
    <div data-cy="sonuc" className="animate-surface-enter space-y-5">
      <header className="flex items-center justify-between gap-3 min-h-[40px]">
        <span className="font-mono text-xs font-medium tracking-[0.06em] text-[#BEC6E0] tabular-nums">
          Karar {sahne.no} / 5 · {sahne.kategori.toLocaleUpperCase('tr-TR')}
        </span>

        {sureDoldu && (
          <div
            data-cy="sure-doldu"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#93000A] text-[#FFDAD6] text-xs font-semibold"
          >
            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Süre doldu</span>
          </div>
        )}
      </header>

      {/* Chosen decision status pill/card */}
      <div
        className={`rounded-2xl p-4 border flex items-start gap-3 ${
          option.riskli
            ? 'bg-[#93000A]/25 border-[#FFB4AB]/30 text-[#FFDAD6]'
            : 'bg-[#005137]/30 border-[#45DFA4]/30 text-[#BEFFDC]'
        }`}
      >
        {option.riskli ? (
          <AlertTriangle
            className="w-5 h-5 text-[#FFB4AB] shrink-0 mt-0.5"
            aria-hidden="true"
          />
        ) : (
          <CheckCircle2
            className="w-5 h-5 text-[#45DFA4] shrink-0 mt-0.5"
            aria-hidden="true"
          />
        )}
        <div className="space-y-0.5">
          <div className="font-mono text-xs uppercase tracking-wider opacity-85">
            Seçim {secilen}
          </div>
          <div className="text-[15px] font-semibold leading-snug text-[#DAE2FD]">
            {option.etiket}
          </div>
        </div>
      </div>

      {/* Ne oldu? */}
      <section className="bg-[#131B2E] border border-[#283044] rounded-2xl p-5 space-y-2">
        <h2 className="text-[15px] font-semibold text-[#FFC174]">Ne oldu?</h2>
        <p
          data-cy="ne-oldu"
          className="text-[16px] leading-[24px] text-[#DAE2FD]"
        >
          {option.ne}
        </p>
      </section>

      {/* Neden? */}
      <section className="bg-[#131B2E] border border-[#283044] rounded-2xl p-5 space-y-2">
        <h2 className="text-[15px] font-semibold text-[#8FD5FF]">Neden?</h2>
        <p
          data-cy="neden"
          className="text-[16px] leading-[24px] text-[#DAE2FD]/95"
        >
          {option.neden}
        </p>
      </section>

      <div className="pt-1">
        <button
          type="button"
          data-cy="devam"
          onClick={onContinue}
          className="w-full min-h-[50px] px-6 py-3 rounded-xl bg-[#F59E0B] text-[#2A1700] hover:bg-[#FFC174] active:scale-[0.99] text-[15px] font-semibold transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
        >
          Devam
        </button>
      </div>
    </div>
  );
}
