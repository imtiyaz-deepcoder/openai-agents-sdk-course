// Check after Module 4, Clip 4: 
// does the second message stay with the same agent,
// and does the session remember the first message?
// Run from the project root: 
// node src/app/checks/check-3-conversation.js

import { MemorySession } from '@openai/agents';
import 'dotenv/config';
import { triageAgent } from '../agents.js';
import { loadCustomerContext } from '../context.js';
import { runConversationTurn } from '../run-conversation.js';

const context = loadCustomerContext('CUST-4521');
const session = new MemorySession();

// Turn 1 - starts with triage
const first = await runConversationTurn({
    agent: triageAgent,
    message: 'I was charged twice for my subscription this month.',
    session,
    context,
});
console.log(`${first.agentName}: ${first.reply}\n`);

// Turn 2 - goes straight to whichever agent handled turn 1
const second = await runConversationTurn({
    agent: first.nextAgent,
    message: 'And what is my current balance?',
    session,
    context,
});
console.log(`${second.agentName}: ${second.reply}`);
