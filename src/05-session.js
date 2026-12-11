import { Agent, MemorySession, run } from '@openai/agents';
import 'dotenv/config';

const assistant = new Agent({
    name: 'Assistant',
    instructions: 'Be concise. Remember details the user shares earlier in the conversation.',
});

async function main() {
    const session = new MemorySession();

    const first = await run(assistant, 'My name is Imtiyaz, and I train developers for a living.', {
        session,
    });
    console.log('Turn 1:', first.finalOutput);

    // No need to repeat "my name is..." - the session already has it.
    const second = await run(assistant, 'What do I do for work?');
    console.log('Turn 2:', second.finalOutput);
}

main().catch(console.error);