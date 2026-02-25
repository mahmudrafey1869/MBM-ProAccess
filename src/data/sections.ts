/**
 * MBM ProAssess — Assessment Sections (Questionnaire Dimensions)
 *
 * The 10 assessment dimensions with their questions and scoring examples.
 * This is the single source of truth for the assessment questionnaire structure.
 */

import type { Section, Employee } from "../types";

// ─── Likert Scale Labels ─────────────────────────────────────────────────────

export const LIKERT_SCALE = [
    { value: 1, label: "Very Low" },
    { value: 2, label: "Low" },
    { value: 3, label: "Average" },
    { value: 4, label: "High" },
    { value: 5, label: "Very High" },
] as const;

// ─── Assessment Dimensions ───────────────────────────────────────────────────

export const SECTIONS: Section[] = [
    {
        id: 1,
        category: "competency",
        title: "Outcome Ownership",
        description:
            "Evaluate if the individual treats the result as their personal responsibility, regardless of external hurdles or role boundaries.",
        questions: [
            "Comprehensive Awareness",
            "Proactive Issue Surfacing",
            "Honoring Commitments",
        ],
        examples: [
            [
                "Unaware of project status or major delays.",
                "Only aware of immediate personal tasks; misses the big picture.",
                "Tracks own milestones and reports progress when prompted.",
                "Maintains a dashboard view of risks and bottlenecks.",
                "Deeply understands all moving parts and anticipates future shifts.",
            ],
            [
                "Conceals mistakes or avoids reporting failures.",
                "Reports issues only after they have caused a disruption.",
                "Flags problems when they occur but waits for instructions.",
                "Surfaces issues early alongside a structured recovery plan.",
                "Predicts issues in adjacent areas and intervenes to help others.",
            ],
            [
                "Frequently misses deadlines without notice.",
                "Requires multiple follow-ups to complete basic tasks.",
                "Delivers on time under normal supervision.",
                "Extremely reliable; completes tasks with no oversight needed.",
                "Delivers early; ensures 100% closure and follows up on impact.",
            ],
        ],
    },
    {
        id: 2,
        category: "competency",
        title: "Anticipation",
        description: "Look for 'fireproofing' instead of 'firefighting.'",
        questions: [
            "Risk Identification",
            "Forward Planning",
            "Early-Warning Indicators",
        ],
        examples: [
            [
                "Blind to obvious operational risks.",
                "Only notices risks once they begin to materialize.",
                "Identifies standard risks during planning phases.",
                "Spots subtle bottlenecks before they impact the workflow.",
                "Maps complex, systemic risks and mitigates them months in advance.",
            ],
            [
                "No evidence of planning beyond the current hour/task.",
                "Plans only for the immediate work week.",
                "Aligns tasks with monthly or quarterly objectives.",
                "Accounts for secondary impacts and long-term strategic needs.",
                "Visionary planning that prepares the team for future industry shifts.",
            ],
            [
                "No tracking or monitoring in place.",
                "Reactive corrections are the only form of 'control.'",
                "Uses standard status reports to track performance.",
                "Sets up automated or manual triggers to alert the team of deviance.",
                "Designs self-correcting systems that prevent failure entirely.",
            ],
        ],
    },
    {
        id: 3,
        category: "competency",
        title: "Decisiveness",
        description: "Assess the balance between speed and data-backed logic.",
        questions: [
            "Timely Decisions",
            "Grounded in Data",
            "Balancing Speed/Accountability",
        ],
        examples: [
            [
                "Paralyzed by choices; avoids making any decision.",
                "Defers all decisions to superiors, even minor ones.",
                "Decides within acceptable timeframes for routine matters.",
                "Makes quick, confident choices even in high-pressure scenarios.",
                "Acts decisively in crises with near-instant, high-quality judgment.",
            ],
            [
                "Makes choices based on guesses or personal whims.",
                "Heavy reliance on personal bias or outdated methods.",
                "Uses available standard reports to inform choices.",
                "Synthesizes multiple data sources and considers context.",
                "Leverages deep analytical insights to make non-obvious, correct calls.",
            ],
            [
                "High rate of 'reversals' due to poor initial evaluation.",
                "Makes sloppy quick choices that require significant rework.",
                "Balance of speed and accuracy is acceptable for the role.",
                "Rarely needs to walk back a decision; high accuracy at pace.",
                "Executes flawlessly at high speed; stands by results.",
            ],
        ],
    },
    {
        id: 4,
        category: "competency",
        title: "Solution Orientation",
        description:
            "Does the individual bring a 'shovel' or just a 'map of the hole'?",
        questions: [
            "Proposing Alternatives",
            "Ownership of Implementation",
            "Pragmatic & Aligned",
        ],
        examples: [
            [
                "Complains about challenges without offering any help.",
                "Lists problems but expects others to find the fix.",
                "Suggests at least one standard solution when raising an issue.",
                "Consistently offers 2-3 viable, structured pathways for every problem.",
                "Proposes innovative, high-impact strategies that solve the root cause.",
            ],
            [
                "Abandons the solution as soon as it is proposed.",
                "Requires constant guidance to implement a fix.",
                "Takes responsibility for their specific part of the solution.",
                "Drives the implementation to completion across all stages.",
                "Volunteers to lead the recovery effort, even outside their scope.",
            ],
            [
                "Solutions are unrealistic or ignore budget/time constraints.",
                "Proposals are overly complex or resource-heavy.",
                "Solutions are practical and meet the immediate need.",
                "Solutions maximize existing resources and align with goals.",
                "Optimizes the whole system while solving the specific problem.",
            ],
        ],
    },
    {
        id: 5,
        category: "competency",
        title: "Building for Team",
        description:
            "Focus on cross-functional collaboration and 'we over me' mindset.",
        questions: ["Coordination", "Constructive Influence", "Correcting Gaps"],
        examples: [
            [
                "Actively creates silos or hinders other departments.",
                "Ignores the needs of adjacent teams; works in a bubble.",
                "Cooperates with other teams when specifically asked.",
                "Actively reaches out to bridge gaps between functions.",
                "Orchestrates seamless synergy across the entire organization.",
            ],
            [
                "Toxic or disruptive influence on team morale.",
                "Passive; does not contribute to team alignment.",
                "Participates in group goals and follows the lead.",
                "Persuades and aligns peers toward shared objectives.",
                "Unifies conflicting stakeholders through masterful negotiation.",
            ],
            [
                "Points fingers or blames other departments for failures.",
                "Ignores friction points between teams.",
                "Addresses gaps only within their own immediate team.",
                "Identifies and fixes friction points in team collaboration.",
                "Proactively heals long-standing organizational rifts.",
            ],
        ],
    },
    {
        id: 6,
        category: "competency",
        title: "Driving by System",
        description:
            "Evaluate if they fix the process or just blame the person.",
        questions: [
            "Root Cause Analysis",
            "Process Improvements",
            "Reduction in Errors",
        ],
        examples: [
            [
                "Attributes all failure to 'bad luck' or 'bad people.'",
                "Performs only superficial checks when things go wrong.",
                "Conducts basic '5 Whys' or post-mortems for major errors.",
                "Performs detailed audits to find deep-seated process flaws.",
                "Identifies high-level systemic or cultural triggers for failure.",
            ],
            [
                "Repeats the same mistakes multiple times.",
                "Fails to document any changes after a failure.",
                "Updates the specific task notes to avoid that one error.",
                "Rewrites Standard Operating Procedures (SOPs) for the team.",
                "Designs 'error-proof' systems that make the failure impossible.",
            ],
            [
                "Error rates are increasing or staying dangerously high.",
                "No measurable change in performance after a setback.",
                "Achieves a slight, steady reduction in repeat errors.",
                "Noticeable drop in technical and operational errors.",
                "Zero recurrence of known issues under their supervision.",
            ],
        ],
    },
    {
        id: 7,
        category: "competency",
        title: "Communication",
        description: "Is information accessible, or is it a 'black box'?",
        questions: [
            "Precise Instructions",
            "Confirming Alignment",
            "Disciplined Documentation",
        ],
        examples: [
            [
                "Vague, confusing, or contradictory instructions.",
                "Instructions often require 2-3 rounds of clarification.",
                "Communications are clear enough for standard execution.",
                "Briefs are highly specific; zero rework caused by confusion.",
                "Communication is a masterclass in brevity and precision.",
            ],
            [
                "Never checks if the recipient understood the message.",
                "Asks 'Any questions?' but doesn't wait for a real answer.",
                "Summarizes key action points at the end of meetings.",
                "Uses active feedback loops to ensure total comprehension.",
                "Ensures 100% buy-in and alignment before any work begins.",
            ],
            [
                "No records kept; 'it's all in my head.'",
                "Files are messy, private, or impossible to navigate.",
                "Maintains standard logs and files in the correct place.",
                "Documentation is organized, searchable, and aids decisions.",
                "Builds a 'Source of Truth' that the whole company relies on.",
            ],
        ],
    },
    {
        id: 8,
        category: "competency",
        title: "Standards & Discipline",
        description: "Evaluate the internal 'quality bar' the individual sets.",
        questions: [
            "Meeting Deadlines",
            "Deliverable Rigor",
            "Initiating Beyond Scope",
        ],
        examples: [
            [
                "Chronic lateness; ignores deadlines.",
                "Only meets deadlines when under heavy pressure/reminders.",
                "Usually on time for most standard tasks.",
                "Consistently on time or early; manages own schedule perfectly.",
                "Sets the pace for the entire department; never misses.",
            ],
            [
                "Work is sloppy, incomplete, or contains basic errors.",
                "Requires significant proofreading and editing by others.",
                "Professional quality; meets the basic brief.",
                "Work is polished, thorough, and requires no revision.",
                "Produces 'Gold Standard' work used as examples for others.",
            ],
            [
                "Refuses any task not explicitly in their job description.",
                "Only does what is assigned; never looks for more.",
                "Helps out with extra tasks when specifically asked.",
                "Spots gaps in the workflow and fills them without being told.",
                "Constantly drives unassigned innovations that benefit the firm.",
            ],
        ],
    },
    {
        id: 9,
        category: "competency",
        title: "Succession Planning",
        description:
            "Can the team thrive if this person is absent for a month?",
        questions: [
            "Developing Subordinates",
            "Independent Operation",
            "Leadership Maturity",
        ],
        examples: [
            [
                "Hoards knowledge to remain 'indispensable.'",
                "Micromanages every detail; doesn't let others learn.",
                "Provides basic training for standard tasks.",
                "Actively delegates growth-oriented tasks to stretch the team.",
                "Mentors multiple staff members into future leadership roles.",
            ],
            [
                "Department stops functioning if the leader is away for a day.",
                "Work continues but all major decisions stall during absence.",
                "Department can function effectively for about one week.",
                "Department operates seamlessly for a month without the leader.",
                "The team actually evolves and improves in the leader's absence.",
            ],
            [
                "High staff turnover or low morale.",
                "The team's skill set remains stagnant over time.",
                "Gradual, steady growth in team capabilities.",
                "Clear evidence of team members being promoted or taking lead.",
                "Has built a 'Leadership Factory' where talent thrives.",
            ],
        ],
    },
    {
        id: 10,
        category: "competency",
        title: "Learning Agility",
        description: "Assess the speed of adaptation to new information.",
        questions: [
            "Integrating Lessons",
            "Feedback Application",
            "Adaptation to Change",
        ],
        examples: [
            [
                "Makes the same mistake three or more times.",
                "Very slow to change habits even after being shown a better way.",
                "Adapts behavior after a formal performance review.",
                "Fast self-correction; applies a lesson immediately next time.",
                "Pivots and optimizes before a mistake can even happen.",
            ],
            [
                "Becomes defensive or hostile when given feedback.",
                "Listens but fails to change any actual behavior.",
                "Tries to apply feedback but results are inconsistent.",
                "Actively seeks out critique and applies it immediately.",
                "Demonstrates a 'hunger' for growth; transforms via feedback.",
            ],
            [
                "Panics or shuts down when the plan changes.",
                "Performance drops significantly during transitions.",
                "Maintains a baseline performance during steady change.",
                "Thrives in chaotic or evolving environments.",
                "Leads others through the change with zero loss in output.",
            ],
        ],
    },
    {
        id: 11,
        title: "Performance Rating",
        description: "Evaluate measurable results and business impact over the review period. This is about delivered outcomes, not effort or personality.",
        category: "performance",
        questions: [
            "Results Against Objectives",
            "Scope & Impact of Contribution"
        ],
        examples: [
            [
                "Failed to meet the majority of core objectives; significant negative impact.",
                "Missed several key targets; required intervention to recover.",
                "Met most agreed objectives within acceptable standards.",
                "Exceeded multiple key targets; delivered strong measurable results.",
                "Dramatically outperformed expectations; delivered exceptional, high-impact results."
            ],
            [
                "Impact limited to own tasks; negligible effect on team or organization.",
                "Contributes at an individual level with limited cross-functional impact.",
                "Positively impacts team performance and short-term objectives.",
                "Influences multiple teams or functions; creates measurable business value.",
                "Enterprise-level impact; materially shifts strategic or financial outcomes."
            ]
        ]
    },
    {
        id: 12,
        title: "Leadership Potential",
        description: "Evaluate capacity to operate successfully at the next level of complexity, scale, and ambiguity — not just current role performance.",
        category: "potential",
        questions: [
            "Capacity for Increased Complexity",
            "Growth Trajectory & Leadership Headroom"
        ],
        examples: [
            [
                "Struggles with current scope; unlikely to scale.",
                "Can manage slightly expanded scope with heavy support.",
                "Can handle moderately greater responsibility with structured guidance.",
                "Demonstrates readiness for significantly broader scope and ambiguity.",
                "Naturally operates at a level 1–2 roles above current position."
            ],
            [
                "Plateaued; minimal observable growth in capability.",
                "Slow developmental progress; limited upward mobility.",
                "Steady growth consistent with role expectations.",
                "Accelerating growth; visibly expanding leadership range.",
                "Exponential growth pattern; clear executive-level potential."
            ]
        ]
    }
];

// ─── Employee Master List ────────────────────────────────────────────────────

import employees from "./employees.json";

export const EMPLOYEES_LIST: Employee[] = employees as unknown as Employee[];
