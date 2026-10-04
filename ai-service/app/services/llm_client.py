import json
import logging
import re
from typing import Optional, Dict, Any
import httpx
from app.config import settings

logger = logging.getLogger("ai_service.llm")

class LLMClient:
    def __init__(self):
        self.api_key = settings.AI_API_KEY.strip()
        self.base_url = settings.AI_BASE_URL.rstrip("/")
        self.model = settings.AI_MODEL

    def is_configured(self) -> bool:
        return bool(self.api_key)

    async def generate_json(self, system_prompt: str, user_prompt: str, temperature: float = 0.3) -> Optional[Dict[str, Any]]:
        """Call configured LLM and parse JSON response. Returns None if unconfigured or failed."""
        if not self.is_configured():
            logger.info("No AI_API_KEY set. Falling back to heuristic/rule-based intelligence engine.")
            return None

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json"
        }

        payload = {
            "model": self.model,
            "messages": [
                {"role": "system", "content": system_prompt + "\nYou MUST return valid JSON ONLY. No markdown fences, no extra text."},
                {"role": "user", "content": user_prompt}
            ],
            "temperature": temperature,
            "response_format": {"type": "json_object"}
        }

        url = f"{self.base_url}/chat/completions"

        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                res = await client.post(url, headers=headers, json=payload)
                if res.status_code != 200:
                    logger.warning(f"LLM API returned status {res.status_code}: {res.text[:200]}")
                    return None

                data = res.json()
                content = data["choices"][0]["message"]["content"]
                return self._parse_json(content)
        except Exception as e:
            logger.warning(f"Error calling LLM API: {e}. Falling back to heuristic engine.")
            return None

    def _parse_json(self, text: str) -> Optional[Dict[str, Any]]:
        try:
            # Strip markdown fences if present
            cleaned = text.strip()
            if cleaned.startswith("```json"):
                cleaned = cleaned[7:]
            elif cleaned.startswith("```"):
                cleaned = cleaned[3:]
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3]
            cleaned = cleaned.strip()

            return json.loads(cleaned)
        except Exception as e:
            logger.warning(f"Failed to parse LLM JSON response: {e}. Text was: {text[:200]}")
            # Try regex extraction of first json object
            match = re.search(r'\{.*\}', text, re.DOTALL)
            if match:
                try:
                    return json.loads(match.group(0))
                except Exception:
                    pass
            return None

llm_client = LLMClient()
