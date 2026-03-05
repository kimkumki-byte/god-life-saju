import type { ManseryokData, PillarData, HeavenlyStem, EarthlyBranch } from '@/types';
import {
  HEAVENLY_STEMS, EARTHLY_BRANCHES,
  STEM_KOR, BRANCH_KOR, JIJANGGAN,
  MONTH_STEM_TABLE, HOUR_STEM_TABLE,
  calcSipsong, getSamsing,
  SAMSAM_GROUP, SINKSAL_TABLE_12, SINKSAL_12_NAMES,
} from './ganzi';

// ──────────────────────────────────────────────
// 검증된 甲子日 기준: 1990-12-25 = 甲子日
// 검증:
//   1988-08-25 → diff=-852, (-852%10+10)%10=8(壬), (-852%12+12)%12=0(子) → 壬子 ✓
//   1991-01-06 → diff=12,  12%10=2(丙), 12%12=0(子)                       → 丙子 ✓
// ──────────────────────────────────────────────
const BASE_DATE = Date.UTC(1990, 11, 25); // 1990-12-25

function dayDiff(year: number, month: number, day: number): number {
  const target = Date.UTC(year, month - 1, day);
  return Math.round((target - BASE_DATE) / 86_400_000);
}

// ──────────────────────────────────────────────
// 월지 결정: 절기 기준일(근사값)
// 소한(1월) 입춘(2월) 경칩(3월) 청명(4월) 입하(5월) 망종(6월)
// 소서(7월) 입추(8월) 백로(9월) 한로(10월) 입동(11월) 대설(12월)
// ──────────────────────────────────────────────
const CUT_DAYS = [6, 4, 6, 5, 6, 6, 7, 7, 8, 8, 7, 7] as const;

// 각 양력 월 절기 전/후 월지 인덱스 [전, 후]
// 子=0 丑=1 寅=2 卯=3 辰=4 巳=5 午=6 未=7 申=8 酉=9 戌=10 亥=11
const MONTH_TO_BRANCH: [number, number][] = [
  [0, 1],   // 1月: 子→丑(소한)
  [1, 2],   // 2月: 丑→寅(입춘)
  [2, 3],   // 3月: 寅→卯(경칩)
  [3, 4],   // 4月: 卯→辰(청명)
  [4, 5],   // 5月: 辰→巳(입하)
  [5, 6],   // 6月: 巳→午(망종)
  [6, 7],   // 7月: 午→未(소서)
  [7, 8],   // 8月: 未→申(입추)
  [8, 9],   // 9月: 申→酉(백로)
  [9, 10],  // 10月: 酉→戌(한로)
  [10, 11], // 11月: 戌→亥(입동)
  [11, 0],  // 12月: 亥→子(대설)
];

function getMonthBranchIdx(month: number, day: number): number {
  const [before, after] = MONTH_TO_BRANCH[month - 1];
  return day < CUT_DAYS[month - 1] ? before : after;
}

// ──────────────────────────────────────────────
// 시지 결정 (자정 기준)
// 子(00-01) 丑(02-03) 寅(04-05) 卯(06-07) 辰(08-09) 巳(10-11)
// 午(12-13) 未(14-15) 申(16-17) 酉(18-19) 戌(20-21) 亥(22-23)
// ──────────────────────────────────────────────
function getHourBranchIdx(hour: number): number {
  return Math.floor(hour / 2) % 12;
}

// ──────────────────────────────────────────────
// 신살 계산 (연지·일지 기준)
// ──────────────────────────────────────────────
function computeSinksal(
  branchIdx: number,   // 이 기둥의 지지 인덱스
  stemIdx: number,     // 이 기둥의 천간 인덱스
  yeonBranchIdx: number,
  ilBranchIdx: number,
  ilStemIdx: number,
): { sinksal: string; teuksusinksal: string } {
  const sinksals: string[] = [];
  const teuksu: string[] = [];

  // 1. 12신살 (연지 삼합국 기준)
  const group = SAMSAM_GROUP[yeonBranchIdx];
  const pos   = SINKSAL_TABLE_12[group].indexOf(branchIdx);
  if (pos >= 0) sinksals.push(SINKSAL_12_NAMES[pos]);

  return {
    sinksal: sinksals.join(' '),
    teuksusinksal: '',
  };
}

// ──────────────────────────────────────────────
// 메인 만세력 계산
// ──────────────────────────────────────────────
export function calcManseryok(
  solarYear: number,
  solarMonth: number,
  solarDay: number,
  birthTime: string | null
): ManseryokData {

  // ① 연주: 입춘(2/4) 이전이면 전년도 기준
  let yearBase = solarYear;
  if (solarMonth < 2 || (solarMonth === 2 && solarDay < 4)) {
    yearBase--;
  }
  const yeonStemIdx   = ((yearBase - 4) % 10 + 10) % 10;
  const yeonBranchIdx = ((yearBase - 4) % 12 + 12) % 12;
  const yeonStem   = HEAVENLY_STEMS[yeonStemIdx]   as HeavenlyStem;
  const yeonBranch = EARTHLY_BRANCHES[yeonBranchIdx] as EarthlyBranch;

  // ② 일주: 기준일(甲子 1990-12-25)로부터 경과 일수
  const diff = dayDiff(solarYear, solarMonth, solarDay);
  const ilStemIdx   = ((diff % 10) + 10) % 10;
  const ilBranchIdx = ((diff % 12) + 12) % 12;
  const ilStem   = HEAVENLY_STEMS[ilStemIdx]   as HeavenlyStem;
  const ilBranch = EARTHLY_BRANCHES[ilBranchIdx] as EarthlyBranch;

  // ③ 월주
  const wolBranchIdx = getMonthBranchIdx(solarMonth, solarDay);
  // MONTH_STEM_TABLE: 寅(2)=col0, 卯(3)=col1, ..., 子(0)=col10, 丑(1)=col11
  const tableIdx   = (wolBranchIdx - 2 + 12) % 12;
  const yeonGroup  = yeonStemIdx % 5;
  const wolStemIdx = MONTH_STEM_TABLE[yeonGroup][tableIdx];
  const wolStem   = HEAVENLY_STEMS[wolStemIdx]   as HeavenlyStem;
  const wolBranch = EARTHLY_BRANCHES[wolBranchIdx] as EarthlyBranch;

  // ④ 시주
  let siBranchIdx = -1;
  let siStemIdx   = -1;
  let siStem: HeavenlyStem | null   = null;
  let siBranch: EarthlyBranch | null = null;

  if (birthTime) {
    const hour = parseInt(birthTime.split(':')[0], 10);
    siBranchIdx = getHourBranchIdx(hour);
    const ilGroup = ilStemIdx % 5;
    siStemIdx  = HOUR_STEM_TABLE[ilGroup][siBranchIdx];
    siStem   = HEAVENLY_STEMS[siStemIdx]    as HeavenlyStem;
    siBranch = EARTHLY_BRANCHES[siBranchIdx] as EarthlyBranch;
  }

  // ⑤ 연주 PillarData
  const yeonjuSinksal = computeSinksal(yeonBranchIdx, yeonStemIdx, yeonBranchIdx, ilBranchIdx, ilStemIdx);
  const yeonju: PillarData = {
    cheongan:    yeonStem,
    cheonganKor: STEM_KOR[yeonStem],
    jiji:        yeonBranch,
    jijiKor:     BRANCH_KOR[yeonBranch],
    jijanggan:   JIJANGGAN[yeonBranch],
    sipsong:     calcSipsong(ilStem, yeonStem),
    samsing:     getSamsing(ilStem, yeonBranch),   // ← 일간 기준 ✓
    sinksal:     yeonjuSinksal.sinksal,
    teuksusinksal: yeonjuSinksal.teuksusinksal,
  };

  // ⑥ 월주 PillarData
  const woljuSinksal = computeSinksal(wolBranchIdx, wolStemIdx, yeonBranchIdx, ilBranchIdx, ilStemIdx);
  const wolju: PillarData = {
    cheongan:    wolStem,
    cheonganKor: STEM_KOR[wolStem],
    jiji:        wolBranch,
    jijiKor:     BRANCH_KOR[wolBranch],
    jijanggan:   JIJANGGAN[wolBranch],
    sipsong:     calcSipsong(ilStem, wolStem),
    samsing:     getSamsing(ilStem, wolBranch),    // ← 일간 기준 ✓
    sinksal:     woljuSinksal.sinksal,
    teuksusinksal: woljuSinksal.teuksusinksal,
  };

  // ⑦ 일주 PillarData
  const iljuSinksal = computeSinksal(ilBranchIdx, ilStemIdx, yeonBranchIdx, ilBranchIdx, ilStemIdx);
  const ilju: PillarData = {
    cheongan:    ilStem,
    cheonganKor: STEM_KOR[ilStem],
    jiji:        ilBranch,
    jijiKor:     BRANCH_KOR[ilBranch],
    jijanggan:   JIJANGGAN[ilBranch],
    sipsong:     '일간',
    samsing:     getSamsing(ilStem, ilBranch),
    sinksal:     iljuSinksal.sinksal,
    teuksusinksal: iljuSinksal.teuksusinksal,
  };

  // ⑧ 시주 PillarData
  let siju: PillarData | null = null;
  if (siStem && siBranch && siBranchIdx >= 0 && siStemIdx >= 0) {
    const sijuSinksal = computeSinksal(siBranchIdx, siStemIdx, yeonBranchIdx, ilBranchIdx, ilStemIdx);
    siju = {
      cheongan:    siStem,
      cheonganKor: STEM_KOR[siStem],
      jiji:        siBranch,
      jijiKor:     BRANCH_KOR[siBranch],
      jijanggan:   JIJANGGAN[siBranch],
      sipsong:     calcSipsong(ilStem, siStem),
      samsing:     getSamsing(ilStem, siBranch),   // ← 일간 기준 ✓
      sinksal:     sijuSinksal.sinksal,
      teuksusinksal: sijuSinksal.teuksusinksal,
    };
  }

  return { yeonju, wolju, ilju, siju };
}
