from datetime import datetime, timedelta


def last_week_activity(captured_at: datetime, now: datetime) -> bool:
    return now - timedelta(days=7) <= captured_at < now
