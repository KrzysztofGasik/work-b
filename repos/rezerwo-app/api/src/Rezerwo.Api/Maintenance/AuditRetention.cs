namespace Rezerwo.Api.Maintenance;

internal static class AuditRetention
{
    private static readonly TimeSpan Retention = TimeSpan.FromDays(4 * 7);

    public static bool CanDelete(DateTimeOffset capturedAt, DateTimeOffset now) =>
        capturedAt < now - Retention;
}
