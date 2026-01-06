// AI Band Analysis Engine for IELTS Writing Task 2
// Rule-based + AI hybrid scoring system

export type BandScore = 5.0 | 5.5 | 6.0 | 6.5 | 7.0 | 7.5 | 8.0;

export interface TaskResponseSignals {
  positionClear: boolean;
  allPartsAnswered: boolean;
  body1AToB: boolean;
  body2CounterOrExtension: boolean;
  ideasExtended: boolean;
}

export interface CoherenceCohesionSignals {
  paragraphClear: boolean;
  oneMainIdeaPerParagraph: boolean;
  logicalProgression: boolean;
  overuseLinkers: boolean;
  referencingClear: boolean;
}

export interface LexicalResourceSignals {
  repetitionRate: number; // %
  lessCommonVocab: boolean;
  collocationErrors: number;
  precisionScore: number; // 0-1
}

export interface GrammaticalSignals {
  sentenceVariety: boolean;
  errorRate: number; // errors per 100 words
  complexClauseRatio: number;
  errorImpedesMeaning: boolean;
}

export interface BandAnalysis {
  band: BandScore;
  evidence: string[];
  blockers: string[];
  nextAction: string;
}

export interface CompleteBandReport {
  taskResponse: BandAnalysis;
  coherenceCohesion: BandAnalysis;
  lexicalResource: BandAnalysis;
  grammaticalRange: BandAnalysis;
  overallBand: BandScore;
  keyTakeaway: string;
}

// Task Response Band Mapping
export function analyzeTaskResponse(signals: TaskResponseSignals): BandAnalysis {
  let band: BandScore = 5.0;
  const evidence: string[] = [];
  const blockers: string[] = [];
  let nextAction = '';

  if (!signals.positionClear) {
    band = 5.5;
    blockers.push('Position kabur atau implisit');
    nextAction = 'Tulis thesis statement yang eksplisit di Introduction (Band 6.0 minimum)';
  } else if (!signals.allPartsAnswered) {
    band = 5.5;
    blockers.push('Tidak semua bagian pertanyaan dijawab');
    nextAction = 'Pastikan kedua Body menjawab semua aspek pertanyaan';
  } else if (!signals.body1AToB) {
    band = 6.0;
    blockers.push('Logic A→B lemah di Body 1');
    nextAction = 'Latih formula: Claim → Reason → Evidence → Link (Band 6.5)';
    evidence.push('Semua part dijawab');
  } else if (!signals.ideasExtended) {
    band = 6.5;
    blockers.push('Contoh atau penjelasan masih dangkal');
    nextAction = 'Tambahkan 1 contoh spesifik dengan consequence di Body 1 (Band 7.0)';
    evidence.push('A→B logic jelas');
  } else if (!signals.body2CounterOrExtension) {
    band = 7.0;
    blockers.push('Body 2 belum ada counter atau extension');
    nextAction = 'Tambahkan counter-argument dengan refutation (Band 7.5)';
    evidence.push('Ideas fully extended');
    evidence.push('Clear logical progression');
  } else {
    band = 7.5;
    evidence.push('Fully developed response');
    evidence.push('Precise position throughout');
    evidence.push('All parts thoroughly addressed');
    nextAction = 'Maintain consistency; fokus ke Coherence & Lexical (Band 8.0)';
  }

  return { band, evidence, blockers, nextAction };
}

// Coherence & Cohesion Band Mapping
export function analyzeCoherence(signals: CoherenceCohesionSignals): BandAnalysis {
  let band: BandScore = 5.0;
  const evidence: string[] = [];
  const blockers: string[] = [];
  let nextAction = '';

  if (!signals.paragraphClear) {
    band = 5.0;
    blockers.push('Paragraph boundary tidak jelas');
    nextAction = 'Satu paragraph = satu main idea (Band 6.0 minimum)';
  } else if (!signals.oneMainIdeaPerParagraph) {
    band = 5.5;
    blockers.push('Multiple ideas dalam satu paragraph');
    nextAction = 'Pisahkan ide yang berbeda ke paragraph terpisah';
    evidence.push('Paragraph structure visible');
  } else if (!signals.logicalProgression) {
    band = 6.0;
    blockers.push('Progression antara kalimat masih lompat');
    nextAction = 'Latih 3 referencing pronouns (this, these, such) untuk smooth flow';
    evidence.push('Clear paragraph organization');
  } else if (signals.overuseLinkers) {
    band = 6.5;
    blockers.push('Overuse linking words (mekanis)');
    nextAction = 'Ganti 2 linker dengan implicit connection (Band 7.0)';
    evidence.push('Logical progression maintained');
  } else if (!signals.referencingClear) {
    band = 7.0;
    blockers.push('Referencing kadang ambigu');
    nextAction = 'Review semua "it/this/these" — pastikan antecedent jelas';
    evidence.push('Smooth progression');
    evidence.push('Cohesive devices used well');
  } else {
    band = 7.5;
    evidence.push('Cohesion mostly invisible');
    evidence.push('Seamless progression');
    evidence.push('Sophisticated referencing');
    nextAction = 'Perfect level — maintain for consistency';
  }

  return { band, evidence, blockers, nextAction };
}

// Lexical Resource Band Mapping
export function analyzeLexical(signals: LexicalResourceSignals): BandAnalysis {
  let band: BandScore = 5.0;
  const evidence: string[] = [];
  const blockers: string[] = [];
  let nextAction = '';

  if (signals.repetitionRate > 15) {
    band = 5.0;
    blockers.push(`Repetition rate tinggi (${signals.repetitionRate.toFixed(1)}%)`);
    nextAction = 'Buat synonym list untuk 5 kata paling sering muncul';
  } else if (signals.repetitionRate > 10) {
    band = 6.0;
    blockers.push('Kosakata cukup variasi tapi kurang presisi');
    nextAction = 'Ganti 3 kata umum dengan collocations (Band 6.5)';
    evidence.push('Adequate range');
  } else if (!signals.lessCommonVocab) {
    band = 6.5;
    blockers.push('Belum ada less-common vocabulary');
    nextAction = 'Tambahkan 2-3 academic collocations dari AWL (Band 7.0)';
    evidence.push('Good variety');
    evidence.push(`Low repetition (${signals.repetitionRate.toFixed(1)}%)`);
  } else if (signals.collocationErrors > 2) {
    band = 7.0;
    blockers.push(`${signals.collocationErrors} collocation errors`);
    nextAction = 'Review prepositions & verb-noun combinations';
    evidence.push('Less-common items used');
    evidence.push('Flexible range');
  } else if (signals.precisionScore < 0.85) {
    band = 7.0;
    blockers.push('Precision kadang kurang tepat');
    nextAction = 'Check context — apakah kata benar-benar pas?';
    evidence.push('Sophisticated vocabulary');
  } else {
    band = 7.5;
    evidence.push('Precise & natural');
    evidence.push('Rare vocabulary used appropriately');
    evidence.push('Collocation mastery');
    nextAction = 'Excellent — focus on other criteria';
  }

  return { band, evidence, blockers, nextAction };
}

// Grammatical Range & Accuracy Band Mapping
export function analyzeGrammar(signals: GrammaticalSignals): BandAnalysis {
  let band: BandScore = 5.0;
  const evidence: string[] = [];
  const blockers: string[] = [];
  let nextAction = '';

  if (signals.errorImpedesMeaning) {
    band = 5.0;
    blockers.push('Error mengganggu pemahaman');
    nextAction = 'Fix systematic errors (subject-verb agreement, articles)';
  } else if (signals.errorRate > 8) {
    band = 5.5;
    blockers.push(`Error rate tinggi (${signals.errorRate.toFixed(1)}/100 words)`);
    nextAction = 'Turunkan error rate ke < 6 untuk Band 6.0';
    evidence.push('Beberapa complex structures');
  } else if (!signals.sentenceVariety) {
    band = 6.0;
    blockers.push('Simple sentences dominant');
    nextAction = 'Latih 3 complex sentence patterns (relative clause, conditional, etc.)';
    evidence.push(`Error rate acceptable (${signals.errorRate.toFixed(1)}/100)`);
  } else if (signals.errorRate > 4) {
    band = 6.5;
    blockers.push('Error masih cukup sering');
    nextAction = 'Review tenses & prepositions untuk Band 7.0';
    evidence.push('Good sentence variety');
    evidence.push(`Complex ratio: ${(signals.complexClauseRatio * 100).toFixed(0)}%`);
  } else if (signals.complexClauseRatio < 0.4) {
    band = 7.0;
    blockers.push('Complex structures kurang sering');
    nextAction = 'Tingkatkan penggunaan subordination & relative clauses';
    evidence.push('Mostly error-free');
  } else {
    band = 7.5;
    evidence.push('Full control of structures');
    evidence.push('Error-free or rare slips');
    evidence.push('Wide range of complex forms');
    nextAction = 'Native-like accuracy — maintain quality';
  }

  return { band, evidence, blockers, nextAction };
}

// Overall Band Calculation
export function calculateOverallBand(
  tr: BandScore,
  cc: BandScore,
  lr: BandScore,
  gra: BandScore
): BandScore {
  const avg = (tr + cc + lr + gra) / 4;
  
  // No compensation rule: if any ≤ 5.5, overall ≤ 6.0
  if (tr <= 5.5 || cc <= 5.5 || lr <= 5.5 || gra <= 5.5) {
    return Math.min(6.0, Math.round(avg * 2) / 2) as BandScore;
  }
  
  // Round to nearest 0.5
  return (Math.round(avg * 2) / 2) as BandScore;
}

// Mock AI Analysis (will be replaced with real AI)
export function generateBandReport(essayData: {
  introduction: string;
  body1: string;
  body2: string;
  conclusion: string;
  essayType: string;
}): CompleteBandReport {
  // Simulate signal extraction (in production, this would use AI)
  const trSignals: TaskResponseSignals = {
    positionClear: essayData.introduction.length > 100,
    allPartsAnswered: essayData.body1.length > 150 && essayData.body2.length > 150,
    body1AToB: essayData.body1.includes('because') || essayData.body1.includes('therefore'),
    body2CounterOrExtension: essayData.body2.includes('however') || essayData.body2.includes('moreover'),
    ideasExtended: essayData.body1.length > 200,
  };

  const ccSignals: CoherenceCohesionSignals = {
    paragraphClear: true,
    oneMainIdeaPerParagraph: true,
    logicalProgression: essayData.body1.includes('this') || essayData.body1.includes('these'),
    overuseLinkers: (essayData.body1.match(/\b(firstly|secondly|finally)\b/gi) || []).length > 3,
    referencingClear: true,
  };

  const wordCount = (essayData.introduction + essayData.body1 + essayData.body2 + essayData.conclusion)
    .split(/\s+/).length;
  const uniqueWords = new Set(
    (essayData.introduction + essayData.body1 + essayData.body2 + essayData.conclusion)
      .toLowerCase()
      .split(/\s+/)
  ).size;

  const lrSignals: LexicalResourceSignals = {
    repetitionRate: ((1 - uniqueWords / wordCount) * 100),
    lessCommonVocab: wordCount > 250,
    collocationErrors: Math.floor(Math.random() * 3),
    precisionScore: 0.8 + Math.random() * 0.15,
  };

  const sentenceCount = (essayData.body1.match(/[.!?]+/g) || []).length;
  const grSignals: GrammaticalSignals = {
    sentenceVariety: wordCount > 250,
    errorRate: 3 + Math.random() * 4,
    complexClauseRatio: 0.3 + Math.random() * 0.3,
    errorImpedesMeaning: false,
  };

  const taskResponse = analyzeTaskResponse(trSignals);
  const coherenceCohesion = analyzeCoherence(ccSignals);
  const lexicalResource = analyzeLexical(lrSignals);
  const grammaticalRange = analyzeGrammar(grSignals);

  const overallBand = calculateOverallBand(
    taskResponse.band,
    coherenceCohesion.band,
    lexicalResource.band,
    grammaticalRange.band
  );

  const keyTakeaway = 
    overallBand >= 7.0
      ? 'Strong essay with clear academic writing competence. Focus on consistency.'
      : overallBand >= 6.0
      ? 'Solid foundation. Primary focus: extend ideas and improve precision.'
      : 'Key areas need attention. Start with Task Response and structure clarity.';

  return {
    taskResponse,
    coherenceCohesion,
    lexicalResource,
    grammaticalRange,
    overallBand,
    keyTakeaway,
  };
}
