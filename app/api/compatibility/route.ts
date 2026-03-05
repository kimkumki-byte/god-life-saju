import { NextRequest, NextResponse } from 'next/server';
import type { SajuProfile, ManseryokData } from '@/types';
import { claudeClient as client } from '@/lib/claude/client';

export async function POST(req: NextRequest) {
  try {
    const { person1, person2 } = await req.json() as {
      person1: { profile: SajuProfile; manseryok: ManseryokData };
      person2: { profile: SajuProfile; manseryok: ManseryokData };
    };

    const p1 = person1.profile;
    const p2 = person2.profile;
    const m1 = person1.manseryok;
    const m2 = person2.manseryok;

    const g1 = p1.gender === 'male' ? '남성' : '여성';
    const g2 = p2.gender === 'male' ? '남성' : '여성';

    const prompt = `당신은 한국 전통 사주명리학 궁합 전문가야. 두 사람의 궁합을 분석해줘.

[언어 규칙 — 최우선]
- 한자(漢字)를 절대 사용하지 마. 모든 사주 용어는 반드시 한글로만 써.
- 사주 전문 용어(비견, 편재, 식신, 상관, 일주, 연주, 월주, 합, 충, 극, 오행 등)를 절대 직접 나열하거나 괄호로 뜻풀이하지 마. 독자가 모르는 용어여도 문장 맥락에서 의미가 느껴지도록 자연스럽게 녹여서 써.
- 나쁜 예) "두 사람의 일주가 수극화(水剋火) 관계라 충돌이 생겨요."
- 좋은 예) "한 명은 물처럼 고요하게 흐르는 기질이고, 다른 한 명은 불처럼 튀어오르는 기질이야. 서로 끌리는 만큼 부딪히는 것도 많아."
- 전문용어보다 감각적인 비유와 현실적인 묘사를 우선할 것.

[말투 규칙 — 갓생살고시퍼 톤]
- 반말 필수. "~야", "~네", "~거든", "~지", "~잖아" 어미 사용.
- 직설적이고 쿨하게. 빙빙 돌리지 말고 핵심만.
- 갓생 키워드 자연스럽게 녹이기. (갓생, 찐, 레전드, 현타, 극복각 등)
- 과장된 칭찬/위로 금지. 진짜처럼 느껴지게.

[첫 번째 사람]
이름: ${p1.name} (${g1})
일주: ${m1.ilju.cheonganKor}${m1.ilju.jijiKor} / 연주: ${m1.yeonju.cheonganKor}${m1.yeonju.jijiKor}
월주: ${m1.wolju.cheonganKor}${m1.wolju.jijiKor}

[두 번째 사람]
이름: ${p2.name} (${g2})
일주: ${m2.ilju.cheonganKor}${m2.ilju.jijiKor} / 연주: ${m2.yeonju.cheonganKor}${m2.yeonju.jijiKor}
월주: ${m2.wolju.cheonganKor}${m2.wolju.jijiKor}

두 사람의 궁합을 분석해서 다음 JSON 형식으로만 응답해. (코드블록 없이 JSON만):
{
  "score": 85,
  "summary": "한 줄 궁합 요약 (반말, 갓생 컨셉)",
  "readings": [
    {"emoji": "🔥", "title": "오행 궁합", "content": "${p1.name}야, 로 시작하는 반말 내용 4~5문장"},
    {"emoji": "💬", "title": "성격 궁합", "content": "반말 내용 4~5문장"},
    {"emoji": "💕", "title": "감정 궁합", "content": "반말 내용 4~5문장"},
    {"emoji": "🔮", "title": "앞으로 전망", "content": "반말 내용 4~5문장"}
  ]
}

score는 0~100 정수. emoji는 섹션마다 서로 다른 이모지 사용. readings의 content는 ${p1.name}야 또는 ${p2.name}야 로 시작.`;

    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = (message.content[0] as { type: string; text: string }).text;
    const cleaned = text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
    let result: unknown;
    try { result = JSON.parse(cleaned); } catch {
      const start = cleaned.indexOf('{');
      const end = cleaned.lastIndexOf('}');
      if (start === -1 || end <= start) throw new Error(`JSON not found in: ${cleaned.slice(0, 200)}`);
      result = JSON.parse(cleaned.slice(start, end + 1));
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error('Compatibility API error:', err);
    return NextResponse.json({ error: '궁합 분석 중 오류가 발생했어. 다시 시도해봐.' }, { status: 500 });
  }
}
