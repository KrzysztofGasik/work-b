from datetime import date

from exports.finance_partition import partition_key


def test_first_batch_after_holiday_rotates_partition():
    assert partition_key("WAW", date(2025, 1, 12)) == "office=WAW/period=0000"
    assert partition_key("WAW", date(2025, 1, 13)) == "office=WAW/period=0001"
