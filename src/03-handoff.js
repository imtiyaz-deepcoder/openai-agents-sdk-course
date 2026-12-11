import { Agent, run } from '@openai/agents';
import 'dotenv/config';

const billingAgent = new Agent({
    name: 'Billing Agent',
    instructions:
        'You handle billing questions - invoices, refunds, payment methods. Be precise and brief.',
});
const techSupportAgent = new Agent({
    name: 'Tech Support Agent',
    instructions:
        'You handle technical issues - bugs, errors, how something works. Be precise and brief.',
});
const triageAgent = new Agent({
    name: 'Triage Agent',
    instructions:
        'Read the user request and hand off to the right specialist agent. ' +
        'Do not attempt to answer billing or tech questions yourself.',
    handoffs: [billingAgent, techSupportAgent],
});

async function main() {
    const billingResult = await run(
        triageAgent,
        'I was charged twice for my subscription this month.',
    );
    console.log('--- billing request ---');
    console.log('Handled by:', billingResult.lastAgent?.name);
    console.log(billingResult.finalOutput);

    const techResult = await run(
        triageAgent,
        'The app crashes every time I try to export a PDF.',
    );
    console.log('--- tech request ---');
    console.log('Handled by:', techResult.lastAgent?.name);
    console.log(techResult.finalOutput);
}

main().catch(console.error);