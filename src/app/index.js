import { MemorySession } from '@openai/agents';
import 'dotenv/config';
import { stdin as input, stdout as output } from 'node:process';
import readline from 'node:readline/promises';
import { triageAgent } from './agents.js';
import { loadCustomerContext } from './context.js';
import { runConversationTurn } from './run-conversation.js';

async function main() {
    const context = loadCustomerContext('CUST-4521'); // Pro-tier customer
    const session = new MemorySession();
    const rl = readline.createInterface({ input, output });

    let currentAgent = triageAgent;
    console.log(`Chatting as ${context.name} (${context.planTier} plan). Type "exit" to quit.\n`);

    while (true) {
        const message = await rl.question('You: ');
        if (message.trim().toLowerCase() === 'exit') break;

        const turn = await runConversationTurn({
            agent: currentAgent,
            message,
            session,
            context,
        });

        console.log(`${turn.agentName}: ${turn.reply}\n`);
        currentAgent = turn.nextAgent;
    }

    rl.close();
}
main().catch(console.error);
