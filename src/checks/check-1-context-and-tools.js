// Check after Module 4, Clip 2: 
// does the context load, and can a tool read it?
// Run from the project root: 
// node src/app/checks/check-1-context-and-tools.js

import { Agent, run } from '@openai/agents';
import 'dotenv/config';
import { loadCustomerContext } from '../context.js';
import { getAccountSummary } from '../tools.js';

const testAgent = new Agent({
    name: 'Test Agent',
    instructions: 'Use get_account_summary to answer questions about the account.',
    tools: [getAccountSummary],
});

const context = loadCustomerContext('CUST-4521');
const result = await run(testAgent, 'What plan am I on, and what is my balance?', { context });
console.log(result.finalOutput);