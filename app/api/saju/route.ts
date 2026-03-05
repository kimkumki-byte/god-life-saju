import { NextRequest, NextResponse } from 'next/server';
import type { SajuProfile, ManseryokData } from '@/types';
import { claudeClient as client } from '@/lib/claude/client';

function extractJsonArray(text: string): unknown[] {
  const cleaned = text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
  try { return JSON.parse(cleaned); } catch {}
  const start = cleaned.indexOf('[');
  const end = cleaned.lastIndexOf(']');
  if (start === -1 || end <= start) throw new Error(`No JSON array found in: ${cleaned.slice(0, 200)}`);
  return JSON.parse(cleaned.slice(start, end + 1));
}

function buildPrompt(profile: SajuProfile, manseryok: ManseryokData): string {
  const { yeonju, wolju, ilju, siju } = manseryok;
  const timeStr = profile.birthTime || '모름';
  const calStr = profile.calendarType === 'solar' ? '양력' : '음력';
  const genderStr = profile.gender === 'male' ? '남성' : '여성';

  const pillarStr = (p: typeof yeonju | null, label: string) =>
    p ? `${label}: ${p.cheongan}${p.jiji}(${p.cheonganKor}${p.jijiKor}) - ${p.sipsong}` : `${label}: 모름`;

  return `당신은 한국 전통 사주명리학 전문가입니다. 아래 사주 정보를 바탕으로 깊이 있고 통찰력 있는 사주풀이를 작성해주세요.

[기본 정보]
이름: ${profile.name} (${genderStr}, ${profile.relation})
생년월일: ${profile.birthDate} (${calStr})
태어난 시간: ${timeStr}

[만세력]
${pillarStr(yeonju, '연주(年柱)')}
${pillarStr(wolju, '월주(月柱)')}
${pillarStr(ilju, '일주(日柱)')}
${pillarStr(siju, '시주(時柱)')}

다음 5개 섹션으로 사주풀이를 작성하세요.

[언어 규칙 — 최우선]
- 한자(漢字)를 절대 사용하지 마세요. 모든 사주 용어는 반드시 한글로만 쓰세요.
- 사주 전문 용어(비견, 편재, 식신, 상관 등)를 괄호 설명 없이 문장 속에 자연스럽게 녹여서 쓰세요.
- 용어를 직접 나열하거나 괄호로 뜻풀이하는 방식은 절대 금지. 독자가 모르는 용어여도 문장 맥락에서 의미가 느껴지도록 작성.
- 나쁜 예) "임자(일간이 임수, 즉 큰 물의 기운을 타고난 사람)일주에 경신(금 기운이 강한 달)월에 태어나..."
- 좋은 예) "깊고 조용한 물처럼, 속으로 많은 걸 품고 있지만 겉으로는 잘 드러내지 않는 기질을 타고 나셨어요."

[말투 규칙 — 갓생살고시퍼 시그니처 톤]
전반 성격: 찐친 같은 사주 고수. 반말 필수. 갓생 컨셉. 직설적이고 쿨하지만 진심 있는.
- 반말로 툭툭 던지듯. "~야", "~잖아", "~거든", "~네", "~지" 등 자연스러운 반말 어미 사용.
- 갓생 키워드 자연스럽게 녹이기. (갓생, 찐, 레전드, 개이득, 망함, 현타, 극복각, 성장각 등)
- 과장된 칭찬, 과장된 위로 모두 금지. 진짜처럼 느껴지게.

먼저 이 사주가 아래 세 유형 중 어디에 해당하는지 판단하세요:

① 좋은 사주 (오행 균형 좋고, 일간이 힘 있고, 재성·관성·인성이 잘 갖춰진 경우)
→ 팩트폭격 + 약간의 시니컬. 담담하고 쿨하게. 반말로.
→ 예시: "이거 좋은 사주야. 숨길 필요 없어." / "타고난 거 맞아. 갓생 살 자격 있는 사주거든." / "솔직히 이런 사주 흔하지 않아."

② 안 좋거나 힘든 사주 (오행 편중, 충·극 심함, 고독성 강한 경우)
→ 직설적으로 사실 말하되, 마지막에 진심 어린 따뜻함을 딱 한 줄. 반말로.
→ 예시: "쉽지 않은 사주야. 근데 알아? 이 사주 가진 사람들 대부분 생각보다 강해." / "많이 버텨왔겠다 싶어. 그게 보여."

③ 바뀌어야 하는 사주 (자존심 과다, 충동적 결정, 반복되는 패턴이 발목 잡는 경우)
→ 직설 팩트폭격. 문제를 정확하게 지적. 비하 금지, 바꾸면 된다는 여지는 남겨둠. 반말로.
→ 예시: "이 사주의 최대 적은 너야. 진짜로." / "이 패턴 계속하면 10년 뒤도 똑같아." / "바꾸면 돼. 근데 네가 결정해야 해."

[작성 규칙]
- title: 사주를 비유하는 감각적인 제목. 길어도 되지만 임팩트 있게. (예: "켜놓고 잠든 라디오처럼 혼자 빛나는 사주")
- emoji: 각 섹션의 제목과 내용을 읽고 그 분위기/주제에 딱 맞는 이모지 1개를 직접 선택. 5개 섹션 모두 반드시 서로 다른 이모지여야 함. 컬러감 있고 직관적인 이모지 사용 (예시 참고용: 🌊 🔥 🌙 💫 🌿 🎯 💰 🌸 ⚡ 🧭 🦁 🌈 🏔️ 🎭 💎 등 — 반드시 제목의 실제 내용에 맞게 선택할 것)
- content: 이름을 직접 부르며 시작하고(예: "은혜야"), 4~5문장. 짧고 직접적인 반말 문장 위주. 판단한 사주 유형(①②③)의 말투를 전 섹션에 일관되게 유지하세요.

중요: emoji는 5개가 모두 달라야 합니다. 같은 이모지를 두 번 사용하지 마세요.

반드시 다음 JSON 형식으로만 응답하세요 (emoji는 예시이므로 실제 내용에 맞게 다르게 선택):
[
  {"emoji": "(섹션1 제목에 맞는 이모지)", "title": "제목1", "content": "내용1"},
  {"emoji": "(섹션2 제목에 맞는 이모지)", "title": "제목2", "content": "내용2"},
  {"emoji": "(섹션3 제목에 맞는 이모지)", "title": "제목3", "content": "내용3"},
  {"emoji": "(섹션4 제목에 맞는 이모지)", "title": "제목4", "content": "내용4"},
  {"emoji": "(섹션5 제목에 맞는 이모지)", "title": "제목5", "content": "내용5"}
]

섹션 주제: 1)전체적 사주 특성과 잠재력, 2)성격과 기질, 3)재물운과 직업운, 4)대인관계와 인연, 5)주의사항과 조언`;
}

export async function POST(req: NextRequest) {
  try {
    const { profile, manseryok } = await req.json() as {
      profile: SajuProfile;
      manseryok: ManseryokData;
    };

    const prompt = buildPrompt(profile, manseryok);

    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = (message.content[0] as { type: string; text: string }).text;

    const readings = extractJsonArray(text);

    return NextResponse.json({ readings });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Saju API error:', msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
