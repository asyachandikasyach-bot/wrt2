export interface EssayType {
  id: string;
  name: string;
  thinkingGroup: "Argument" | "Discussion" | "Analysis";
  role: string;
  roleIcon: string;
  description: string;
  introK3Formula: string;
  conclusionK2Formula: string;
  bodyRelation: string;
  // FASE 0 - Question Unpacking
  unpackingLabels: {
    first: string;
    second: string;
  };
  coreALabel: string;
  coreAHelper: string;
  coreBLabel: string;
  coreBHelper: string;
}

export const ESSAY_TYPES: EssayType[] = [
  {
    id: "opinion",
    name: "Opinion (Agree/Disagree)",
    thinkingGroup: "Argument",
    role: "Pengacara",
    roleIcon: "⚖️",
    description: "To what extent do you agree or disagree?",
    introK3Formula: "I firmly believe that [A] is beneficial because it leads to [B]",
    conclusionK2Formula: "Tegaskan posisi tanpa alasan baru",
    bodyRelation: "Body 1: A (sisi didukung) → B (manfaat utama) | Body 2: Counter-argument → Response",
    unpackingLabels: {
      first: "Kalimat ide (Fenomena/Kebijakan)",
      second: "Perintah soal (Value Judgement)",
    },
    coreALabel: "Kebijakan / Praktik / Tren",
    coreAHelper: "Apa yang sedang dinilai?",
    coreBLabel: "Dampak Utama / Nilai Akhir",
    coreBHelper: "Apa nilai BESAR yang menjadi dasar Anda setuju atau tidak setuju?",
  },
  {
    id: "positive-negative",
    name: "Positive/Negative Development",
    thinkingGroup: "Argument",
    role: "Pengacara",
    roleIcon: "⚖️",
    description: "Is this a positive or negative development?",
    introK3Formula: "I believe this is a positive development because [A] leads to [B]",
    conclusionK2Formula: "Tegaskan posisi (positive/negative)",
    bodyRelation: "Body 1: A (sisi didukung) → B (dampak) | Body 2: Counter-argument",
    unpackingLabels: {
      first: "Kalimat fakta (Fenomena)",
      second: "Perintah soal (Menilai A)",
    },
    coreALabel: "Tren / Perkembangan",
    coreAHelper: "Apa fenomena yang terjadi?",
    coreBLabel: "Dampak Keseluruhan (Overall Impact)",
    coreBHelper: "Positif/negatif terhadap APA secara keseluruhan?",
  },
  {
    id: "outweigh",
    name: "Advantages/Disadvantages (Outweigh)",
    thinkingGroup: "Argument",
    role: "Hakim",
    roleIcon: "⚖️",
    description: "Do the advantages outweigh the disadvantages?",
    introK3Formula: "Overall, the benefits of [A] outweigh the drawbacks associated with [B]",
    conclusionK2Formula: "Vonis akhir (hakim)",
    bodyRelation: "Body 1: A (faktor menang) → B (dampak jangka panjang) | Body 2: Counter-side",
    unpackingLabels: {
      first: "Subjek utama (Fenomena)",
      second: "Perintah soal (Menimbang Nilai)",
    },
    coreALabel: "Fenomena / Sistem",
    coreAHelper: "Apa yang sedang ditimbang?",
    coreBLabel: "Nilai Akhir yang Ditimbang",
    coreBHelper: "Keuntungan dan kerugian ini dinilai terhadap HASIL AKHIR apa?",
  },
  {
    id: "discussion",
    name: "Discussion (Both Views)",
    thinkingGroup: "Discussion",
    role: "Moderator",
    roleIcon: "🎤",
    description: "Discuss both views and give your opinion",
    introK3Formula: "This essay will discuss both views, although I am more inclined to support [A]",
    conclusionK2Formula: "Akui dua sisi, pilih satu secara jelas",
    bodyRelation: "Body 1: View A & B | Body 2: Different View A & B",
    unpackingLabels: {
      first: "View A (Pandangan pertama)",
      second: "View B (Pandangan kedua)",
    },
    coreALabel: "Isu / Fenomena yang Diperdebatkan",
    coreAHelper: "Apa topik yang diperdebatkan oleh dua kubu?",
    coreBLabel: "Aspek yang Diperdebatkan",
    coreBHelper: "Kedua kubu ini SEBENARNYA berdebat soal APA? (value, impact, role, effectiveness)",
  },
  {
    id: "problem-solution",
    name: "Problem-Solution",
    thinkingGroup: "Analysis",
    role: "Dokter",
    roleIcon: "👨‍⚕️",
    description: "What are the problems and solutions?",
    introK3Formula: "This essay will examine [A] as a key problem and propose [B] as a viable solution",
    conclusionK2Formula: "Diagnosis → Treatment plan",
    bodyRelation: "Body 1: A (akar masalah) | Body 2: B (langkah perbaikan)",
    unpackingLabels: {
      first: "Masalah (Problem)",
      second: "Solusi (Response)",
    },
    coreALabel: "Sumber / Kondisi Masalah",
    coreAHelper: "Apa akar penyebab masalah?",
    coreBLabel: "Dampak Masalah",
    coreBHelper: "Masalah ini merusak aspek apa yang paling penting?",
  },
  {
    id: "two-part",
    name: "Two-Part Question",
    thinkingGroup: "Analysis",
    role: "Google",
    roleIcon: "🤖",
    description: "Answer two specific questions",
    introK3Formula: "This essay will address the main reasons behind this trend and examine its consequences",
    conclusionK2Formula: "NO K2 - STOP at K1",
    bodyRelation: "Body 1: A (jawaban pertanyaan 1) | Body 2: B (jawaban pertanyaan 2)",
    unpackingLabels: {
      first: "Pertanyaan 1 (Penyebab)",
      second: "Pertanyaan 2 (Dampak)",
    },
    coreALabel: "Fenomena Utama",
    coreAHelper: "Apa fenomena utama yang dibahas? (bukan pertanyaannya)",
    coreBLabel: "Dampak / Implikasi Utama",
    coreBHelper: "Dua pertanyaan ini berujung pada dampak besar apa?",
  },
];

export const TOPIC_CATEGORIES = [
  "Education",
  "Work & Employment",
  "Technology",
  "Environment",
  "Health",
  "Society",
  "Media",
  "Globalisation",
  "Government",
  "Culture",
  "Housing",
  "Science",
  "Language",
  "Community",
  "Agriculture",
  "Music",
  "Parenting",
  "Psychology",
  "Immigration",
  "Finance",
  "Lifestyle",
] as const;

export type TopicCategory = (typeof TOPIC_CATEGORIES)[number];
