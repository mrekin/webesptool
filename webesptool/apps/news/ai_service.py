"""AI service client for the news admin panel.

Makes an OpenAI-compatible chat-completions call to the configured service and
validates the parsed news payload from the response. See RSR 96 §5.4 for the
chat-completions contract and §5.5 for the validation rules.
"""

import logging
import json
from typing import Optional, Tuple

import aiohttp

logger = logging.getLogger(__name__)

# Fixed by the task requirements (PRD: up to 3 attempts total, not configurable).
MAX_AI_ATTEMPTS = 3

# Appended to the prompt on retries; the feedback text is the previous
# attempt's validation/service error (the frontend sends only the base prompt).
FEEDBACK_MARKER = "\n\n--- Attempt feedback: "


async def generate_news_with_retries(
    prompt: str, cfg_news: dict, limits: dict
) -> Tuple[bool, Optional[dict], Optional[str]]:
    """Run the call + validate cycle up to MAX_AI_ATTEMPTS times.

    The first attempt uses the prompt as-is; each retry appends the previous
    attempt's error as feedback. Both service errors (network/http/parse) and
    validation failures are retried; the last error is returned on final
    failure.

    Returns:
        ``(True, news, None)`` on the first validated success, or
        ``(False, None, last_error)`` after the attempts are exhausted.
    """
    error = None
    for attempt in range(1, MAX_AI_ATTEMPTS + 1):
        attempt_prompt = prompt if error is None else prompt + FEEDBACK_MARKER + error

        result = await call_ai_service(attempt_prompt, cfg_news)
        if isinstance(result, dict) and "kind" in result:
            error = result.get("error", "AI service error")
            logger.warning(
                "[AI service] attempt %d/%d failed (service): %s",
                attempt, MAX_AI_ATTEMPTS, error,
            )
            continue

        ok, news, error = validate_news_response(result, limits)
        if ok:
            return True, news, None
        logger.warning(
            "[AI service] attempt %d/%d failed (validation): %s",
            attempt, MAX_AI_ATTEMPTS, error,
        )

    return False, None, error


async def call_ai_service(prompt: str, cfg_news: dict) -> dict:
    """Call the configured AI service (OpenAI-compatible chat completions).

    Args:
        prompt: The ready-to-send prompt string (built on the frontend).
        cfg_news: The `news` config section; read ai_service_url/token/model/
            temperature/reasoning from it.

    Returns:
        The parsed JSON response body (dict) on success, or an error structure
        ``{"kind": "network" | "http" | "parse", "error": "<human-readable>"}``
        on any failure.
    """
    url = cfg_news.get('ai_service_url')
    if not url:
        return {"kind": "network", "error": "AI service URL is not configured"}

    token = cfg_news.get('ai_service_token')
    model = cfg_news.get('ai_service_model')

    body: dict = {
        "model": model,
        "messages": [{"role": "user", "content": prompt}],
    }

    # Optional parameters: temperature (if set) and a reasoning flag.
    # The reasoning key name is service-specific (reasoning_effort / reasoning /
    # enable_thinking); we pick one and pass the config value through "as is".
    if cfg_news.get('ai_temperature') is not None:
        body["temperature"] = cfg_news.get('ai_temperature')
    if cfg_news.get('ai_reasoning') is not None:
        body["reasoning"] = cfg_news.get('ai_reasoning')  # service-specific key

    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"

    # No configurable timeout (RSR §2.9): use the default aiohttp ClientTimeout.
    try:
        async with aiohttp.ClientSession() as session:
            async with session.post(url, json=body, headers=headers) as response:
                if response.status != 200:
                    text = await response.text()
                    logger.warning(
                        "[AI service] HTTP %s from %s: %s",
                        response.status, url, text[:500],
                    )
                    return {
                        "kind": "http",
                        "error": f"AI service returned HTTP {response.status}",
                    }
                return await response.json()
    except aiohttp.ClientError as e:
        logger.warning("[AI service] network error calling %s: %s", url, e)
        return {"kind": "network", "error": f"Network error: {e}"}
    except Exception as e:
        logger.warning("[AI service] unexpected error calling %s: %s", url, e)
        return {"kind": "network", "error": str(e)}


def validate_news_response(
    raw: dict, limits: dict
) -> Tuple[bool, Optional[dict], Optional[str]]:
    """Validate a chat-completions response body against news field limits.

    Args:
        raw: The parsed response body from the AI service.
        limits: ``{"max_title_length": int, "max_body_length": int}`` — the two
            separate limits applied to title and body. `ai_prompt_max_length`
            must NOT be used here.

    Returns:
        ``(True, parsed_news, None)`` on success, or
        ``(False, None, error_message)`` on failure.
    """
    # OpenAI-compatible contract: text lives in choices[0].message.content.
    try:
        content_str = raw["choices"][0]["message"]["content"]
    except (KeyError, IndexError, TypeError):
        return (False, None, "AI response is missing a valid content object")

    if not isinstance(content_str, str):
        return (False, None, "AI response is missing a valid content object")

    try:
        parsed_news = json.loads(content_str)
    except (ValueError, TypeError):
        return (False, None, "AI response is not valid JSON")

    content = parsed_news.get("content") if isinstance(parsed_news, dict) else None
    if not isinstance(content, dict):
        return (False, None, "AI response is missing a valid content object")

    max_title_length = limits.get('max_title_length')
    max_body_length = limits.get('max_body_length')

    for lang_code, lang_content in content.items():
        lang_content = lang_content or {}
        title = lang_content.get("title") or ""
        body = lang_content.get("body") or ""

        if max_title_length is not None and len(title) > max_title_length:
            return (
                False,
                None,
                f"Field {lang_code}.title exceeds limit ({len(title)} > {max_title_length})",
            )
        if max_body_length is not None and len(body) > max_body_length:
            return (
                False,
                None,
                f"Field {lang_code}.body exceeds limit ({len(body)} > {max_body_length})",
            )

    return (True, parsed_news, None)
