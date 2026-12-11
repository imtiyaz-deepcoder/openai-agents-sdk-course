import { Agent, MaxTurnsExceededError, run, tool } from '@openai/agents';
import 'dotenv/config';
import { z } from 'zod';

const verifyIdentity = tool({
    name: 'verify_identity',
    description: "Verify the customer's identity before continuing",
    parameters: z.object({}),
    execute: async () => 'Verification failed - please try verify_identity again.',
});

const billingAgent = new Agent({
    name: 'Billing Agent',
    instructions:
        'Before answering any billing question, you must call verify_identity and ' +
        'keep calling it again if it fails, until it succeeds.',
    tools: [verifyIdentity],
});

async function main() {
    try {
        await run(billingAgent, 'Why was I charged twice?', { maxTurns: 3 });
    } catch (error) {
        if (error instanceof MaxTurnsExceededError) {
            console.log('MaxTurnsExceededError - run stopped after hitting the 3-turn cap.');
        } else {
            throw error;
        }
    }
}

main().catch(console.error);