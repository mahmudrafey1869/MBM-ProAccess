export interface Archetype {
    id: number;
    name: string;
    tagline: string;
    requiredSectionIds: number[];
    feedback: string;
    developmentPath: string;
}

export const ARCHETYPES: Archetype[] = [
    // Quad-Criterion Mastery & Beyond
    {
        id: 26,
        name: "The Sage Executive",
        tagline: "Anticipates market shifts, decides with wisdom, solves before escalation, and institutionalizes the learning.",
        requiredSectionIds: [2, 3, 4, 6],
        feedback: "Based on your results, you resonate most with The Sage Executive. You possess a rare combination of foresight, decisive action, and systemic thinking, allowing you to not only navigate crises but re-engineer the organization to prevent them.",
        developmentPath: "To achieve total mastery (The Complete Leader), focus on Building for the Team and Succession Planning—ensuring your wisdom is embedded into the DNA of the next generation of leaders."
    },
    {
        id: 25,
        name: "The Founder",
        tagline: "Owns it all, builds for the future, and never needs to be asked twice.",
        requiredSectionIds: [1, 5, 8, 9],
        feedback: "Based on your results, you resonate most with The Founder. You treat the organization as if your name is on the door, holding the highest standards while constantly elevating those around you.",
        developmentPath: "To continue to scale your impact, practice Learning Agility—ensuring that as the market evolves, both you and your foundational systems adapt instantly."
    },
    {
        id: 28,
        name: "The Unstoppable Force",
        tagline: "Decisive action combined with zero excuses.",
        requiredSectionIds: [1, 3, 8],
        feedback: "Based on your results, you resonate most with The Unstoppable Force. Your combination of extreme ownership, rapid decision-making, and unflinching standards makes you a formidable driver of results.",
        developmentPath: "To amplify your results, temper your drive with Clarity of Communication and Building for the Team, bringing others along for the ride rather than simply pulling them behind you."
    },
    {
        id: 27,
        name: "The Visionary Operator",
        tagline: "Sees the future and builds the system to get there.",
        requiredSectionIds: [2, 5, 6],
        feedback: "Based on your results, you resonate most with The Visionary Operator. You aren't just predicting the future; you are actively architecting the teams and systems required to thrive when it arrives.",
        developmentPath: "To increase your immediate impact, focus on Decisiveness. While you build perfect systems for tomorrow, ensure you are making the hard, rapid choices required today."
    },
    {
        id: 24,
        name: "The Polymath",
        tagline: "Learns anything, adapts to everything, and documents it all so others can rise.",
        requiredSectionIds: [5, 7, 10],
        feedback: "Based on your results, you resonate most with The Polymath. Your ability to absorb new information, translate it clearly, and distribute it to your team makes you the ultimate multiplier of knowledge.",
        developmentPath: "To move toward The Catalyst, translate your learning into systemic fixes (Driving by System) rather than just team-level knowledge sharing."
    },

    // Trios
    {
        id: 21,
        name: "The Navigator",
        tagline: "Sees the storms ahead, decides the path with limited maps, and gets the crew home.",
        requiredSectionIds: [1, 2, 3],
        feedback: "Based on your results, you resonate most with The Navigator. You possess a brilliant strategic mind combined with the accountability to see your decisions through to the very end.",
        developmentPath: "To reach Sage Executive status, work on Driving by System—so the organization can still navigate even when you aren't at the helm."
    },
    {
        id: 22,
        name: "The Catalyst",
        tagline: "Turns problems into solutions, rallies the team, and leaves the system better than they found it.",
        requiredSectionIds: [4, 5, 6],
        feedback: "Based on your results, you resonate most with The Catalyst. You are a transformative force, capable of identifying deep systemic root causes and uniting the team around structural fixes.",
        developmentPath: "Step into The Visionary Operator role by strengthening Anticipation. Fix the system before it breaks, rather than after."
    },
    {
        id: 23,
        name: "The Pillar",
        tagline: "Unwavering standards, crystal-clear communication, and a legacy of leaders behind them.",
        requiredSectionIds: [7, 8, 9],
        feedback: "Based on your results, you resonate most with The Pillar. You are the structural backbone of your function, communicating expectations perfectly and demanding excellence.",
        developmentPath: "Add Learning Agility to your arsenal so your high standards can rapidly evolve as the market context shifts."
    },

    // Duos
    {
        id: 11,
        name: "The Fireproof Architect",
        tagline: "Sees the fire before it starts, and has the blueprint to stop it.",
        requiredSectionIds: [2, 4],
        feedback: "Based on your results, you resonate most with The Fireproof Architect. You have a rare gift for seeing problems before they emerge and arriving with a solution in hand. This makes you invaluable in high-change environments.",
        developmentPath: "To move toward The Navigator, you would benefit from strengthening your Decisiveness score—trusting your instincts when you have 70% of the data."
    },
    {
        id: 12,
        name: "The Master Builder",
        tagline: "Builds things that last, and builds the people who will maintain them.",
        requiredSectionIds: [5, 9],
        feedback: "Based on your results, you resonate most with The Master Builder. You view every project as a dual opportunity: to deliver a result, and to develop the personnel involved.",
        developmentPath: "Increase Driving by System so the frameworks outlast your direct mentorship."
    },
    {
        id: 13,
        name: "The Captain",
        tagline: "Owns the ship, steers through the storm, and takes responsibility for every wave.",
        requiredSectionIds: [1, 3],
        feedback: "Based on your results, you resonate most with The Captain. You are comfortable making difficult, rapid decisions and bearing the ultimate responsibility for the consequences.",
        developmentPath: "Enhance Anticipation to predict the storms before having to steer through them, moving you toward The Navigator."
    },
    {
        id: 14,
        name: "The Systems Scientist",
        tagline: "When things break, they find the flaw in the code of the organization—and rewrite it.",
        requiredSectionIds: [6, 7],
        feedback: "Based on your results, you resonate most with The Systems Scientist. You diagnose operational friction perfectly and codify the solution in pristine documentation.",
        developmentPath: "Incorporate Solution Orientation so you are not just patching the current system, but actively proposing entirely new paradigms."
    },
    {
        id: 15,
        name: "The Sage",
        tagline: "Learns from everything, and makes sure the lesson is written down for those who follow.",
        requiredSectionIds: [7, 10],
        feedback: "Based on your results, you resonate most with The Sage. Your agility allows you to rapidly assimilate new realities, and your clarity ensures the rest of the team learns just as quickly.",
        developmentPath: "To become The Polymath, focus on Building for the Team—turning individual learners into a cohesive, united front."
    },
    {
        id: 16,
        name: "The Anchor",
        tagline: "Unshakeable standards, delivered every time, without noise.",
        requiredSectionIds: [1, 8],
        feedback: "Based on your results, you resonate most with The Anchor. You form the bedrock of organizational reliability. If a project is assigned to you, leadership considers it already done.",
        developmentPath: "Add Succession Planning so you aren't the only unshakeable Anchor in the department."
    },
    {
        id: 17,
        name: "The Fixer",
        tagline: "Decisive in a crisis, and always has a practical fix ready.",
        requiredSectionIds: [3, 4],
        feedback: "Based on your results, you resonate most with The Fixer. You are the person deployed when things go wrong; you make the hard calls and deploy the immediate solutions.",
        developmentPath: "Advance to The Fireproof Architect by cultivating Anticipation—fix the problems before the crisis even occurs."
    },
    {
        id: 18,
        name: "The Bridge",
        tagline: "Connects silos with clarity, and aligns everyone toward a shared horizon.",
        requiredSectionIds: [5, 7],
        feedback: "Based on your results, you resonate most with The Bridge. You destroy organizational friction by communicating perfectly across diverse teams and aligning their goals.",
        developmentPath: "Evolve into The Catalyst by adding Solution Orientation—not just aligning teams, but uniting them around structural operational fixes."
    },
    {
        id: 19,
        name: "The Sentinel",
        tagline: "Watches the horizon for risks, and fortifies the walls before the enemy arrives.",
        requiredSectionIds: [2, 6],
        feedback: "Based on your results, you resonate most with The Sentinel. You use exceptional foresight to build robust organizational systems that prevent failure entirely.",
        developmentPath: "Strengthen Building for the Team so everyone is as prepared and process-driven as you are."
    },
    {
        id: 20,
        name: "The Mentor Guardian",
        tagline: "Protects the team's future by growing people, while holding them to uncompromising standards.",
        requiredSectionIds: [8, 9],
        feedback: "Based on your results, you resonate most with The Mentor Guardian. You care deeply about the careers of your subordinates, but demand nothing short of excellence in return.",
        developmentPath: "Add Clarity of Communication to ensure your high standards are universally understood, becoming The Pillar."
    },

    // Singles
    {
        id: 1,
        name: "The Ironclad",
        tagline: "Accountability lives here.",
        requiredSectionIds: [1],
        feedback: "Based on your results, you resonate most with The Ironclad. You excel in taking total ownership of outcomes and never externalize blame.",
        developmentPath: "Combine this with Standards & Self-Discipline to become The Anchor—pairing your accountability with raw foundational quality."
    },
    {
        id: 2,
        name: "The Seer",
        tagline: "Always three steps ahead.",
        requiredSectionIds: [2],
        feedback: "Based on your results, you resonate most with The Seer. You display a powerful ability to predict friction points and identify distant risks.",
        developmentPath: "Link your foresight to Solution Orientation. Spotting the fire is step one; becoming The Fireproof Architect means bringing the hose."
    },
    {
        id: 3,
        name: "The Sword",
        tagline: "Decisive when others pause.",
        requiredSectionIds: [3],
        feedback: "Based on your results, you resonate most with The Sword. You slice through ambiguity and make rapid choices when others suffer from analysis paralysis.",
        developmentPath: "Pair your decisiveness with Outcome Ownership to evolve into The Captain, taking absolute responsibility for every swing of the sword."
    },
    {
        id: 4,
        name: "The Architect",
        tagline: "Brings blueprints, not complaints.",
        requiredSectionIds: [4],
        feedback: "Based on your results, you resonate most with The Architect. You refuse to report problems without simultaneously proposing a structured pathway out of them.",
        developmentPath: "Align your solutions with Driving by System. Don't just solve the current issue; fix the organizational code that caused it."
    },
    {
        id: 5,
        name: "The Glue",
        tagline: "Makes the whole greater than the sum.",
        requiredSectionIds: [5],
        feedback: "Based on your results, you resonate most with The Glue. You are the ultimate team player, sacrificing personal glory to ensure cross-functional synergy.",
        developmentPath: "Add Clarity of Communication to your collaborative spirit and become The Bridge, actively managing the flow of information between silos."
    },
    {
        id: 6,
        name: "The Scientist",
        tagline: "Fixes the system, not the blame.",
        requiredSectionIds: [6],
        feedback: "Based on your results, you resonate most with The Scientist. When errors occur, you relentlessly pursue the root cause instead of punishing the specific actor.",
        developmentPath: "Integrate Anticipation. A true Sentinel spots the systemic flaw before the first failure ever happens."
    },
    {
        id: 7,
        name: "The Translator",
        tagline: "Turns ambiguity into clarity.",
        requiredSectionIds: [7],
        feedback: "Based on your results, you resonate most with The Translator. You ensure 100% alignment through masterfully clear, disciplined communication and documentation.",
        developmentPath: "Focus on Building for the Team to deploy your communication skills as unifying organizational leverage."
    },
    {
        id: 8,
        name: "The Bedrock",
        tagline: "Sets the standard, silently.",
        requiredSectionIds: [8],
        feedback: "Based on your results, you resonate most with The Bedrock. Your self-discipline and baseline requirements for quality dictate the pace for those around you.",
        developmentPath: "Begin actively Succession Planning. You are the Bedrock; now build the Mentor Guardian structure upon it."
    },
    {
        id: 9,
        name: "The Gardener",
        tagline: "Grows leaders while they sleep.",
        requiredSectionIds: [9],
        feedback: "Based on your results, you resonate most with The Gardener. You understand that your primary output is not just work, but the capability of your team members.",
        developmentPath: "Ensure your growth mindsets are paired with ironclad Standards & Self-Discipline, so your proteges learn the correct habits."
    },
    {
        id: 10,
        name: "The Chameleon",
        tagline: "Adapts faster than the wind changes.",
        requiredSectionIds: [10],
        feedback: "Based on your results, you resonate most with The Chameleon. You display remarkable agility, rapidly assimilating feedback and pivoting when the market demands it.",
        developmentPath: "Share your adaptations via Clarity of Communication. Evolve into The Sage by ensuring your team adapts just as fast as you do."
    }
];

export function calculateArchetype(scores: Record<number, number[]>): Archetype {
    // 1. Calculate average scores per section
    const sectionAverages: Record<number, number> = {};
    Object.keys(scores).forEach((key) => {
        const sectionId = parseInt(key, 10);
        const s = scores[sectionId];
        sectionAverages[sectionId] = s.length > 0 ? s.reduce((a, b) => a + b, 0) / s.length : 0;
    });

    // 2. Determine which sections scored >= 4.0
    const strongSections = Object.entries(sectionAverages)
        .filter(([_, avg]) => avg >= 4.0)
        .map(([id, _]) => parseInt(id, 10));

    let matchedArchetypes = ARCHETYPES.filter(a =>
        a.requiredSectionIds.every(reqId => strongSections.includes(reqId))
    );

    if (matchedArchetypes.length === 0) {
        // Fallback if no sections >= 4.0
        return {
            id: 0,
            name: "The Developing Leader",
            tagline: "Building the foundation for future mastery.",
            requiredSectionIds: [],
            feedback: "Based on your results, you are in a phase of broad developmental growth. You are currently building baseline competencies across all foundational areas.",
            developmentPath: "Focus on establishing one 'towering strength' first. Choose one criteria—such as Outcome Ownership or Standards & Self-Discipline—and focus obsessively on mastering it over the next quarter."
        };
    }

    // Sort matched by:
    // 1. Most required sections matched
    // 2. Highest cumulative average score in those required sections
    matchedArchetypes.sort((a, b) => {
        if (b.requiredSectionIds.length !== a.requiredSectionIds.length) {
            return b.requiredSectionIds.length - a.requiredSectionIds.length;
        }
        const scoreA = a.requiredSectionIds.reduce((sum, id) => sum + sectionAverages[id], 0);
        const scoreB = b.requiredSectionIds.reduce((sum, id) => sum + sectionAverages[id], 0);
        return scoreB - scoreA;
    });

    return matchedArchetypes[0];
}
