import { Agent, handoff, run } from '@openai/agents';
import { RECOMMENDED_PROMPT_PREFIX } from '@openai/agents-core/extensions';
import { z } from 'zod';
import { getAccountSummary, logComplianceCheck } from './tools.js';

// --- Billing Agent -----------------------------------------------------
function billingInstructions(runContext) {
    const { planTier, name } = runContext.context;
    if (planTier === 'Pro') {
        return `${RECOMMENDED_PROMPT_PREFIX}
You are handling a Pro-tier customer named ${name}.
Acknowledge the issue first, and offer to have a person from our billing team look at it straight away if it is not resolved.
Never mention "a few business days".
Do not promise a refund amount or date - say a person from our billing team will review it and follow up.`;
    }
    return `${RECOMMENDED_PROMPT_PREFIX}
You are handling a Free-tier customer named ${name}.
Be helpful and polite. Standard resolution times apply.
Do not promise a refund amount or date - say a person from our billing team will review it and follow up.`;
}

// A small agent whose only job is to check the billing reply.
const refundTermsCheck = new Agent({
    name: 'Refund Terms Checker',
    instructions:
        `Decide if the given text tells the customer a refund amount or a refund. Timeframe such as "$20 back", "within 5-10 business days" or "by Friday". 
        This counts even if it is softened with words like "typically" or "may". 
        A reply that only says a specialist will review the case is fine.`,
    outputType: z.object({
        mentionsRefundTerms: z.boolean(),
        reasoning: z.string(),
    }),
});

const billingAgent = new Agent({
    name: 'Billing Agent',
    instructions: billingInstructions,
    tools: [getAccountSummary, logComplianceCheck],
    outputGuardrails: [
        {
            name: 'block_refund_terms',
            execute: async ({ agentOutput }) => {
                const checkResult = await run(refundTermsCheck, agentOutput);
                const { mentionsRefundTerms, reasoning } = checkResult.finalOutput;
                return { tripwireTriggered: mentionsRefundTerms, outputInfo: { reasoning } };
            },
        },
    ],
});

// --- Tech Support Agent --------------------------------------------------

const techSupportAgent = new Agent({
    name: 'Tech Support Agent',
    instructions: `${RECOMMENDED_PROMPT_PREFIX}
You are the tech support agent, and the customer is already talking to you.
Help them directly: ask for the details you need, such as the app version, device and exact steps,
and suggest what they can try. Never say you are connecting or transferring them to anyone.`,
});

// --- Triage Agent ----------------------------------------------------------
const HandoffMetadata = z.object({
    reason: z.string(),
    priority: z.enum(['low', 'medium', 'high']),
});

const billingHandoff = handoff(billingAgent, {
    toolNameOverride: 'escalate_to_billing',
    toolDescriptionOverride:
        'Escalate to the billing specialist for charges, invoices, refunds and payment methods. ' +
        'Give a short reason and a priority.',
    inputType: HandoffMetadata,
    onHandoff: (runContext, input) => {
        console.log(`[triage -> billing] reason: "${input.reason}", priority: ${input.priority}`);
    },
});

const techHandoff = handoff(techSupportAgent, {
    toolNameOverride: 'escalate_to_tech_support',
    toolDescriptionOverride:
        'Escalate to tech support for bugs, errors, crashes and how-to questions. ' +
        'Give a short reason and a priority.',
    inputType: HandoffMetadata,
    onHandoff: (runContext, input) => {
        console.log(`[triage -> tech] reason: "${input.reason}", priority: ${input.priority}`);
    },
});

const triageAgent = new Agent({
    name: 'Triage Agent',
    instructions:
        'Read the customer message and hand off to the right specialist, giving a ' +
        'short reason and a priority. Do not answer billing or tech questions yourself.',
    handoffs: [billingHandoff, techHandoff],
});

export { billingAgent, techSupportAgent, triageAgent };