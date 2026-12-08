"""Pinout variant matching (T-254).

Port of the 4-strategy cascade from frontend/src/lib/utils/pinoutUtils.ts
(matchVariantInVariants). The cascade is intentionally duplicated on the
backend (RSR 99 §3.5.A): the frontend must not know the server filesystem,
so the backend filters the repository pinouts catalog itself and returns
only the variants matching the device pio_target.

Difference from the frontend: the frontend returns the FIRST match of a
device against a variants map; here the check is applied per variant key and
routes.py collects ALL matching keys (needed by the pinout modal selector —
PRD scenario 7).
"""


def board_matches_device(variant_key: str, pio_target: str) -> bool:
    """Check ONE pinout variant key against the device pio_target.

    Same 4 strategies as matchVariantInVariants in pinoutUtils.ts:
    1. Direct match (new structure v2.0)
    2. Case-insensitive match
    3. Partial match on normalized names ("t-deck" -> "tdeck")
    4. Manual mapping for special cases (empty on the backend for now)

    Returns True when the key corresponds to the device pio_target.
    """
    if not variant_key or not pio_target:
        return False

    # Strategy 1: Direct match (new structure v2.0)
    if variant_key == pio_target:
        return True

    # Strategy 2: Case-insensitive match
    if variant_key.lower() == pio_target.lower():
        return True

    # Strategy 3: Partial match (for "t-deck" -> "tdeck"). Intentional
    # difference from the frontend (pinoutUtils.ts): empty normalized names
    # are rejected here, while the frontend would match the first variant.
    normalized_key = variant_key.lower().replace('-', '').replace('_', '')
    normalized_device = pio_target.lower().replace('-', '').replace('_', '')
    if normalized_key and normalized_device:
        if normalized_key in normalized_device or normalized_device in normalized_key:
            return True

    # Strategy 4: Manual mapping for special cases (empty for now,
    # mirrors the frontend manualMapping table)
    return False