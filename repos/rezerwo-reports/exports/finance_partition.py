from datetime import date


_EPOCH = date(2025, 1, 6)


def partition_key(office: str, day: date) -> str:
    interval = (day - _EPOCH).days // 7
    return f"office={office}/period={interval:04d}"
