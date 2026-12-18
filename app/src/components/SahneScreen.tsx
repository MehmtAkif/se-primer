import { FormEvent } from 'react';
import { BookOpen, MessageSquare, Send } from 'lucide-react';
import { RolDeger, Sahne, SecenekAnahtari, SeviyeDeger } from '../types/story';

interface SahneScreenProps {
  sahne: Sahne;
  rol: RolDeger;
  seviye: SeviyeDeger;
  selectedOption: SecenekAnahtari | null;
  ipucuAcik: boolean;
  secondsLeft: number;
  tutorInput: string;
  tutorReply: string | null;
  tutorLoading: boolean;
  onSelectOption: (option: SecenekAnahtari) => void;
  onRequestHint: () => void;
  onConfirm: () => void;
  onTutorInputChange: (val: string) => void;
  onTutorSubmit: () => void;
}

export function SahneScreen({
  sahne,
  rol,
  seviye,
  selectedOption,
  ipucuAcik,
  secondsLeft,
  tutorInput,
  tutorReply,
  tutorLoading,
  onSelectOption,
  onRequestHint,
  onConfirm,
  onTutorInputChange,
  onTutorSubmit,
}: SahneScreenProps) {
  const showTimer = seviye === 2;
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, Math.min(1, secondsLeft / 60));
  const strokeDashoffset = circumference * (1 - progress);

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!tutorLoading && tutorInput.trim()) {
      onTutorSubmit();
    }
  };

  return (
    <div
      data-cy="sahne"
      data-no={String(sahne.no)}
      className="animate-surface-enter space-y-5"
    >
      {/* Top progress bar + optional 60s countdown ring */}
      <header className="flex items-center justify-between gap-4 min-h-[48px]">
        <div className="font-mono text-xs font-medium tracking-[0.06em] text-[#BEC6E0] tabular-nums">
          Karar {sahne.no} / 5 · {sahne.kategori.toLocaleUpperCase('tr-TR')}
        </div>

        {showTimer && (
          <div
            className="relative w-12 h-12 flex items-center justify-center shrink-0"
            aria-label={`Kalan süre ${secondsLeft} saniye`}
          >
            <svg
              className="w-12 h-12 -rotate-90"
              viewBox="0 0 48 48"
              aria-hidden="true"
            >
              <circle
                cx="24"
                cy="24"
                r={radius}
                fill="none"
                stroke="#222A3D"
                strokeWidth="3.5"
              />
              <circle
                cx="24"
                cy="24"
                r={radius}
                fill="none"
                stroke="#F59E0B"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-[stroke-dashoffset] duration-300 ease-linear"
              />
            </svg>
            <span
              data-cy="sayac"
              className="absolute font-mono text-[13px] font-semibold text-[#FFC174] tabular-nums"
            >
              {secondsLeft}
            </span>
          </div>
        )}
      </header>

      {/* Scene narrative + role perspective */}
      <section className="space-y-3">
        <h1 className="text-[24px] leading-[30px] font-bold tracking-[-0.2px] text-[#DAE2FD]">
          {sahne.baslik}
        </h1>
        <p className="text-[16px] leading-[24px] text-[#DAE2FD]/95">
          {sahne.metin}
        </p>
        <p
          data-cy="rol-notu"
          className="text-[14px] leading-[21px] italic text-[#BEC6E0]"
        >
          {sahne.rol[rol]}
        </p>
      </section>

      {/* Decision option cards A & B (strictly equal visual weight) */}
      <div className="space-y-3" role="radiogroup" aria-label="Karar seçenekleri">
        {(['A', 'B'] as const).map((key) => {
          const opt = sahne.secenekler[key];
          const isSelected = selectedOption === key;
          return (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={isSelected}
              data-cy={`secenek-${key}`}
              onClick={() => onSelectOption(key)}
              className={`w-full text-left rounded-2xl p-4 min-h-[56px] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B] ${
                isSelected
                  ? 'bg-[#222A3D] border-2 border-[#F59E0B]'
                  : 'bg-[#171F33] border border-[#283044] hover:border-[#8990A8]'
              }`}
            >
              <span className="text-[15px] leading-[22px] font-semibold text-[#DAE2FD]">
                <span className="font-mono">{key}</span> · {opt.etiket}
              </span>
            </button>
          );
        })}
      </div>

      {/* Hint box (only in DOM when open) */}
      {ipucuAcik && (
        <div
          data-cy="ipucu"
          className="bg-[#131B2E] border border-[#283044] rounded-2xl p-4 space-y-2"
        >
          <div className="flex items-center gap-2 text-[#FFC174]">
            <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="text-[14px] font-semibold">Tutor</span>
          </div>
          <p className="text-[14px] leading-[21px] text-[#DAE2FD]/90">
            {sahne.ipucu}
          </p>
        </div>
      )}

      {/* AI Tutor reply card */}
      {(tutorLoading || tutorReply !== null) && (
        <div
          data-cy="tutor-cevap"
          className="bg-[#131B2E] border border-[#283044] rounded-2xl p-4 space-y-2"
        >
          <div className="flex items-center gap-2 text-[#8FD5FF]">
            <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="text-[14px] font-semibold">Tutor yanıtı</span>
          </div>
          {tutorLoading ? (
            <p className="text-[14px] leading-[21px] text-[#BEC6E0]">
              Düşünüyor…
            </p>
          ) : (
            <p className="text-[14px] leading-[21px] text-[#DAE2FD]/95">
              {tutorReply}
            </p>
          )}
        </div>
      )}

      {/* Free-text AI Tutor prompt input */}
      <form onSubmit={handleFormSubmit} className="flex items-center gap-2.5">
        <input
          type="text"
          data-cy="tutor-girdi"
          value={tutorInput}
          onChange={(e) => onTutorInputChange(e.target.value)}
          placeholder="Tutor'a sor…"
          aria-label="Tutor'a sor"
          className="flex-1 min-h-[48px] px-4 rounded-xl bg-[#131B2E] border border-[#283044] text-[14px] text-[#DAE2FD] placeholder:text-[#8990A8] focus:outline-none focus:border-[#F59E0B]"
        />
        <button
          type="submit"
          data-cy="tutor-gonder"
          disabled={tutorLoading || !tutorInput.trim()}
          aria-label="Tutor'a gönder"
          className="min-h-[48px] min-w-[48px] rounded-xl bg-[#F59E0B] text-[#2A1700] hover:bg-[#FFC174] disabled:bg-[#222A3D] disabled:text-[#8990A8] flex items-center justify-center transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
        >
          <Send className="w-5 h-5" aria-hidden="true" />
        </button>
      </form>

      {/* Bottom action bar */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <button
          type="button"
          data-cy="ipucu-iste"
          onClick={onRequestHint}
          disabled={ipucuAcik}
          className={`min-h-[48px] px-4 rounded-xl border text-[15px] font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B] ${
            ipucuAcik
              ? 'bg-[#131B2E] border-[#283044] text-[#8990A8] cursor-default'
              : 'bg-[#171F33] border-[#283044] text-[#DAE2FD] hover:border-[#8990A8] cursor-pointer'
          }`}
        >
          İpucu iste
        </button>
        <button
          type="button"
          data-cy="onayla"
          disabled={!selectedOption}
          onClick={onConfirm}
          className={`min-h-[48px] px-4 rounded-xl text-[15px] font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B] ${
            selectedOption
              ? 'bg-[#F59E0B] text-[#2A1700] hover:bg-[#FFC174] active:scale-[0.99] cursor-pointer'
              : 'bg-[#222A3D] text-[#8990A8] border border-[#283044] cursor-not-allowed'
          }`}
        >
          Onayla
        </button>
      </div>
    </div>
  );
}
