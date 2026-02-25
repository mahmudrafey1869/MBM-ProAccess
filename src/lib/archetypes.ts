/**
 * MBM ProAssess — Archetype Engine
 *
 * Pure business logic. Zero React imports.
 * Maps assessment scores to leadership archetypes based on
 * which dimensions score ≥ 4.0 average.
 */

import type { Archetype } from "../types";

// ─── Archetype Definitions ───────────────────────────────────────────────────

export const ARCHETYPES: Archetype[] = [
    // Quad-Criterion Mastery & Beyond
    {
        id: 26,
        name: "The Sage Executive",
        tagline: "Anticipates market shifts, decides with wisdom, solves before escalation, and institutionalizes the learning.",
        requiredSectionIds: [2, 3, 4, 6],
        feedback: "Based on your evaluation, this candidate embodies The Sage Executive. They possess a rare combination of foresight, decisive action, and systemic thinking, allowing them to not only navigate crises but re-engineer the organization to prevent them.",
        developmentPath: "To guide them toward total mastery (The Complete Leader), coach them on Building for the Team and Succession Planning—ensure their wisdom is embedded into the DNA of the next generation of leaders.",
    },
    {
        id: 25,
        name: "The Founder",
        tagline: "Owns it all, builds for the future, and never needs to be asked twice.",
        requiredSectionIds: [1, 5, 8, 9],
        feedback: "Based on your evaluation, this candidate behaves like The Founder. They treat the organization as if their name is on the door, holding the highest standards while constantly elevating peers and subordinates.",
        developmentPath: "To help them scale their impact, encourage them to practice Learning Agility—ensuring that as the market evolves, both they and their foundational systems adapt instantly.",
    },
    {
        id: 28,
        name: "The Unstoppable Force",
        tagline: "Decisive action combined with zero excuses.",
        requiredSectionIds: [1, 3, 8],
        feedback: "Based on your evaluation, this candidate is an Unstoppable Force. Their combination of extreme ownership, rapid decision-making, and unflinching standards makes them a formidable driver of results.",
        developmentPath: "To refine their leadership, coach them to temper their drive with Clarity of Communication and Building for the Team. Help them bring others along for the ride rather than simply dragging the team behind them.",
    },
    {
        id: 27,
        name: "The Visionary Operator",
        tagline: "Sees the future and builds the system to get there.",
        requiredSectionIds: [2, 5, 6],
        feedback: "Based on your evaluation, this candidate is a Visionary Operator. They aren't just predicting the future; they are actively architecting the teams and systems required to thrive when it arrives.",
        developmentPath: "To increase their immediate impact, focus your coaching on Decisiveness. While they build perfect systems for tomorrow, ensure they are making the hard, rapid choices required today.",
    },
    {
        id: 24,
        name: "The Polymath",
        tagline: "Learns anything, adapts to everything, and documents it all so others can rise.",
        requiredSectionIds: [5, 7, 10],
        feedback: "Based on your evaluation, this candidate is a Polymath. Their ability to absorb new information, translate it clearly, and distribute it makes them the ultimate multiplier of knowledge for your organization.",
        developmentPath: "To move them toward The Catalyst, challenge them to translate their learning into systemic fixes (Driving by System) rather than just team-level knowledge sharing.",
    },
    // Trios
    {
        id: 21,
        name: "The Navigator",
        tagline: "Sees the storms ahead, decides the path with limited maps, and gets the crew home.",
        requiredSectionIds: [1, 2, 3],
        feedback: "Based on your evaluation, this candidate operates as The Navigator. They possess a brilliant strategic mind combined with the accountability to see their decisions through to the very end.",
        developmentPath: "To help them reach Sage Executive status, task them with Driving by System—so the organization can still navigate even when they aren't personally at the helm.",
    },
    {
        id: 22,
        name: "The Catalyst",
        tagline: "Turns problems into solutions, rallies the team, and leaves the system better than they found it.",
        requiredSectionIds: [4, 5, 6],
        feedback: "Based on your evaluation, this candidate is a Catalyst. They are a transformative force, capable of identifying deep systemic root causes and uniting the team around structural fixes.",
        developmentPath: "Coach them to step into The Visionary Operator role by strengthening Anticipation. Encourage them to fix the system before it breaks, rather than after.",
    },
    {
        id: 23,
        name: "The Pillar",
        tagline: "Unwavering standards, crystal-clear communication, and a legacy of leaders behind them.",
        requiredSectionIds: [7, 8, 9],
        feedback: "Based on your evaluation, this candidate serves as The Pillar. They are the structural backbone of their function, communicating expectations perfectly and demanding excellence.",
        developmentPath: "Help them develop Learning Agility. Their high standards are great, but they must rapidly evolve as the market context shifts.",
    },
    // Duos
    {
        id: 11,
        name: "The Fireproof Architect",
        tagline: "Sees the fire before it starts, and has the blueprint to stop it.",
        requiredSectionIds: [2, 4],
        feedback: "Based on your evaluation, this candidate is a Fireproof Architect. They have a rare gift for seeing problems before they emerge and arriving with a solution in hand.",
        developmentPath: "To coach them toward The Navigator, challenge them to strengthen their Decisiveness—teach them to trust their instincts and act when they only have 70% of the data.",
    },
    {
        id: 12,
        name: "The Master Builder",
        tagline: "Builds things that last, and builds the people who will maintain them.",
        requiredSectionIds: [5, 9],
        feedback: "Based on your evaluation, this candidate acts as The Master Builder. They view every project as a dual opportunity: to deliver a result, and to develop the personnel involved.",
        developmentPath: "Task them to increase Driving by System, ensuring that their coaching frameworks outlast their direct one-on-one mentorship.",
    },
    {
        id: 13,
        name: "The Captain",
        tagline: "Owns the ship, steers through the storm, and takes responsibility for every wave.",
        requiredSectionIds: [1, 3],
        feedback: "Based on your evaluation, this candidate leads as The Captain. They are comfortable making difficult, rapid decisions and bearing the ultimate responsibility for the consequences.",
        developmentPath: "Enhance their Anticipation skills. Coach them to predict the storms before having to aggressively steer through them, moving them toward The Navigator.",
    },
    {
        id: 14,
        name: "The Systems Scientist",
        tagline: "When things break, they find the flaw in the code of the organization—and rewrite it.",
        requiredSectionIds: [6, 7],
        feedback: "Based on your evaluation, this candidate is a Systems Scientist. They diagnose operational friction perfectly and codify the solution in pristine documentation.",
        developmentPath: "Coach them to incorporate Solution Orientation so they are not just patching the current system, but actively proposing entirely new operational paradigms.",
    },
    {
        id: 15,
        name: "The Sage",
        tagline: "Learns from everything, and makes sure the lesson is written down for those who follow.",
        requiredSectionIds: [7, 10],
        feedback: "Based on your evaluation, this candidate is a Sage. Their agility allows them to rapidly assimilate new realities, and their clarity ensures the rest of the team learns just as quickly.",
        developmentPath: "To build them into The Polymath, focus their goals on Building for the Team—turning individual learners into a cohesive, united operational front.",
    },
    {
        id: 16,
        name: "The Anchor",
        tagline: "Unshakeable standards, delivered every time, without noise.",
        requiredSectionIds: [1, 8],
        feedback: "Based on your evaluation, this candidate is The Anchor. They form the bedrock of organizational reliability.",
        developmentPath: "Mandate Succession Planning goals for them so they aren't the only unshakeable Anchor in the department.",
    },
    {
        id: 17,
        name: "The Fixer",
        tagline: "Decisive in a crisis, and always has a practical fix ready.",
        requiredSectionIds: [3, 4],
        feedback: "Based on your evaluation, this candidate acts as The Fixer. They are the person you deploy when things go wrong; they make the hard calls and deploy immediate solutions.",
        developmentPath: "Advance them to The Fireproof Architect by cultivating Anticipation—coach them to find and fix the problems before the crisis even occurs.",
    },
    {
        id: 18,
        name: "The Bridge",
        tagline: "Connects silos with clarity, and aligns everyone toward a shared horizon.",
        requiredSectionIds: [5, 7],
        feedback: "Based on your evaluation, this candidate serves as The Bridge. They destroy organizational friction by communicating perfectly across diverse teams and aligning their goals.",
        developmentPath: "Evolve them into The Catalyst by demanding Solution Orientation—not just aligning teams, but uniting them to build structural operational fixes.",
    },
    {
        id: 19,
        name: "The Sentinel",
        tagline: "Watches the horizon for risks, and fortifies the walls before the enemy arrives.",
        requiredSectionIds: [2, 6],
        feedback: "Based on your evaluation, this candidate is a Sentinel. They use exceptional foresight to build robust organizational systems that prevent failure entirely.",
        developmentPath: "Strengthen their skills in Building for the Team so that everyone around them acts as prepared and process-driven as they are.",
    },
    {
        id: 20,
        name: "The Mentor Guardian",
        tagline: "Protects the team's future by growing people, while holding them to uncompromising standards.",
        requiredSectionIds: [8, 9],
        feedback: "Based on your evaluation, this candidate leads as a Mentor Guardian. They care deeply about the careers of their subordinates, but demand nothing short of excellence in return.",
        developmentPath: "Coach them to add Clarity of Communication to ensure their high standards are universally understood by the broader organization, moving them toward The Pillar.",
    },
    // Singles
    {
        id: 1,
        name: "The Ironclad",
        tagline: "Accountability lives here.",
        requiredSectionIds: [1],
        feedback: "Based on your evaluation, this candidate is an Ironclad. They excel in taking total ownership of outcomes and never externalize blame.",
        developmentPath: "Combine this with Standards & Self-Discipline by coaching them to become The Anchor—pairing their raw accountability with foundational quality of work.",
    },
    {
        id: 2,
        name: "The Seer",
        tagline: "Always three steps ahead.",
        requiredSectionIds: [2],
        feedback: "Based on your evaluation, this candidate operates as The Seer. They display a powerful ability to predict friction points and identify distant risks.",
        developmentPath: "Link their foresight to Solution Orientation. Spotting the fire is step one; challenge them to become The Fireproof Architect by bringing the hose.",
    },
    {
        id: 3,
        name: "The Sword",
        tagline: "Decisive when others pause.",
        requiredSectionIds: [3],
        feedback: "Based on your evaluation, this candidate is a Sword. They slice through ambiguity and make rapid choices when others suffer from analysis paralysis.",
        developmentPath: "Pair their decisiveness with Outcome Ownership. Coach them to evolve into The Captain, taking absolute responsibility for every swing of the sword.",
    },
    {
        id: 4,
        name: "The Architect",
        tagline: "Brings blueprints, not complaints.",
        requiredSectionIds: [4],
        feedback: "Based on your evaluation, this candidate is an Architect. They refuse to report problems without simultaneously proposing a structured pathway out of them.",
        developmentPath: "Align their solutions with Driving by System. Coach them to not just solve the current issue, but fix the organizational code that caused it.",
    },
    {
        id: 5,
        name: "The Glue",
        tagline: "Makes the whole greater than the sum.",
        requiredSectionIds: [5],
        feedback: "Based on your evaluation, this candidate acts as The Glue. They are the ultimate team player, sacrificing personal glory to ensure cross-functional synergy.",
        developmentPath: "Push them to add Clarity of Communication to their collaborative spirit. Help them become The Bridge, actively managing the flow of information between silos.",
    },
    {
        id: 6,
        name: "The Scientist",
        tagline: "Fixes the system, not the blame.",
        requiredSectionIds: [6],
        feedback: "Based on your evaluation, this candidate is a Scientist. When errors occur, they relentlessly pursue the root cause instead of punishing the specific actor.",
        developmentPath: "Integrate Anticipation goals into their reviews. A true Sentinel spots the systemic flaw before the first failure ever happens.",
    },
    {
        id: 7,
        name: "The Translator",
        tagline: "Turns ambiguity into clarity.",
        requiredSectionIds: [7],
        feedback: "Based on your evaluation, this candidate serves as The Translator. They ensure 100% alignment through masterfully clear, disciplined communication and documentation.",
        developmentPath: "Focus their goals on Building for the Team, deploying their communication skills as a unifying organizational leverage.",
    },
    {
        id: 8,
        name: "The Bedrock",
        tagline: "Sets the standard, silently.",
        requiredSectionIds: [8],
        feedback: "Based on your evaluation, this candidate is The Bedrock. Their self-discipline and baseline requirements for quality dictate the pace for those around them.",
        developmentPath: "Task them with active Succession Planning. They are the Bedrock; now coach them to build the Mentor Guardian structure upon it.",
    },
    {
        id: 9,
        name: "The Gardener",
        tagline: "Grows leaders while they sleep.",
        requiredSectionIds: [9],
        feedback: "Based on your evaluation, this candidate acts as a Gardener. They understand that their primary output is not just work, but the capability of their team members.",
        developmentPath: "Ensure their growth mindsets are paired with ironclad Standards & Self-Discipline, so they train proteges with the correct operational habits.",
    },
    {
        id: 10,
        name: "The Chameleon",
        tagline: "Adapts faster than the wind changes.",
        requiredSectionIds: [10],
        feedback: "Based on your evaluation, this candidate is a Chameleon. They display remarkable agility, rapidly assimilating feedback and pivoting when the market demands it.",
        developmentPath: "Coach them to share their adaptations via Clarity of Communication. Help them evolve into The Sage by ensuring their team adapts just as fast as they do.",
    },
];

// ─── Archetype Calculation ───────────────────────────────────────────────────

/**
 * Determines the best-matching leadership archetype based on assessment scores.
 *
 * Algorithm:
 * 1. Calculate average score per section
 * 2. Find sections scoring ≥ 4.0 ("strong" sections)
 * 3. Match against archetypes whose required sections are all strong
 * 4. Return the most specific match (most required sections, highest scores)
 * 5. Fallback to "The Developing Leader" if nothing matches
 */
export function calculateArchetype(
    scores: Record<number, number[]>
): Archetype {
    if (!scores) return ARCHETYPES[0];

    // Step 1: Calculate per-section averages
    const sectionAverages: Record<number, number> = {};
    Object.keys(scores).forEach((key) => {
        const sectionId = parseInt(key, 10);
        const sectionScores = scores[sectionId];
        if (Array.isArray(sectionScores) && sectionScores.length > 0) {
            sectionAverages[sectionId] =
                sectionScores.reduce((a, b) => a + b, 0) / sectionScores.length;
        } else {
            sectionAverages[sectionId] = 0;
        }
    });

    // Step 2: Identify strong sections (avg ≥ 4.0)
    const strongSectionIds = Object.entries(sectionAverages)
        .filter(([, avg]) => avg >= 4.0)
        .map(([id]) => parseInt(id, 10));

    // Step 3: Find archetypes whose requirements are fully satisfied
    let matchedArchetypes = ARCHETYPES.filter((archetype) =>
        archetype.requiredSectionIds.every((requiredId) =>
            strongSectionIds.includes(requiredId)
        )
    );

    // Step 4: Fallback
    if (matchedArchetypes.length === 0) {
        return {
            id: 0,
            name: "The Developing Leader",
            tagline: "Building the foundation for future mastery.",
            requiredSectionIds: [],
            feedback:
                "Based on your results, you are in a phase of broad developmental growth. You are currently building baseline competencies across all foundational areas.",
            developmentPath:
                "Focus on establishing one 'towering strength' first. Choose one criteria—such as Outcome Ownership or Standards & Self-Discipline—and focus obsessively on mastering it over the next quarter.",
        };
    }

    // Step 5: Sort by specificity (most required sections), then by cumulative score
    matchedArchetypes.sort((a, b) => {
        if (b.requiredSectionIds.length !== a.requiredSectionIds.length) {
            return b.requiredSectionIds.length - a.requiredSectionIds.length;
        }
        const scoreA = a.requiredSectionIds.reduce(
            (sum, id) => sum + (sectionAverages[id] || 0),
            0
        );
        const scoreB = b.requiredSectionIds.reduce(
            (sum, id) => sum + (sectionAverages[id] || 0),
            0
        );
        return scoreB - scoreA;
    });

    return matchedArchetypes[0];
}
