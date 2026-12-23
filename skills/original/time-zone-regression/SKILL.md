---
name: time-zone-regression
description: Reproduce calendar dates shifting by one day, missing reminders and duplicate recurring meetings across time zones and daylight saving transitions.
license: MIT
---

# Time zone regression test

Start with the user's intended calendar value. Identify the storage type and the first serialization boundary. Separate three cases before changing code.

- A birthday is a calendar date. Preserve the date when readers change zones.
- A broadcast starts at an instant. Different local clocks must resolve to the same epoch value.
- A recurring office meeting follows a named zone. Recompute each occurrence from its local rule and zone.

Use a fixed clock, a recorded time-zone database version and an isolated test calendar. Disable notifications. Capture the raw input, API request, stored value, response, formatted label and parsed round trip.

## Fixtures

1. Open the date 2025-01-01 in UTC, America/Los_Angeles and Pacific/Kiritimati. A date-only field must keep all three calendar components.
2. Render 2025-01-01T00:15:00Z in Asia/Kathmandu. Expect 06:00 on January 1. In America/Los_Angeles expect 16:15 on December 31. Assert the instant is unchanged after the display conversion.
3. In America/New_York, try the nonexistent local time 2025-03-09 02:30 and the repeated local time 2025-11-02 01:30. Record the product's gap and overlap policy. If unspecified, report the ambiguity before choosing behavior. For the repeated time compare 05:30Z and 06:30Z.
4. Schedule a weekly 09:00 meeting in that zone on March 2 and March 9, 2025. Expect 14:00Z then 13:00Z. Check that retrying a job cannot deliver the same occurrence twice.

Locate the earliest boundary that changes meaning. Return a failing assertion, the minimal fix, a passing regression and any migration risk. Do not rewrite historical timestamps without provenance.
