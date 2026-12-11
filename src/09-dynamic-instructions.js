import { Agent, run } from '@openai/agents';
import 'dotenv/config';

class CustomerContext {
    constructor(customerId, planTier) {
        this.customerId = customerId;
        this.planTier = planTier;
    }
}

function billingInstructions(runContext) {
    const { planTier, customerId } = runContext.context;
    if (planTier === 'Pro') {
        return `You are handling a Pro-tier customer (${customerId}).
            Pro customers get priority language: acknowledge the issue first,
            offer to escalate immediately if it is not resolved in this message,
            and never ask them to "wait a few business days."`;
    }
    return `You are handling a Free-tier customer (${customerId}).
        Be helpful and polite. Standard resolution times apply -
        it is fine to mention support SLAs.`;
}

const billingAgent = new Agent({
    name: 'Billing Agent',
    instructions: billingInstructions,
});

async function main() {
    const proResult = await run(billingAgent, 'My payment failed and I need this sorted today.', {
        context: new CustomerContext('CUST-4521', 'Pro'),
    });
    console.log('--- Pro customer ---');
    console.log(proResult.finalOutput);

    const freeResult = await run(billingAgent, 'My payment failed and I need this sorted today.', {
        context: new CustomerContext('CUST-9981', 'Free'),
    });
    console.log('--- Free customer ---');
    console.log(freeResult.finalOutput);
}

main().catch(console.error);