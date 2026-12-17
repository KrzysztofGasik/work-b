namespace Rezerwo.Api.Bookings;

internal static class RecurrenceSlot
{
    public static DateOnly NextWeeklyOccurrence(DateOnly previousOccurrence) => previousOccurrence.AddDays(7);
}
