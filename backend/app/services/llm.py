import httpx

from app.core.config import settings


class LLMError(Exception):
    pass


class GeminiProvider:
    """Keeps the API key on the server. Swap this class to change provider."""

    def generate(self, system: str, messages: list[dict]) -> str:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{settings.gemini_model}:generateContent"
        cfg = {"temperature": 0.2, "maxOutputTokens": settings.gemini_max_tokens}
        if settings.gemini_thinking_level:
            cfg["thinkingConfig"] = {"thinkingLevel": settings.gemini_thinking_level}
        self.truncated = False
        body = {
            "system_instruction": {"parts": [{"text": system}]},
            "contents": [{"role": "user" if m["role"] == "user" else "model", "parts": [{"text": m["content"]}]} for m in messages],
            "generationConfig": cfg,
        }
        try:
            r = httpx.post(url, json=body, headers={"x-goog-api-key": settings.gemini_api_key}, timeout=25)
            r.raise_for_status()
            cand = r.json()["candidates"][0]
            self.truncated = cand.get("finishReason") == "MAX_TOKENS"
            parts = cand["content"]["parts"]
            return "".join(p.get("text", "") for p in parts).strip()
        except Exception as e:  # never include request content in errors or logs
            resp = getattr(e, "response", None)
            detail = ""
            try:  # Google's own error text (e.g. "models/x is not found"), never your message
                detail = resp.json()["error"]["message"][:150]
            except Exception:
                pass
            raise LLMError(f"{type(e).__name__} {getattr(resp, 'status_code', '')} {detail}".strip()) from None


def get_provider():
    return GeminiProvider() if settings.gemini_api_key else None
