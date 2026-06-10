from __future__ import annotations

import json
import os
import re
from dataclasses import dataclass
from typing import Any


OPENROUTER_CHAT_URL = "https://openrouter.ai/api/v1/chat/completions"


@dataclass(frozen=True)
class LLMSettings:
    api_key: str = ""
    model: str = "openrouter/auto"
    base_url: str = OPENROUTER_CHAT_URL
    site_url: str = "http://localhost:8501"
    app_name: str = "AI Agent Upwork Demo Suite"

    @classmethod
    def from_env(cls) -> "LLMSettings":
        return cls(
            api_key=os.getenv("OPENROUTER_API_KEY", ""),
            model=os.getenv("OPENROUTER_MODEL", "openrouter/auto"),
            base_url=os.getenv("OPENROUTER_CHAT_URL", OPENROUTER_CHAT_URL),
        )

    @property
    def enabled(self) -> bool:
        return bool(self.api_key.strip())


class LLMError(RuntimeError):
    """Raised when the optional online LLM call fails."""


class OpenRouterClient:
    def __init__(self, settings: LLMSettings):
        self.settings = settings

    def complete_json(
        self,
        system_prompt: str,
        user_prompt: str,
        *,
        temperature: float = 0.2,
        max_tokens: int = 1600,
    ) -> dict[str, Any]:
        if not self.settings.enabled:
            raise LLMError("OPENROUTER_API_KEY is not configured.")

        try:
            import requests
        except ImportError as exc:
            raise LLMError("The requests package is required for OpenRouter calls. Run: python3 -m pip install requests") from exc

        headers = {
            "Authorization": f"Bearer {self.settings.api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": self.settings.site_url,
            "X-Title": self.settings.app_name,
        }
        payload = {
            "model": self.settings.model,
            "temperature": temperature,
            "max_tokens": max_tokens,
            "response_format": {"type": "json_object"},
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
        }
        response = requests.post(
            self.settings.base_url,
            headers=headers,
            data=json.dumps(payload),
            timeout=45,
        )
        if response.status_code >= 400:
            raise LLMError(f"OpenRouter returned HTTP {response.status_code}: {response.text[:400]}")

        data = response.json()
        try:
            content = data["choices"][0]["message"]["content"]
        except (KeyError, IndexError, TypeError) as exc:
            raise LLMError(f"Unexpected OpenRouter response: {data}") from exc

        return parse_json_object(content)


def parse_json_object(text: str) -> dict[str, Any]:
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", cleaned, re.DOTALL)
        if not match:
            raise
        return json.loads(match.group(0))


def safe_list(value: Any) -> list[Any]:
    if value is None:
        return []
    if isinstance(value, list):
        return value
    return [value]
