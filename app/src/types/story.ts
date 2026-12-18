export type SeviyeDeger = 0 | 1 | 2;
export type RolDeger = 'backend' | 'devops' | 'qa';
export type HedefDeger = 'is' | 'staj' | 'merak';
export type SecenekAnahtari = 'A' | 'B';
export type SonAnahtari = 'iyi' | 'orta' | 'kotu';

export interface GirisSecenegi {
  deger: SeviyeDeger | RolDeger | HedefDeger;
  etiket: string;
}

export interface GirisSorusu {
  ad: 'seviye' | 'rol' | 'hedef';
  soru: string;
  secenekler: GirisSecenegi[];
}

export interface SahneSecenegi {
  etiket: string;
  riskli: boolean;
  ne: string;
  neden: string;
}

export interface Sahne {
  no: number;
  kategori: string;
  baslik: string;
  metin: string;
  rol: Record<RolDeger, string>;
  secenekler: {
    A: SahneSecenegi;
    B: SahneSecenegi;
  };
  derin: string;
  ipucu: string;
  kavram: string;
}

export interface HikayeData {
  _not: string;
  girisSorulari: GirisSorusu[];
  acilis: {
    baslik: string;
    metin: string;
  };
  sahneler: Sahne[];
  sonKurali: Record<SonAnahtari, string>;
  sonlar: Record<
    SonAnahtari,
    {
      baslik: string;
      metin: string;
    }
  >;
  hedefNotu: Record<HedefDeger, string>;
}

export interface OyuncuSecimleri {
  seviye: SeviyeDeger | null;
  rol: RolDeger | null;
  hedef: HedefDeger | null;
}

export interface KararKaydi {
  sahneNo: number;
  kategori: string;
  secilen: SecenekAnahtari;
  riskli: boolean;
  sureDoldu: boolean;
}

export interface TutorBaglami {
  no: number;
  kategori: string;
  baslik: string;
  metin: string;
  rol_etiket: string;
  rol_notu: string;
  seviye_etiket: string;
  a_etiket: string;
  b_etiket: string;
  kavram: string;
  ipucu: string;
  mesaj: string;
}
