"""Strict comparison of manifests, allowing JSON serialization changes only."""
import json


def _unique_object(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"duplicate manifest key: {key}")
        result[key] = value
    return result


def _invalid_constant(value):
    raise ValueError(f"invalid manifest constant: {value}")


def _canonical_manifest(data):
    parsed = json.loads(data.decode("utf-8"), object_pairs_hook=_unique_object,
                        parse_constant=_invalid_constant)
    if not isinstance(parsed, dict):
        raise ValueError("manifest must be a JSON object")
    return json.dumps(parsed, sort_keys=True, separators=(",", ":"), allow_nan=False)


def manifests_match(expected, actual):
    try:
        return _canonical_manifest(expected) == _canonical_manifest(actual)
    except (UnicodeError, ValueError):
        return False
