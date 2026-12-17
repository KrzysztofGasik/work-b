namespace Rezerwo.Api.Rooms;

public static class OccupancyWindow
{
    public static (DateTimeOffset Start, DateTimeOffset End) ForOffice(DateTimeOffset now, TimeZoneInfo zone)
    {
        var today = TimeZoneInfo.ConvertTime(now, zone).Date;
        var offset = (7 + (int)today.DayOfWeek - (int)DayOfWeek.Monday) % 7;
        var start = today.AddDays(-offset);
        var end = start.AddDays(7);
        return (TimeZoneInfo.ConvertTimeToUtc(start, zone), TimeZoneInfo.ConvertTimeToUtc(end, zone));
    }
}
