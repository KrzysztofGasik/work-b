using NUnit.Framework;
using Rezerwo.Api.Rooms;

namespace Rezerwo.Api.Tests;

[TestFixture]
public sealed class OccupancyWindowTests
{
    [Test]
    public void Office_local_midnight_rotates_the_bucket()
    {
        var warsaw = TimeZoneInfo.FindSystemTimeZoneById("Europe/Warsaw");
        var previous = OccupancyWindow.ForOffice(DateTimeOffset.Parse("2026-12-13T22:59:59Z"), warsaw);
        var current = OccupancyWindow.ForOffice(DateTimeOffset.Parse("2026-12-13T23:00:00Z"), warsaw);
        Assert.That(previous.End, Is.EqualTo(current.Start));
        Assert.That(current.Start, Is.EqualTo(DateTimeOffset.Parse("2026-12-13T23:00:00Z")));
    }
}
