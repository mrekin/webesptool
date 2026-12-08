"""Pinouts catalog API (T-254).

GET /api/pinouts?t=<buildName>&src=<repository> — filtered pinout variants
for one device (buildName), merged from the repository's pinouts catalog
(<rootFolder>/pinouts/*.json, placed by the build pipeline one level above
device.info — see meshtasticBuildPipeline/Jenkinsfile).

Reverse-order reading (PRD decision 3): files are sorted by the firmware
version extracted from their name (newest first); the newest file wins on
key collision, older files only add variants missing from the newer ones.

Fallback signal (PRD decisions 4/6): missing catalog / broken JSON / missing
device.info -> HTTP 200 with empty variants/builds/files; the frontend then
uses the inlined static catalog (frontend/src/lib/config/pinouts/).
"""

import json
import os
import re

import aiofiles

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse

from utils.version import CustomLooseVersion

from .matcher import board_matches_device

router = APIRouter()

# Pinouts catalog directory name inside the firmware repository. Part of the
# pipeline <-> webesptool contract (like "archive" in /api/files); NOT a
# config setting (RSR 99 §5.5, RSR-5).
PINOUTS_DIR = "pinouts"


def _get_cfg(request: Request) -> dict:
    return request.app.state.config


def _get_log(request: Request):
    return request.app.state.log


def _empty_response(device: str, source: str, pio_target: str | None = None) -> dict:
    """Fallback signal: no data available for the device (HTTP 200)."""
    return {
        "device": device,
        "source": source,
        "pioTarget": pio_target,
        "variants": {},
        "builds": [],
        "files": [],
    }


def _version_from_filename(file_name: str) -> str | None:
    """Extract the firmware version from a pinouts catalog file name.

    Pipeline naming: pinout_table_<tag>.json (tag = firmware version, e.g.
    "v2.5.2.efc27f2"). Files without a recognizable version are treated as
    old (sorted last, defensive — RSR 99 §3.2).
    """
    match = re.search(r"(\d+(?:\.\d+)+)", file_name)
    return match.group(1) if match else None


def _catalog_sort_key(file_tuple):
    """Sort key for catalog files: newest first; files without a
    recognized version sort last (defensive: unrecognized names are old)."""
    version = file_tuple[2]
    if version is None:
        # False sorts after True under reverse=True
        return (False, CustomLooseVersion("0"))
    return (True, CustomLooseVersion(version))


async def _read_device_info(request: Request, build_dir: str) -> dict:
    """Read <build_dir>/device.info; {} on any failure (missing/empty/broken)."""
    info_path = os.path.join(build_dir, "device.info")
    try:
        if not await aiofiles.os.path.isfile(info_path):
            return {}
        async with aiofiles.open(info_path, "r") as f:
            content = await f.read()
        data = json.loads(content) if content else {}
        # device.info must be a JSON object; anything else (array/string/...)
        # is treated as missing to keep the fallback-200 contract.
        return data if isinstance(data, dict) else {}
    except Exception as e:
        _get_log(request).warning(f"[API /api/pinouts] failed to read {info_path}: {e}")
        return {}


async def _collect_pinout_files(request: Request, root_folder: str) -> list:
    """List <rootFolder>/pinouts/*.json sorted by version from the file name.

    Newest first (CustomLooseVersion descending); files without a recognized
    version go last. Returns [] when the catalog directory is missing/empty.
    """
    catalog_dir = os.path.join(root_folder, PINOUTS_DIR)
    try:
        if not await aiofiles.os.path.isdir(catalog_dir):
            return []
        entries = await aiofiles.os.scandir(catalog_dir)
    except Exception as e:
        _get_log(request).warning(f"[API /api/pinouts] failed to scan {catalog_dir}: {e}")
        return []

    files = []
    for entry in entries:
        if not entry.is_file() or not entry.name.endswith(".json"):
            continue
        version = _version_from_filename(entry.name)
        files.append((entry.name, entry.path, version))

    files.sort(key=_catalog_sort_key, reverse=True)
    return files


@router.get("/api/pinouts")
async def get_pinouts(request: Request, t: str = None, src: str = None):
    """Filtered pinout variants for one device (buildName).

    Args:
        t: buildName — the device build folder name (as selected in the UI,
            the same `t` the other firmware APIs accept).
        src: repository name (optional; resolved by device otherwise).

    Returns:
        {device, source, pioTarget, variants, builds, files} — variants is a
        flat pio_target -> BoardVariant map (format 2.0); builds lists the
        repository builds whose pio_target has a found pinout (selector
        source); files carries catalog file metadata for diagnostics.

    Note:
        Empty catalog / broken JSON / missing device.info -> HTTP 200 with
        empty variants/builds/files (fallback signal for the frontend).
    """
    if not t:
        return JSONResponse(content={"error": "Missing required parameter: t"}, status_code=400)

    cfg = _get_cfg(request)
    log = _get_log(request)

    # Resolve the repository folder the same way /api/versions and
    # /api/infoblock do (src wins over device-based lookup).
    root_folder = None
    resolved_src = src
    if src:
        for rf in cfg.get("fwDirs", []):
            if isinstance(rf, dict) and rf.get("src") == src and rf.get("path"):
                root_folder = rf.get("path")
                resolved_src = src
                break

    if not root_folder:
        for rf in cfg.get("fwDirs", []):
            if isinstance(rf, str):
                path = rf
            elif isinstance(rf, dict):
                path = rf.get("path")
            else:
                continue
            if path and os.path.isdir(os.path.join(path, t)):
                root_folder = path
                if isinstance(rf, dict) and rf.get("src"):
                    resolved_src = rf.get("src")
                break

    if not root_folder:
        # Repository not found — fallback signal (HTTP 200, empty payload)
        return JSONResponse(content=_empty_response(t, resolved_src))

    # Resolve pio_target from the device's device.info (the variants map key)
    pio_target = (await _read_device_info(request, os.path.join(root_folder, t))).get("pio_target")
    if not pio_target:
        log.debug(f"[API /api/pinouts] no pio_target in device.info for build '{t}'")
        return JSONResponse(content=_empty_response(t, resolved_src))

    # Reverse-order reading: newest file first, setdefault keeps the newest
    # variant per key and only adds missing ones from older files.
    catalog_files = await _collect_pinout_files(request, root_folder)
    merged = {}
    files_meta = []
    for file_name, file_path, version in catalog_files:
        try:
            async with aiofiles.open(file_path, "r") as f:
                content = await f.read()
            data = json.loads(content) if content else {}
        except Exception as e:
            # Broken JSON — skip the file, keep the rest (fallback signal
            # only when nothing is left)
            log.warning(f"[API /api/pinouts] failed to parse {file_path}: {e}")
            continue

        variants = data.get("variants") if isinstance(data, dict) else None
        if not isinstance(variants, dict):
            continue

        generated_date = None
        metadata = data.get("metadata") if isinstance(data, dict) else None
        if isinstance(metadata, dict):
            generated_date = metadata.get("generated_date")

        files_meta.append(
            {
                "fileName": file_name,
                "version": version or "",
                "generated_date": generated_date,
            }
        )

        for key, variant in variants.items():
            if board_matches_device(key, pio_target):
                merged.setdefault(key, variant)

    # Builds with a found pinout: walk the repository build folders and keep
    # those whose pio_target is a key of the merged variants (selector source)
    builds = []
    try:
        entries = await aiofiles.os.scandir(root_folder)
    except Exception as e:
        log.warning(f"[API /api/pinouts] failed to scan {root_folder}: {e}")
        entries = []

    for entry in entries:
        if not entry.is_dir() or entry.name.startswith("_"):
            continue
        build_name = entry.name
        build_pio_target = (await _read_device_info(request, entry.path)).get("pio_target")
        if build_pio_target and build_pio_target in merged:
            builds.append({"buildName": build_name, "pioTarget": build_pio_target})

    return JSONResponse(
        content={
            "device": t,
            "source": resolved_src,
            "pioTarget": pio_target,
            "variants": merged,
            "builds": builds,
            "files": files_meta,
        }
    )