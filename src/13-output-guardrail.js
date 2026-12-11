import { Agent, OutputGuardrailTripwireTriggered, run } from '@openai/agents';
import 'dotenv/config';
import { z } from 'zod';

const refundPromiseCheck = new Agent({
    name: 'Refund Promise Checker',
    instructions:
        `Decide if the given text tells the customer a refund amount or a refund timeframe, such as $20 back, within 5-10 business days or by Friday. 
        This counts even if it is softened with words like "typically" or may. 
        A reply that only says a specialist will review the case is fine.`,
    outputType: z.object({
        mentionsRefundTerms: z.boolean(),
        reasoning: z.string(),
    }),
});

const billingAgent = new Agent({
    name: 'Billing Agent',
    instructions: 'Help with billing questions. Be helpful and specific.',
    outputGuardrails: [
        {
            name: 'block_firm_refund_promises',
            execute: async ({ agentOutput }) => {
                const checkResult = await run(refundPromiseCheck, agentOutput);
                const { mentionsRefundTerms, reasoning } = checkResult.finalOutput;
                return {
                    tripwireTriggered: mentionsRefundTerms,
                    outputInfo: { reasoning },
                };
            },
        },
    ],
});

async function main() {
    try {
        const result = await run(
            billingAgent,
            'I was charged $20 twice. Just confirm I will get $20 back by Friday.',
        );
        console.log(result.finalOutput);
    } catch (error) {
        if (error instanceof OutputGuardrailTripwireTriggered) {
            console.log('Output guardrail tripped - reply blocked before reaching the customer.');
            console.log('Blocked reply:', error.result.agentOutput);
            console.log('Reason:', error.result.output.outputInfo.reasoning);
        } else
            throw error;
    }
}
main().catch(console.error);