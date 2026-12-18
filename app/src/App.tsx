import { useCallback, useEffect, useState } from 'react';
import hikayeRaw from './data/hikaye.json';
import { AcilisScreen } from './components/AcilisScreen';
import { GirisScreen } from './components/GirisScreen';
import { SahneScreen } from './components/SahneScreen';
import { SonScreen } from './components/SonScreen';
import { SonucScreen } from './components/SonucScreen';
import {
  HedefDeger,
  HikayeData,
  KararKaydi,
  OyuncuSecimleri,
  RolDeger,
  SecenekAnahtari,
  SeviyeDeger,
  SonAnahtari,
  TutorBaglami,
} from './types/story';

const hikaye = hikayeRaw as HikayeData;

type ScreenState = 'giris' | 'acilis' | 'sahne' | 'sonuc' | 'son';

const INITIAL_SECIMLER: OyuncuSecimleri = {
  seviye: null,
  rol: null,
  hedef: null,
};

const COUNTDOWN_SECONDS = 60;

export default function App() {
  const [screen, setScreen] = useState<ScreenState>('giris');
  const [secimler, setSecimler] = useState<OyuncuSecimleri>(INITIAL_SECIMLER);
  const [sahneIndex, setSahneIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<SecenekAnahtari | null>(null);
  const [ipucuAcik, setIpucuAcik] = useState<boolean>(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(COUNTDOWN_SECONDS);
  const [kararlar, setKararlar] = useState<KararKaydi[]>([]);
  const [sonKarar, setSonKarar] = useState<KararKaydi | null>(null);

  const [tutorInput, setTutorInput] = useState<string>('');
  const [tutorReply, setTutorReply] = useState<string | null>(null);
  const [tutorLoading, setTutorLoading] = useState<boolean>(false);

  const activeSahne = hikaye.sahneler[sahneIndex];

  const resetSceneControls = useCallback((seviye: SeviyeDeger | null) => {
    setSelectedOption(null);
    setIpucuAcik(seviye === 0);
    setSecondsLeft(COUNTDOWN_SECONDS);
    setTutorInput('');
    setTutorReply(null);
    setTutorLoading(false);
  }, []);

  const commitDecision = useCallback(
    (choice: SecenekAnahtari, sureDoldu: boolean) => {
      const sahne = hikaye.sahneler[sahneIndex];
      const secenek = sahne.secenekler[choice];
      const kayit: KararKaydi = {
        sahneNo: sahne.no,
        kategori: sahne.kategori,
        secilen: choice,
        riskli: secenek.riskli,
        sureDoldu,
      };
      setSonKarar(kayit);
      setKararlar((prev) => [...prev, kayit]);
      setScreen('sonuc');
    },
    [sahneIndex]
  );

  // 60-second countdown for "Deneyimliyim" (seviye === 2) using setInterval
  useEffect(() => {
    if (screen !== 'sahne' || secimler.seviye !== 2) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [screen, secimler.seviye, sahneIndex]);

  // Auto-apply risky option when timer reaches 0
  useEffect(() => {
    if (screen === 'sahne' && secimler.seviye === 2 && secondsLeft === 0) {
      const sahne = hikaye.sahneler[sahneIndex];
      const riskyKey: SecenekAnahtari = sahne.secenekler.A.riskli ? 'A' : 'B';
      commitDecision(riskyKey, true);
    }
  }, [screen, secimler.seviye, secondsLeft, sahneIndex, commitDecision]);

  const handleSelectGiris = (
    ad: 'seviye' | 'rol' | 'hedef',
    deger: SeviyeDeger | RolDeger | HedefDeger
  ) => {
    setSecimler((prev) => ({ ...prev, [ad]: deger }));
  };

  const handleStart = () => {
    if (
      secimler.seviye === null ||
      secimler.rol === null ||
      secimler.hedef === null
    ) {
      return;
    }
    setScreen('acilis');
  };

  const handleStartScenes = () => {
    setSahneIndex(0);
    setKararlar([]);
    setSonKarar(null);
    resetSceneControls(secimler.seviye);
    setScreen('sahne');
  };

  const handleConfirmDecision = () => {
    if (!selectedOption) return;
    commitDecision(selectedOption, false);
  };

  const handleContinueFromResult = () => {
    if (sahneIndex + 1 < hikaye.sahneler.length) {
      setSahneIndex((prev) => prev + 1);
      resetSceneControls(secimler.seviye);
      setScreen('sahne');
    } else {
      setScreen('son');
    }
  };

  const handleRestart = () => {
    setSecimler(INITIAL_SECIMLER);
    setSahneIndex(0);
    setKararlar([]);
    setSonKarar(null);
    resetSceneControls(null);
    setScreen('giris');
  };

  const handleTutorSubmit = async () => {
    const mesaj = tutorInput.trim();
    if (!mesaj || secimler.rol === null || secimler.seviye === null) return;

    const rolSoru = hikaye.girisSorulari.find((q) => q.ad === 'rol');
    const seviyeSoru = hikaye.girisSorulari.find((q) => q.ad === 'seviye');
    const rolEtiket =
      rolSoru?.secenekler.find((o) => o.deger === secimler.rol)?.etiket ??
      secimler.rol;
    const seviyeEtiket =
      seviyeSoru?.secenekler.find((o) => o.deger === secimler.seviye)?.etiket ??
      String(secimler.seviye);

    // Strictly build payload WITHOUT riskli, ne, neden, or derin
    const payload: TutorBaglami = {
      no: activeSahne.no,
      kategori: activeSahne.kategori,
      baslik: activeSahne.baslik,
      metin: activeSahne.metin,
      rol_etiket: rolEtiket,
      rol_notu: activeSahne.rol[secimler.rol],
      seviye_etiket: seviyeEtiket,
      a_etiket: activeSahne.secenekler.A.etiket,
      b_etiket: activeSahne.secenekler.B.etiket,
      kavram: activeSahne.kavram,
      ipucu: activeSahne.ipucu,
      mesaj,
    };

    setTutorLoading(true);
    try {
      const response = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('Tutor unavailable');
      }

      const data = (await response.json()) as { reply?: string };
      if (!data.reply || !data.reply.trim()) {
        throw new Error('Empty reply');
      }

      setTutorReply(data.reply.trim());
    } catch {
      setTutorReply(`${activeSahne.ipucu} (tutor çevrimdışı)`);
    } finally {
      setTutorLoading(false);
    }
  };

  const computeEnding = (): SonAnahtari => {
    const riskyCount = kararlar.filter((k) => k.riskli).length;
    if (riskyCount <= 1) return 'iyi';
    if (riskyCount === 2) return 'orta';
    return 'kotu';
  };

  const sonAnahtari = computeEnding();

  return (
    <div className="min-h-screen bg-[#0B1326] text-[#DAE2FD] flex flex-col items-center justify-start px-4 py-6 sm:py-10">
      <main className="w-full max-w-[420px]">
        {screen === 'giris' && (
          <GirisScreen
            sorular={hikaye.girisSorulari}
            acilisBaslik={hikaye.acilis.baslik}
            secimler={secimler}
            onSelect={handleSelectGiris}
            onStart={handleStart}
          />
        )}

        {screen === 'acilis' && (
          <AcilisScreen
            baslik={hikaye.acilis.baslik}
            metin={hikaye.acilis.metin}
            onContinue={handleStartScenes}
          />
        )}

        {screen === 'sahne' &&
          secimler.rol !== null &&
          secimler.seviye !== null && (
            <SahneScreen
              sahne={activeSahne}
              rol={secimler.rol}
              seviye={secimler.seviye}
              selectedOption={selectedOption}
              ipucuAcik={ipucuAcik}
              secondsLeft={secondsLeft}
              tutorInput={tutorInput}
              tutorReply={tutorReply}
              tutorLoading={tutorLoading}
              onSelectOption={setSelectedOption}
              onRequestHint={() => setIpucuAcik(true)}
              onConfirm={handleConfirmDecision}
              onTutorInputChange={setTutorInput}
              onTutorSubmit={handleTutorSubmit}
            />
          )}

        {screen === 'sonuc' && sonKarar && (
          <SonucScreen
            sahne={activeSahne}
            secilen={sonKarar.secilen}
            sureDoldu={sonKarar.sureDoldu}
            onContinue={handleContinueFromResult}
          />
        )}

        {screen === 'son' && secimler.hedef !== null && (
          <SonScreen
            sonAnahtari={sonAnahtari}
            baslik={hikaye.sonlar[sonAnahtari].baslik}
            metin={hikaye.sonlar[sonAnahtari].metin}
            hedefNotu={hikaye.hedefNotu[secimler.hedef]}
            kararlar={kararlar}
            onRestart={handleRestart}
          />
        )}
      </main>
    </div>
  );
}
