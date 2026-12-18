import {
  AlertTriangle,
  BadgeCheck,
  Bookmark,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { KararKaydi, SonAnahtari } from '../types/story';

interface SonScreenProps {
  sonAnahtari: SonAnahtari;
  baslik: string;
  metin: string;
  hedefNotu: string;
  kararlar: KararKaydi[];
  onRestart: () => void;
}

const BADGE_LABELS: Record<SonAnahtari, string> = {
  iyi: 'İYİ SON',
  orta: 'ORTA SON',
  kotu: 'KÖTÜ SON',
};

export function SonScreen({
  sonAnahtari,
  baslik,
  metin,
  hedefNotu,
  kararlar,
  onRestart,
}: SonScreenProps) {
  const badgeStyle =
    sonAnahtari === 'iyi'
      ? 'bg-[#005137] text-[#BEFFDC]'
      : sonAnahtari === 'orta'
        ? 'bg-[#472A00] text-[#FFC174]'
        : 'bg-[#93000A] text-[#FFDAD6]';

  const badgeIconColor =
    sonAnahtari === 'iyi'
      ? 'text-[#45DFA4]'
      : sonAnahtari === 'orta'
        ? 'text-[#FFC174]'
        : 'text-[#FFB4AB]';

  return (
    <div
      data-cy="son"
      data-son={sonAnahtari}
      className="animate-surface-enter space-y-5"
    >
      <div className="space-y-3 pt-1">
        <div
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase ${badgeStyle}`}
        >
          <BadgeCheck
            className={`w-4 h-4 shrink-0 ${badgeIconColor}`}
            aria-hidden="true"
          />
          <span>{BADGE_LABELS[sonAnahtari]}</span>
        </div>

        <h1 className="text-[26px] leading-[32px] font-bold tracking-[-0.25px] text-[#DAE2FD]">
          {baslik}
        </h1>

        <p className="text-[16px] leading-[24px] text-[#BEC6E0]">{metin}</p>
      </div>

      {/* 5-decision summary card matching Stitch son.png */}
      <section
        aria-label="Karar özeti"
        className="bg-[#131B2E] border border-[#283044] rounded-2xl divide-y divide-[#283044]"
      >
        {kararlar.map((karar) => (
          <div
            key={karar.sahneNo}
            className="flex items-center justify-between px-4 py-3.5 min-h-[50px]"
          >
            <span className="text-[15px] font-semibold text-[#DAE2FD]">
              {karar.kategori}
            </span>
            {karar.riskli ? (
              <AlertTriangle
                className="w-5 h-5 text-[#FFB4AB] shrink-0"
                aria-label="Riskli karar"
              />
            ) : (
              <CheckCircle2
                className="w-5 h-5 text-[#45DFA4] shrink-0"
                aria-label="Güvenli karar"
              />
            )}
          </div>
        ))}
      </section>

      {/* Personalized goal note */}
      <section
        data-cy="hedef-notu"
        className="bg-[#131B2E] border border-[#283044] rounded-2xl p-4 flex items-start gap-3"
      >
        <Bookmark
          className="w-5 h-5 text-[#FFC174] shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <p className="text-[14px] leading-[21px] text-[#DAE2FD]/95">
          {hedefNotu}
        </p>
      </section>

      <div className="pt-2">
        <button
          type="button"
          data-cy="yeniden"
          onClick={onRestart}
          className="w-full min-h-[50px] px-6 py-3 rounded-xl bg-[#F59E0B] text-[#2A1700] hover:bg-[#FFC174] active:scale-[0.99] text-[15px] font-semibold inline-flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Yeniden oyna</span>
        </button>
      </div>
    </div>
  );
}
