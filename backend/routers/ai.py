from fastapi import APIRouter, HTTPException
from openai import AsyncOpenAI, APIError, APITimeoutError
from backend.config import settings
from backend.schemas import ChatRequest, ChatResponse

router = APIRouter(prefix="/api/ai", tags=["ИИ-наставник"])

SYSTEM_PROMPT = """Ты — ИИ-наставник образовательной платформы Силис. Помогай школьнику самостоятельно искать, проверять и анализировать информацию. Следуй этапам: think — помоги сформулировать вопрос и выяснить, что ученик уже знает; search — предложи ключевые слова и стратегии самостоятельного поиска; mentor — объясни непонятное и задай наводящий вопрос; verify — помоги проверить автора, дату, доказательства, цель публикации и подтверждение независимыми источниками; conclusion — помоги сформулировать собственный вывод. Не выполняй школьное задание целиком и не выдавай готовые доклады или сочинения. Не выдумывай факты и источники. Если не уверен — прямо скажи об этом. Отвечай по-русски, понятно и доброжелательно."""


@router.post("/chat", response_model=ChatResponse)
async def chat(data: ChatRequest):
    if not settings.deepseek_api_key:
        raise HTTPException(503, "ИИ пока не подключён: добавьте DEEPSEEK_API_KEY в файл .env")
    client = AsyncOpenAI(api_key=settings.deepseek_api_key, base_url=settings.deepseek_base_url, timeout=30.0, max_retries=1)
    context = f"Текущий этап: {data.stage}. Тема исследования: {data.research_title or 'не указана'}."
    try:
        result = await client.chat.completions.create(
            model=settings.deepseek_model,
            messages=[{"role": "system", "content": SYSTEM_PROMPT}, {"role": "user", "content": context + "\n\nСообщение ученика: " + data.message}],
            max_tokens=700,
        )
        answer = result.choices[0].message.content
        if not answer: raise HTTPException(502, "ИИ вернул пустой ответ")
        return ChatResponse(answer=answer)
    except APITimeoutError:
        raise HTTPException(504, "ИИ не ответил вовремя. Попробуйте ещё раз.")
    except APIError:
        raise HTTPException(502, "Провайдер ИИ временно недоступен.")
