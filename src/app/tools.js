import { tool } from '@openai/agents';
import { z } from 'zod';

const getAccountSummary = tool({
    name: 'get_account_summary',
    description: "Look up the current customer's plan tier and account balance",
    parameters: z.object({}),
    execute: async (_input, runContext) => {
        const { customerId, planTier, accountBalance } = runContext.context;
        return `Customer ${customerId} is on the ${planTier} plan with a balance of $${accountBalance}.`;
    },
});

const logComplianceCheck = tool({
    name: 'log_compliance_check',
    description: 'Log that a compliance check was performed on this billing conversation',
    parameters: z.object({}),
    execute: async () => 'Compliance check logged.',
});

export { getAccountSummary, logComplianceCheck };