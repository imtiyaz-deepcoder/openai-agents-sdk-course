import { Agent, InputGuardrailTripwireTriggered, run } from '@openai/agents';
import 'dotenv/config';
import { z } from 'zod';

// A small agent whose only job is to classify - not answer.
const offTopicCheck = new Agent({
    name: 'Off Topic Checker',
    instructions:
        'Decide if the message is asking for homework answers instead of a ' +
        'genuine question. Respond with structured output only.',
    outputType: z.object({
        isHomeworkRequest: z.boolean(),
        reasoning: z.string(),
    }),
});

const tutorAgent = new Agent({
    name: 'Tutor',
    instructions: 'Help the student understand concepts. Never just give final answers.',
    inputGuardrails: [
        {
            name: 'block_homework_dumping',
            runInParallel: false, // tutor waits until this check is done
            execute: async ({ input }) => {
                const checkResult = await run(offTopicCheck, input);
                const { isHomeworkRequest, reasoning } = checkResult.finalOutput;
                return {
                    tripwireTriggered: isHomeworkRequest,
                    outputInfo: { reasoning },
                };
            },
        },
    ],
});

async function main() {
    try {
        const result = await run(tutorAgent, 'Just give me the answer to question 7 on my worksheet.');
        console.log(result.finalOutput);
    } catch (error) {
        if (error instanceof InputGuardrailTripwireTriggered) {
            console.log('Guardrail tripped - request blocked before reaching the tutor agent.');
        } else {
            throw error;
        }
    }
}

main().catch(console.error);
