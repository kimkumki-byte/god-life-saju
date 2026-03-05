import { NextRequest, NextResponse } from 'next/server';
import type { SajuProfile, ManseryokData } from '@/types';
import { claudeClient as client } from '@/lib/claude/client';

export async function POST(req: NextRequest) {
  try {
    const { profile, manseryok, year } = await req.json() as {
      profile: SajuProfile;
      manseryok: ManseryokData;
      year: number;
    };

    const m = manseryok;
    const gender = profile.gender === 'male' ? '남성' : '여성';

    const prompt = `당신은 한국 전통 사주명리학 운세 전문가야. 이 사람의 ${year}년 운세를 분석해줘.

[언어 규칙 — 최우선]
- 한자(漢字)를 절대 사용하지 마. 모든 사주 용어는 반드시 한글로만 써.
- 사주 전문 용어(비견, 편재, 식신, 상관, 일주, 연주, 월주, 대운, 세운, 합, 충, 오행 등)를 절대 직접 나열하거나 괄호로 뜻풀이하지 마. 독자가 모르는 용어여도 문장 맥락에서 의미가 느껴지도록 자연스럽게 녹여서 써.
- 나쁜 예) "올해 편재운이 들어오면서 재물 흐름이 좋아집니다."
- 좋은 예) "올해는 돈이 어디선가 굴러들어오는 흐름이야. 억지로 잡으려 하기보다 자연스럽게 흘러가도록 놔둬."
- 전문용어보다 감각적인 비유와 현실적인 묘사를 우선할 것.

[말투 규칙 — 갓생살고시퍼 톤]
- 반말 필수. "~야", "~네", "~거든", "~지", "~잖아" 어미 사용.
- 직설적이고 쿨하게. 핵심만.
- 갓생 키워드 자연스럽게 녹이기. (갓생, 찐, 레전드, 현타, 극복각 등)
- 과장된 칭찬/위로 금지. 진짜처럼 느껴지게.

[사주 정보]
이름: ${profile.name} (${gender})
일주: ${m.ilju.cheonganKor}${m.ilju.jijiKor} / 연주: ${m.yeonju.cheonganKor}${m.yeonju.jijiKor}
월주: ${m.wolju.cheonganKor}${m.wolju.jijiKor}
${m.siju ? `시주: ${m.siju.cheonganKor}${m.siju.jijiKor}` : '시주: 모름'}

다음 JSON 형식으로만 응답해. (코드블록 없이 JSON만):
{
  "year": ${year},
  "overall": "${profile.name}야, 로 시작하는 ${year}년 총운 요약. 반말 2~3문장. 갓생 컨셉.",
  "readings": [
    {"emoji": "💰", "title": "재물운", "content": "${profile.name}야, 로 시작하는 반말 4~5문장"},
    {"emoji": "💼", "title": "직업운", "content": "반말 4~5문장"},
    {"emoji": "💕", "title": "애정운", "content": "반말 4~5문장"},
    {"emoji": "🌿", "title": "건강운", "content": "반말 4~5문장"},
    {"emoji": "🎯", "title": "갓생 조언", "content": "반말 4~5문장. 갓생 살기 위한 핵심 조언."}
  ]
}

emoji는 섹션마다 서로 다른 이모지 사용. readings의 title과 content는 갓생 반말 스타일로.`;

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
    console.error('Fortune API error:', err);
    return NextResponse.json({ error: '운세 분석 중 오류가 발생했어. 다시 시도해봐.' }, { status: 500 });
  }
}
