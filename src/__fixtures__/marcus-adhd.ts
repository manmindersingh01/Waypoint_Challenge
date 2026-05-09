// Synthetic IEP fixture for a fictional student who presents very differently
// from Jasmine. Used by prompts.test.ts to prove the dynamic-prompt builder
// embeds THIS student's cues, not Jasmine's, for any student conforming to
// the IEPSchema.
//
// Marcus is ADHD-presenting: his dysregulation is externalizing (calling out,
// leaving seat) rather than withdrawal. If the prompt was Jasmine-coupled,
// his prompt would still mention "head-down" — and the test would fail.

import type { IEP } from "../schemas.js";

export const MARCUS_ADHD: IEP = {
  id: "marcus-test-fixture",
  student: {
    name: "Marcus Reyes",
    first_name: "Marcus",
    preferred_name: "Marcus",
    dob: "2015-03-14",
    age: 10,
    grade: "5",
    sasid: "TEST-FIXTURE-001",
    primary_language: "English",
    language_of_instruction: "English",
    english_learner: false,
    school: "Test Elementary",
    case_manager: "Test Case Manager",
    iep_dates: { from: "2025-01-01", to: "2026-01-01" },
  },
  disability: {
    primary: "Other Health Impairment (ADHD)",
    impact_summary:
      "ADHD primarily inattentive-hyperactive type. Affects sustained attention, impulse control, and task completion. Externalizing presentation: when frustrated, blurts out, leaves seat, fidgets disruptively.",
    requires_assistive_technology: false,
    requires_aac: false,
  },
  concerns: {
    student: "I want to stop getting in trouble for talking out.",
    parent: "Concerned about behavior referrals and falling behind on independent work.",
  },
  vision: {
    student_this_year: { all_subjects: "Stop getting in trouble for blurting out" },
  },
  present_levels: {
    academics: {
      summary: "On grade level when supported. Math at grade level. Reading: grade-level decoding, comprehension dips when sustained attention required.",
    },
    behavioral_social_emotional: {
      summary: "Externalizing dysregulation pattern: blurts answers, leaves seat, fidgets disruptively when bored or frustrated.",
    },
    communication: "N/A",
    additional_areas: "N/A",
  },
  accommodations: {
    presentation: ["Chunked instructions", "Visual schedule"],
    response: ["Allow movement during response", "Whiteboard for impulsive thoughts"],
    timing: ["Brief breaks every 10 minutes", "Movement opportunities"],
    setting: ["Seat near teacher", "Standing desk option"],
  },
  modifications: {
    content: null,
    instruction: "Frequent check-ins; movement built into pacing",
    output: null,
  },
  goals: [
    {
      id: "goal-1-self-regulation",
      number: 1,
      area: "Self-regulation",
      baseline: "Calls out 8–12 times per 30-minute lesson.",
      annual_goal: "Reduce calling-out behavior to ≤2 times per 30-minute lesson using the visual signal system.",
      criteria: "in 4 of 5 lessons",
      method: "Tally / observation",
      schedule: "End of quarter",
      responsible: "Behavior support",
      benchmarks: [
        "Use the visual signal card before speaking in 50% of opportunities",
        "Use the visual signal card in 75% of opportunities",
        "Self-monitor with the tally sheet in 4 of 5 lessons",
      ],
    },
  ],
  services: [
    {
      kind: "consultation",
      goal_ids: ["goal-1-self-regulation"],
      type: "Behavior support",
      provider: "BCBA",
      location: "General education classroom",
      frequency: "Weekly 30 minutes",
      start: "2025-01-01",
      end: "2026-01-01",
    },
  ],
  placement: {
    category: "Full Inclusion",
    outside_general_ed_pct: "<10%",
  },
  assessments: {
    state: ["TEST-STATE"],
  },
  teacher_quick_reference: {
    what_works: [
      "Movement built into the lesson",
      "Whiteboard for catching impulsive thoughts",
      "Visual signal card to delay-and-respond",
      "Specific behavior-named praise within 30 seconds of the target behavior",
    ],
    behavioral_warning_signs: [
      "Calling out / blurting answers",
      "Leaving seat without permission",
      "Fidgeting that disrupts neighbors",
      "Drumming on desk",
      "Talking to peers across the room",
    ],
    preferred_calming_strategies: [
      "Wall push-ups (10 reps)",
      "Squeeze ball at desk",
      "Walk to the water fountain and back",
      "Whisper-read to himself",
    ],
    what_to_avoid: [
      "Public correction (escalates the behavior)",
      "Long stretches of seated independent work",
      "Removing recess as consequence (counterproductive — he needs it)",
    ],
  },
};
