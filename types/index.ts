export type RelationType = '본인' | '가족' | '친구' | '연인' | '배우자' | '자녀' | '기타';

export interface SajuProfile {
  id: string;
  name: string;
  relation: RelationType;
  birthDate: string;           // YYYY-MM-DD (양력 기준)
  birthDateOriginal: string;   // 원본 입력값
  calendarType: 'solar' | 'lunar';
  knowsBirthTime: boolean;
  knowsExactTime: boolean;
  birthTime: string | null;    // HH:MM
  gender: 'female' | 'male';
  createdAt: string;
}

export type HeavenlyStem = '甲' | '乙' | '丙' | '丁' | '戊' | '己' | '庚' | '辛' | '壬' | '癸';
export type EarthlyBranch = '子' | '丑' | '寅' | '卯' | '辰' | '巳' | '午' | '未' | '申' | '酉' | '戌' | '亥';

export interface PillarData {
  cheongan: HeavenlyStem;
  cheonganKor: string;
  jiji: EarthlyBranch;
  jijiKor: string;
  jijanggan: string;
  sipsong: string;
  samsing: string;
  sinksal: string;
  teuksusinksal: string;
}

export interface ManseryokData {
  yeonju: PillarData;
  wolju: PillarData;
  ilju: PillarData;
  siju: PillarData | null;
}

export interface SajuReading {
  title: string;
  content: string;
  emoji?: string;
}

export interface CompatibilityResult {
  score: number;
  summary: string;
  readings: SajuReading[];
}

export interface FortuneResult {
  year: number;
  overall: string;
  readings: SajuReading[];
}
