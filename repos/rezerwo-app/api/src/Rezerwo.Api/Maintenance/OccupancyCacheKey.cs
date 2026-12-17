namespace Rezerwo.Api.Maintenance;

internal static class OccupancyCacheKey
{
    private static readonly DateOnly Epoch = new(2025, 1, 6);

    public static string ForOffice(int officeId, DateOnly localDate)
    {
        var distance = localDate.DayNumber - Epoch.DayNumber;
        var start = localDate.AddDays(-((distance % 7 + 7) % 7));
        return $"rooms:{officeId}:occupancy:{start:yyyy-MM-dd}";
    }
}
