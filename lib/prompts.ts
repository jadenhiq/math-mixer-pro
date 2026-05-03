import type { ConditionInput, Difficulty, Topic } from "@/types";

const DIFF_GUIDE: Record<Difficulty, string> = {
  basic:
    "기본 난이도. 핵심 개념을 융합 상황에 단순 대입하면 풀리는 1단계 연산 수준.",
  applied:
    "응용 난이도. 지문에서 조건 2개 이상을 찾아 식을 2단계로 세워야 하는 수준.",
  advanced:
    "심화 난이도. 함정이 있거나 여러 개념을 복합적으로 사용해야 하는 최고난도. 조건을 비교/검증하는 과정을 반드시 포함.",
};

export function buildTopicPrompt(input: ConditionInput): string {
  return `당신은 대한민국 교과 과정을 잘 아는 수학 교재 기획자입니다.
아래 조건에 맞는 "창의·융합형" 수학 문제의 주제 아이디어 4개를 제안하세요.

조건:
- 학년: ${input.grade}
- 수학 개념: ${input.concept}
- 난이도: ${input.difficulty} (${DIFF_GUIDE[input.difficulty]})

요구사항:
- 주제는 타 교과(과학/사회/역사/예술/체육 등) 또는 실생활/시사(환경, 우주, 전기차, 게임, 스포츠 등)와 융합되어야 합니다.
- 학년 수준에 지나치게 쉽거나 어렵지 않게 조정하세요.
- 각 주제는 독립적이고 서로 다른 맥락이어야 합니다.

반드시 아래 JSON 스키마만 출력하세요. 설명·마크다운·코드펜스 금지:
{
  "topics": [
    { "title": "주제 제목(한 줄)", "summary": "1~2문장 요약", "tags": ["태그1","태그2"] }
  ]
}`;
}

export function buildGradeTopicPrompt(
  grade: string,
  difficulty: Difficulty,
  excludeTitles: string[] = []
): string {
  const excludeBlock =
    excludeTitles.length > 0
      ? `\n\n이미 추천된 아래 주제들과 **제목·소재·수학 개념 모두 겹치지 않도록** 전혀 새로운 주제를 제안하세요:\n${excludeTitles
          .map((t) => `- ${t}`)
          .join("\n")}`
      : "";

  return `당신은 대한민국 교과 과정을 잘 아는 수학 교재 기획자입니다.
${grade} 학생에게 어울리는 "창의·융합형" 수학 문제 주제 6개를 제안하세요.
사용자는 아직 다룰 수학 개념을 정하지 않았으므로, 각 주제가 다루기에 가장 자연스러운 수학 개념을 당신이 함께 골라주세요.

조건:
- 학년: ${grade}
- 난이도: ${difficulty} (${DIFF_GUIDE[difficulty]})

요구사항:
- 수학 개념은 반드시 해당 학년의 교과 과정 범위 안에서 고르세요(지나치게 어려운 개념 금지).
- 6개 주제의 수학 개념이 서로 겹치지 않도록 최대한 다양하게 구성하세요(예: 연산/도형/측정/규칙성/자료·가능성 등에서 고루).
- 주제 맥락은 타 교과(과학/사회/역사/예술/체육) 또는 실생활/시사(환경, 우주, 전기차, 게임, 스포츠)와 융합되어야 합니다.
- 각 주제는 독립적이고 서로 다른 맥락이어야 합니다.${excludeBlock}

반드시 아래 JSON 스키마만 출력하세요. 설명·마크다운·코드펜스 금지:
{
  "topics": [
    {
      "title": "주제 제목(한 줄)",
      "summary": "1~2문장 요약",
      "tags": ["태그1","태그2"],
      "concept": "해당 주제에서 다룰 수학 개념(단원)"
    }
  ]
}`;
}

export function buildProblemPrompt(
  input: ConditionInput,
  topic: Topic
): string {
  return `당신은 대한민국 교과 과정을 잘 아는 수학 교재 저자입니다.
아래 조건으로 창의·융합형 수학 문제 1문항을 작성하세요.

조건:
- 학년: ${input.grade}
- 수학 개념: ${input.concept}
- 난이도: ${input.difficulty} (${DIFF_GUIDE[input.difficulty]})
- 주제: ${topic.title}
- 주제 요약: ${topic.summary}

요구사항:
- passage(지문): 주제 배경지식을 학생이 이해할 수 있게 3~6문장으로 작성.
- question(문제): 지문의 조건을 사용해 풀도록 명확하게 출제. 난이도에 맞게 설계.
- answer(정답): 숫자/식/단위까지 명확히.
- explanation(해설): 풀이 과정을 단계별로 서술.
- 수식 표기: 책에서 보는 형태로 렌더링할 수 있게 모든 수식은 반드시 LaTeX 인라인 수식 구분자 \\( ... \\) 안에 작성하세요.
  예: \\(x^2 + y^2 = 16\\), \\(\\frac{3}{4} \\times 8 = 6\\), \\(\\sqrt{25} = 5\\).
  분수는 3/4처럼 쓰지 말고 \\(\\frac{3}{4}\\)처럼 쓰며, 거듭제곱은 x^2처럼 쓰지 말고 \\(x^2\\)처럼 수식 구분자 안에 쓰세요.
- 빈칸이나 네모 기호가 필요하면 square라는 영어 단어를 쓰지 말고 □ 또는 \\(\\square\\)로 표기하세요.
- imagePrompt: 문제 상황을 묘사하는 영어 이미지 프롬프트 1~2문장. "2D flat educational illustration" 또는 "clean 3D render, bright colors, textbook style" 느낌. 이미지에 글자/숫자 넣지 말 것.

반드시 아래 JSON 스키마만 출력하세요. 설명·마크다운·코드펜스 금지:
{
  "passage": "...",
  "question": "...",
  "answer": "...",
  "explanation": "...",
  "imagePrompt": "..."
}`;
}
