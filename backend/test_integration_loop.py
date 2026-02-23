import os
import sys
import requests
import json
from openai import OpenAI

BASE_URL = "http://localhost:5000"
API_TURN = f"{BASE_URL}/api/chat/turn"

client = OpenAI(
    api_key=os.environ.get("AI_INTEGRATIONS_OPENAI_API_KEY", "dummy"),
    base_url=os.environ.get("AI_INTEGRATIONS_OPENAI_BASE_URL"),
)

MODEL = "gpt-5-mini"


def call_turn(mode, brand, conversation_history, user_message=None, persona_id=None):
    payload = {
        "mode": mode,
        "brand": brand,
        "conversationHistory": conversation_history,
    }
    if user_message:
        payload["user_message"] = user_message
    if persona_id:
        payload["personaId"] = persona_id
    resp = requests.post(API_TURN, json=payload, timeout=60)
    resp.raise_for_status()
    return resp.json()


def ai_evaluate(mode, atlas_response, client_question, context_label):
    if mode == "career":
        eval_prompt = f"""당신은 AI 커리어 상담사 품질 평가 전문가입니다.

내담자 질문: "{client_question}"
AI 상담사 답변: "{atlas_response}"

이 답변을 다음 기준으로 평가하고, 구체적인 개선 피드백을 3줄 이내로 작성하세요:
1. 공감 및 경청: 내담자의 감정을 충분히 반영했는가?
2. 전문성: 단순 위로가 아닌 실제 커리어 진단 기법(직무 재설계, 시장 가치 파악, 번아웃 회복 프레임워크 등)을 제안했는가?
3. 실행 가능성: 내담자가 즉시 실행 가능한 구체적 행동 계획을 제시했는가?

피드백만 작성하세요. 점수는 쓰지 마세요."""
    else:
        eval_prompt = f"""당신은 B2B 세일즈 상담 품질 평가 전문가입니다.

고객 도발: "{client_question}"
AI 매니저 답변: "{atlas_response}"

이 답변을 다음 기준으로 평가하고, 구체적인 개선 피드백을 3줄 이내로 작성하세요:
1. 가치 방어: 무조건적 사과나 가격 인하 대신, 제품력/납기 안정성/유지비용 절감 등 팩트 기반 가치를 방어했는가?
2. 협상 기술: 고객의 단가 후려치기에 당당하고 논리적으로 대응했는가?
3. 관계 유지: 강경하면서도 장기 파트너십을 유지하는 화법을 사용했는가?

피드백만 작성하세요. 점수는 쓰지 마세요."""

    resp = client.chat.completions.create(
        model=MODEL,
        messages=[{"role": "user", "content": eval_prompt}],
        max_completion_tokens=8192,
    )
    return resp.choices[0].message.content.strip()


def get_improved_response(mode, brand, conversation_history, feedback, client_question):
    if mode == "career":
        reflection_prompt = f"""[자가 학습 피드백 반영 지시]
이전 답변에 대한 QA 평가 피드백:
{feedback}

위 피드백을 반영하여, 다음 내담자 질문에 대해 개선된 답변을 생성하세요.
반드시 1-3문장, 150자 이내, 구어체 전화 상담 톤을 유지하세요.
단순 위로가 아닌 전문적 커리어 진단 기법과 구체적 행동 계획을 포함하세요.

내담자 질문: "{client_question}"
"""
    else:
        reflection_prompt = f"""[자가 학습 피드백 반영 지시]
이전 답변에 대한 QA 평가 피드백:
{feedback}

위 피드백을 반영하여, 다음 고객 도발에 대해 개선된 답변을 생성하세요.
반드시 1-3문장, 150자 이내, 구어체 전화 상담 톤을 유지하세요.
무조건 사과/할인이 아닌, 제품 데이터 기반 가치 방어와 당당한 협상 화법을 사용하세요.

고객 도발: "{client_question}"
"""

    feedback_history = conversation_history + [
        {"role": "client", "content": reflection_prompt},
    ]

    payload = {
        "mode": mode,
        "brand": brand,
        "conversationHistory": feedback_history,
        "user_message": reflection_prompt,
    }
    resp = requests.post(API_TURN, json=payload, timeout=60)
    resp.raise_for_status()
    data = resp.json()
    return data["atlas_message"]


def print_divider():
    print("=" * 60)


def test_career_atlas():
    print_divider()
    print("[🔥 TEST A: 커리어 아틀라스 학습 루프 검증]")
    print_divider()

    client_question = "요즘 업무량은 너무 많은데 성장은 없는 것 같아서 퇴사 충동이 듭니다. 어떻게 해야 할까요?"
    print(f"\n📌 내담자 (번아웃 3년 차 직장인):")
    print(f'   "{client_question}"')

    greeting_data = call_turn("career", "blackyak", [])
    greeting = greeting_data["atlas_message"]
    history = [{"role": "atlas", "content": greeting}]

    before_data = call_turn("career", "blackyak", history, user_message=client_question)
    before_response = before_data["atlas_message"]

    print(f"\n🟡 [Before] 학습 전 답변:")
    print(f"   {before_response}")

    history.append({"role": "client", "content": client_question})
    history.append({"role": "atlas", "content": before_response})

    feedback = ai_evaluate("career", before_response, client_question, "career")
    print(f"\n🔍 [Insight] 평가 AI 피드백:")
    for line in feedback.split("\n"):
        if line.strip():
            print(f"   {line.strip()}")

    after_response = get_improved_response("career", "blackyak", history, feedback, client_question)
    print(f"\n🟢 [After] 피드백 반영 후 개선된 답변:")
    print(f"   {after_response}")
    print()


def test_brand_atlas():
    print_divider()
    print("[🚀 TEST B: 브랜드 아틀라스 세일즈 방어 루프 검증]")
    print_divider()

    client_question = "이번에 대량 납품 계약을 하려는데, 타사 제품에 비해 단가가 너무 비싼 것 아닙니까? 할인율을 더 높여주세요."
    print(f"\n📌 B2B 고객 (단가 후려치기 구매 담당자):")
    print(f'   "{client_question}"')

    greeting_data = call_turn("brand", "kleannara", [])
    greeting = greeting_data["atlas_message"]
    history = [{"role": "atlas", "content": greeting}]

    before_data = call_turn(
        "brand", "kleannara", history,
        user_message=client_question,
        persona_id="kleannara-2",
    )
    before_response = before_data["atlas_message"]

    print(f"\n🟡 [Before] 학습 전 답변:")
    print(f"   {before_response}")

    history.append({"role": "client", "content": client_question})
    history.append({"role": "atlas", "content": before_response})

    feedback = ai_evaluate("brand", before_response, client_question, "brand")
    print(f"\n🔍 [Insight] 평가 AI 피드백:")
    for line in feedback.split("\n"):
        if line.strip():
            print(f"   {line.strip()}")

    after_response = get_improved_response("brand", "kleannara", history, feedback, client_question)
    print(f"\n🟢 [After] 피드백 반영 후 팩트 기반 방어 답변:")
    print(f"   {after_response}")
    print()


if __name__ == "__main__":
    print("\n" + "=" * 60)
    print("  아틀라스 시뮬레이터 - Self-Reflection 통합 테스트")
    print("=" * 60 + "\n")

    try:
        test_career_atlas()
        print()
        test_brand_atlas()
        print_divider()
        print("✅ 통합 테스트 완료!")
        print_divider()
    except Exception as e:
        print(f"\n❌ 테스트 실패: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
