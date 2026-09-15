"""Summarize a JSON list of integers from stdin; no external packages required."""
import json
import sys


def summarize(values):
    """Return count and sum; booleans and non-integer entries are invalid input."""
    if not isinstance(values, list) or any(type(value) is not int for value in values):
        raise ValueError("expected a JSON list of integers")
    return {"count": len(values), "total": sum(values)}


if __name__ == "__main__":
    try:
        print(json.dumps(summarize(json.load(sys.stdin))))
    except (ValueError, TypeError) as error:
        print(str(error), file=sys.stderr)
        sys.exit(2)
