# Enterprise Operations Monitoring

The language of monitoring equipment across multiple sites.

## Language

**Site**:
A physical operating location that Equipment belongs to.

**Equipment**:
A single monitored machine, identified by its code.
_Avoid_: Asset, unit, machine

**Equipment Status**:
What the Equipment is doing now: active, idle, maintenance or breakdown.

**Equipment Event**:
A report from Equipment in the field of its status and productivity at a moment in time.
_Avoid_: Update, message

**Version**:
The revision of an Equipment's user-edited details, used to detect two people changing it at once. Equipment Events do not change it.

**Utilization**:
The percentage of scheduled time that Equipment spent active, from 0 to 100.

**Productivity**:
The output rate of Equipment in units per hour. Not comparable across categories.
_Avoid_: Efficiency, performance

**Status Change**:
A moment when Equipment moved to another Equipment Status, reported from the field or made by a user.

**Alert**:
A recorded incident on one piece of Equipment, with a severity, open until its condition clears.
_Avoid_: Notification, warning (as a noun for the record itself)

**Notification**:
A passing on-screen notice that new Critical Alerts were raised. It is not a record.

**Critical Alert**:
An Alert raised because Equipment entered breakdown. The KPI counts those open now, regardless of any date range.
