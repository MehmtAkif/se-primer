import { GirisSorusu, HedefDeger, OyuncuSecimleri, RolDeger, SeviyeDeger } from '../types/story';

interface GirisScreenProps {
  sorular: GirisSorusu[];
  acilisBaslik: string;
  secimler: OyuncuSecimleri;
  onSelect: (ad: 'seviye' | 'rol' | 'hedef', deger: SeviyeDeger | RolDeger | HedefDeger) => void;
  onStart: () => void;
}

export function GirisScreen({
  sorular,
  acilisBaslik,
  secimler,
  onSelect,
  onStart,
}: GirisScreenProps) {
  const hazir =
    secimler.seviye !== null && secimler.rol !== null && secimler.hedef !== null;

  return (
    <div className="animate-surface-enter space-y-6">
      <header className="space-y-2.5 pt-1">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="w-2.5 h-2.5 rounded-full bg-[#F59E0B] shrink-0"
          />
          <span className="font-mono text-xs font-semibold tracking-[0.08em] uppercase text-[#FFC174]">
            08:00 · ACİL NÖBET
          </span>
        </div>
        <h1 className="text-[30px] leading-[36px] font-bold tracking-[-0.25px] text-[#DAE2FD]">
          SE Primer
        </h1>
        <p className="text-[16px] leading-[24px] text-[#BEC6E0]">{acilisBaslik}</p>
      </header>

      <div className="space-y-4">
        {sorular.map((soru) => {
          const seciliDeger = secimler[soru.ad];
          return (
            <section
              key={soru.ad}
              data-cy={`soru-${soru.ad}`}
              className="bg-[#131B2E] border border-[#283044] rounded-2xl p-4 space-y-3.5"
            >
              <h2 className="text-[16px] leading-[22px] font-semibold text-[#DAE2FD]">
                {soru.soru}
              </h2>
              <div className="flex flex-wrap gap-2.5">
                {soru.secenekler.map((opt) => {
                  const secili = seciliDeger === opt.deger;
                  return (
                    <button
                      key={String(opt.deger)}
                      type="button"
                      data-cy={`secenek-${soru.ad}-${opt.deger}`}
                      aria-pressed={secili}
                      onClick={() => onSelect(soru.ad, opt.deger)}
                      className={`min-h-[44px] px-4 py-2.5 rounded-full text-[14px] leading-[20px] font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B] ${
                        secili
                          ? 'bg-[#F59E0B]/15 text-[#FFC174] border-[1.5px] border-[#F59E0B]'
                          : 'bg-[#222A3D] text-[#DAE2FD] border border-[#283044] hover:border-[#8990A8]'
                      }`}
                    >
                      {opt.etiket}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <div className="pt-2">
        <button
          type="button"
          data-cy="basla"
          disabled={!hazir}
          onClick={onStart}
          className={`w-full min-h-[50px] px-6 py-3 rounded-xl text-[15px] font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B] ${
            hazir
              ? 'bg-[#F59E0B] text-[#2A1700] hover:bg-[#FFC174] cursor-pointer active:scale-[0.99]'
              : 'bg-[#222A3D] text-[#8990A8] border border-[#283044] cursor-not-allowed'
          }`}
        >
          Başla
        </button>
      </div>
    </div>
  );
}
