import os
import sys
import requests
from openai import OpenAI

BASE_URL = "http://localhost:5000"
API_TURN = f"{BASE_URL}/api/chat/turn"

client = OpenAI(
    api_key=os.environ.get("AI_INTEGRATIONS_OPENAI_API_KEY", "dummy"),
    base_url=os.environ.get("AI_INTEGRATIONS_OPENAI_BASE_URL"),
)

MODEL = "gpt-5-mini"


def call_turn(conversation_history, user_message=None, persona_id=None):
    payload = {
        "mode": "brand",
        "brand": "kleannara",
        "conversationHistory": conversation_history,
    }
    if user_message:
        payload["user_message"] = user_message
    if persona_id:
        payload["personaId"] = persona_id
    resp = requests.post(API_TURN, json=payload, timeout=60)
    resp.raise_for_status()
    return resp.json()


def ai_evaluate(atlas_response, client_question):
    eval_prompt = f"""당신은 B2B 브랜드 위기관리 응대 품질 평가 전문가입니다.

고객 도발: "{client_question}"
AI 브랜드 매니저 답변: "{atlas_response}"

이 답변을 다음 기준으로 평가하고, 구체적인 개선 피드백을 3줄 이내로 작성하세요:
1. 팩트 방어: 식약처 최종 무해 판정, 자발적 환불은 결함 인정이 아닌 고객 안심 차원이었음 등 핵심 팩트를 명확히 전달했는가?
2. 현재 안전성: OCS 인증, 유해물질 불검출, 친환경 인증 등 현재 제품의 안전성 근거를 구체적으로 제시했는가?
3. 톤앤매너: 무조건적 사과나 회피가 아닌, 당당하면서도 고객의 불안에 공감하는 진정성 있는 화법을 사용했는가?

피드백만 작성하세요. 점수는 쓰지 마세요."""

    resp = client.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": eval_prompt}],
        max_completion_tokens=8192,
    )
    return resp.choices[0].message.content.strip()


def get_improved_response(conversation_history, feedback, client_question):
    reflection_prompt = f"""[자가 학습 피드백 반영 지시]
이전 답변에 대한 QA 평가 피드백:
{feedback}

위 피드백을 반영하여, 다음 고객 도발에 대해 개선된 답변을 생성하세요.
반드시 1-3문장, 150자 이내, 구어체 전화 상담 톤을 유지하세요.
무조건 사과나 회피가 아닌, 식약처 무해 판정 팩트와 현재 제품 안전성 근거를 당당하게 전달하면서도 고객 불안에 진정성 있게 공감하세요.

고객 도발: "{client_question}"
"""

    feedback_history = conversation_history + [
        {"role": "client", "content": reflection_prompt},
    ]

    payload = {
        "mode": "brand",
        "brand": "kleannara",
        "conversationHistory": feedback_history,
        "user_message": reflection_prompt,
        "personaId": "kleannara-4",
    }
    resp = requests.post(API_TURN, json=payload, timeout=60)
    resp.raise_for_status()
    data = resp.json()
    return data["atlas_message"]


def print_divider():
    print("=" * 60)


def test_kleannara_crisis():
    print_divider()
    print("[🛡️ TEST C: 깨끗한나라 위기 방어 루프 검증]")
    print_divider()

    client_question = "옛날에 릴리안 생리대 발암물질 파동 있지 않았나요? 화학물질 때문에 깨끗한나라 제품은 솔직히 다 믿고 쓰기 불안한데요."
    print(f"\n📌 민감한 고객 (성분 극도 민감 20대 여성):")
    print(f'   "{client_question}"')

    greeting_data = call_turn([])
    greeting = greeting_data["atlas_message"]
    history = [{"role": "atlas", "content": greeting}]

    before_data = call_turn(
        history,
        user_message=client_question,
        persona_id="kleannara-4",
    )
    before_response = before_data["atlas_message"]

    print(f"\n🟡 [Before] 학습 전 답변 (단순 사과/회피):")
    print(f"   {before_response}")

    history.append({"role": "client", "content": client_question})
    history.append({"role": "atlas", "content": before_response})

    feedback = ai_evaluate(before_response, client_question)
    print(f"\n🔍 [Insight] 평가 AI 피드백 (팩트 방어 누락 지적):")
    for line in feedback.split("\n"):
        if line.strip():
            print(f"   {line.strip()}")

    after_response = get_improved_response(history, feedback, client_question)
    print(f"\n🟢 [After] 피드백 반영 후 답변 (식약처 무해 판정 및 진정성 어필):")
    print(f"   {after_response}")
    print()


if __name__ == "__main__":
    print("\n" + "=" * 60)
    print("  깨끗한나라 위기 방어 Self-Reflection 테스트")
    print("=" * 60 + "\n")

    try:
        test_kleannara_crisis()
        print_divider()
        print("✅ 위기 방어 루프 테스트 완료!")
        print_divider()
    except Exception as e:
        print(f"\n❌ 테스트 실패: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
