import { Agent, run, tool } from '@openai/agents';
import 'dotenv/config';
import { z } from 'zod';

class CustomerContext {
    constructor(customerId, planTier, accountBalance) {
        this.customerId = customerId;
        this.planTier = planTier;
        this.accountBalance = accountBalance;
    }
}

const getAccountSummary = tool({
    name: 'get_account_summary',
    description: "Look up the current customer's plan tier and account balance",
    parameters: z.object({}),
    execute: async (_input, runContext) => {
        const { customerId, planTier, accountBalance } = runContext.context;
        return `Customer ${customerId} is on the ${planTier} plan with a balance of $${accountBalance}.`;
    },
});

const billingAgent = new Agent({
    name: 'Billing Agent',
    instructions:
        'You handle billing questions. Use get_account_summary to check the ' +
        "customer's plan and balance before answering anything about their account.",
    tools: [getAccountSummary],
});

async function main() {
    // In a real app this would come from your auth/session layer, not be hardcoded.
    const context = new CustomerContext('CUST-4521', 'Pro', 42.5);

    const result = await run(billingAgent, 'Why is there still a balance on my account?', {
        context,
    });
    console.log(result.finalOutput);
}

main().catch(console.error);