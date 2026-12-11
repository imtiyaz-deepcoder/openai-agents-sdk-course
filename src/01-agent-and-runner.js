import { Agent, run, Runner } from '@openai/agents';
import 'dotenv/config';

const historyTutor = new Agent({
    name: 'History Tutor',
    instructions:
        'You are a friendly history tutor. Keep answers short - two or three sentences.',
});

async function withHelperFunction() {
    // run() is a shortcut - it creates a default Runner internally and calls it.
    const result = await run(historyTutor, 'Who built the Taj Mahal, and why?');
    console.log('--- using run() helper ---');
    console.log(result.finalOutput);
}

async function withExplicitRunner() {
    const runner = new Runner({
        model: 'gpt-5.1',
    });

    const result = await runner.run(
        historyTutor,
        'Who built the Taj Mahal, and why?',
    );
    console.log('--- using Runner class directly ---');
    console.log(result.finalOutput);
}