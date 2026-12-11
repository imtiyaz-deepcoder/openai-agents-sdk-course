import { Agent, run, RunToolCallItem, tool } from '@openai/agents';
import 'dotenv/config';
import { z } from 'zod';

const getSubscriptionStatus = tool({
    name: 'get_subscription_status',
    description: "Check the current customer's subscription status",
    parameters: z.object({}),
    execute: async () => 'Subscription is active on the Pro plan. Next renewal: 1 December.',
});

const logComplianceCheck = tool({
    name: 'log_compliance_check',
    description: 'Log that a compliance check was performed on this billing conversation',
    parameters: z.object({}),
    execute: async () => 'Compliance check logged.',
});

function describeToolCalls(result) {
    const toolCalls = result.newItems.filter((item) => item instanceof RunToolCallItem);
    return toolCalls.length > 0
        ? `tool(s) called: ${toolCalls.map((c) => c.rawItem?.name ?? 'unknown').join(', ')}`
        : 'no tool called';
}

async function runWithToolChoice(toolChoice, message) {
    const agent = new Agent({
        name: 'Billing Agent',
        instructions: 'Answer the billing question briefly.',
        tools: [getSubscriptionStatus, logComplianceCheck],
        modelSettings: { toolChoice },
    });

    const result = await run(agent, message);
    console.log(`--- toolChoice: ${toolChoice} ---`);
    console.log(describeToolCalls(result));
    console.log(result.finalOutput);
    console.log();
}

async function main() {
    const message = 'Can you just confirm my subscription is active?';

    await runWithToolChoice('auto', message);
    await runWithToolChoice('none', message);
    await runWithToolChoice('required', message);
    await runWithToolChoice('log_compliance_check', message);
}

main().catch(console.error);