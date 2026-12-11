// Check after Module 4, Clip 3: 
// does triage route a billing message to billing?
// Run from the project root: 
// node src/app/checks/check-2-agents.js

import { run } from '@openai/agents';
import 'dotenv/config';
import { triageAgent } from '../agents.js';
import { loadCustomerContext } from '../context.js';

const context = loadCustomerContext('CUST-4521');
const result = await run(triageAgent, 'I was charged twice for my subscription this month.', {
    context,
});

console.log('Handled by:', result.lastAgent?.name);
console.log(result.finalOutput);