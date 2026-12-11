import { Agent, run } from '@openai/agents';
import 'dotenv/config';

const billingAgent = new Agent({
    name: 'Billing Agent',
    instructions: 'Answer the billing question in two or three sentences.',
});

async function runSync() {
    console.log('--- sync run() ---');
    const result = await run(billingAgent, 'Why was I charged twice this month?');
    // Nothing prints until the WHOLE answer is ready.
    console.log(result.finalOutput);
}

async function runStreamed() {
    console.log('--- streamed run() ---');
    const streamResult = await run(billingAgent, 'Why was I charged twice this month?', {
        stream: true,
    });

    // Text prints as it arrives, token by token, instead of all at once.
    streamResult.toTextStream({ compatibleWithNodeStreams: true }).pipe(process.stdout);

    await streamResult.completed;
    console.log('\n(streaming complete)');
}

async function main() {
    await runSync();
    await runStreamed();
}

main().catch(console.error);