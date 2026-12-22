---
id: cruise-2023-post-collision-pullover
company: Cruise
title: "A driverless car moved again after hitting a pedestrian"
year: 2023
date: "2023-10-02"
duration: "24 days"
kind: incident
duration_minutes: 34560
classes:
  - automation-misfire
patterns:
  - misclassification-to-action
  - unsafe-fallback-action
  - rare-scenario-gap
summary: "A driverless Cruise car hit a pedestrian in October 2023, then pulled the person forward as it tried to pull over. A car driven by a person had knocked the pedestrian into its path, and the software mistook the crash for a side impact."
affected:
  - "driverless Cruise cars"
impact: "A driverless Cruise car hit a pedestrian and then pulled the person forward as it tried to pull over. Cruise paused its driverless fleet and recalled software on 950 vehicles."
cause: "Software mistook the crash for a side impact and tried to pull over"
trigger: "Another car, driven by a person, hit a pedestrian and threw them into the path of the Cruise car."
mechanism: "The Cruise car braked hard but still hit the pedestrian, then stopped. Its software chooses between staying still and pulling over, based on what it thinks happened. It wrongly judged this to be a side impact, so it tried to pull over while the person was on the ground in its path."
fix: "Cruise paused its driverless fleet and wrote a software update that would have kept the car still. The recall report says the update was on its supervised test cars, and would reach the driverless fleet before that restarted."
lesson: "After a collision, a vehicle that is unsure what happened should stay still. Test rare but serious situations in simulation before release."
timeline:
  - at: "2023-10-02"
    event: "The collision happened, and Cruise began investigating."
    failure: true
  - at: "2023-10-03"
    event: "Cruise discussed the crash with officials and reported it to the federal safety agency."
  - at: "2023-10-23"
    event: "Cruise finished reviewing whether it could happen again."
  - at: "2023-10-26"
    event: "Cruise paused its driverless fleet."
  - at: "2023-11-07"
    event: "Cruise filed the recall report."
interview: "When the system is uncertain after a collision, keep the vehicle stopped. Prove safer behavior in simulation before returning it to service."
source: "https://static.nhtsa.gov/odi/rcl/2023/RCLRPT-23E086-7725.PDF"
sourceLabel: "NHTSA Part 573 recall report"
source_quote: "After coming to an initial stop, the AV attempted to pull over out of traffic, pulling the individual forward."
archive_url: "https://web.archive.org/web/20261205000437/https://static.nhtsa.gov/odi/rcl/2023/RCLRPT-23E086-7725.PDF"
date_added: "2026-08-08"
verified: true
---
