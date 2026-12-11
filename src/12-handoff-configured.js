import { Agent, handoff, run } from '@openai/agents';
import { RECOMMENDED_PROMPT_PREFIX } from '@openai/agents-core/extensions';
import 'dotenv/config';
import { z } from 'zod';

const billingAgent = new Agent({
    name: 'Billing Agent',
    instructions: `${RECOMMENDED_PROMPT_PREFIX}
You handle billing questions. Be precise and brief.`,
});

const techSupportAgent = new Agent({
    name: 'Tech Support Agent',
    instructions: `${RECOMMENDED_PROMPT_PREFIX}
You handle technical issues. Be precise and brief.`,
});

const billingHandoff = handoff(billingAgent, {
    toolNameOverride: 'escalate_to_billing',
    toolDescriptionOverride:
        'Escalate this conversation to the billing specialist. Provide a short reason and a priority.',
    inputType: z.object({
        reason: z.string(),
        priority: z.enum(['low', 'medium', 'high']),
    }),
    onHandoff: (runContext, input) => {
        console.log(`[handoff fired] reason: "${input.reason}", priority: ${input.priority}`);
    },
});

const techHandoff = handoff(techSupportAgent, {
    toolNameOverride: 'escalate_to_tech_support',
    toolDescriptionOverride:
        'Escalate this conversation to tech support. Provide a short reason and a priority.',
    inputType: z.object({
        reason: z.string(),
        priority: z.enum(['low', 'medium', 'high']),
    }),
    onHandoff: (runContext, input) => {
        console.log(`[handoff fired] reason: "${input.reason}", priority: ${input.priority}`);
    },
});

const triageAgent = new Agent({
    name: 'Triage Agent',
    instructions:
        'Read the request and hand off to the right specialist, giving a short reason and priority. ' +
        'Do not attempt to answer billing or tech questions yourself.',
    handoffs: [billingHandoff, techHandoff],
});

async function main() {
    const result = await run(
        triageAgent,
        "I've been charged twice for my subscription and need this fixed before my next billing cycle.",
    );
    console.log('Handled by:', result.lastAgent?.name);
    console.log(result.finalOutput);
}

main().catch(console.error);