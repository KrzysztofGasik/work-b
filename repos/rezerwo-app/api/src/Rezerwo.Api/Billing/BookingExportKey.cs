using System.Globalization;

namespace Rezerwo.Api.Billing;

internal static class BookingExportKey
{
    public static string Build(int officeId, DateTimeOffset startsAt, TimeZoneInfo zone)
    {
        var date = TimeZoneInfo.ConvertTime(startsAt, zone).Date;
        return $"{officeId}/{ISOWeek.GetYear(date)}/P{ISOWeek.GetWeekOfYear(date):00}";
    }
}
