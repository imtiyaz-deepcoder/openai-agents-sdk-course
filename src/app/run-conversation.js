/*
    - remembers which agent the customer ended up with, so the next
     message goes straight to that agent instead of back to triage
    - turns a guardrail trip or a stuck run into a safe message for the customer
*/

import { MaxTurnsExceededError, OutputGuardrailTripwireTriggered, run }
    from '@openai/agents';

async function runConversationTurn({ agent, message, session, context }) {
    try {
        const result = await run(agent, message, {
            session,
            context,
            maxTurns: 6,
        });
        return {
            agentName: result.lastAgent?.name ?? agent.name,
            nextAgent: result.lastAgent ?? agent,
            reply: result.finalOutput,
        };
    }
    catch (error) {
        if (error instanceof OutputGuardrailTripwireTriggered) {
            return {
                agentName: agent.name,
                nextAgent: agent,
                reply: 'A person from our billing team needs to review this before I can confirm any details. They will follow up with you shortly.',
            };
        }
        if (error instanceof MaxTurnsExceededError) {
            return {
                agentName: agent.name,
                nextAgent: agent,
                reply: 'This is taking longer than expected. Let me connect you with a person from our team.',
            };
        }
        throw error;
    }
}

export { runConversationTurn };