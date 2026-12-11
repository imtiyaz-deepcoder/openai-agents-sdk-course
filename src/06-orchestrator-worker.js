import { Agent, run } from '@openai/agents';
import 'dotenv/config';

const spanishTranslator = new Agent({
    name: 'Spanish Translator',
    instructions: 'Translate the given text to Spanish. Reply with only the translation.',
});

const frenchTranslator = new Agent({
    name: 'French Translator',
    instructions: 'Translate the given text to French. Reply with only the translation.',
});

const orchestrator = new Agent({
    name: 'Translation Orchestrator',
    instructions:
        'You manage translation requests. For each language the user asks for, ' +
        'call the matching translation tool, then present all translations together ' +
        'labelled by language.',
    tools: [
        spanishTranslator.asTool({
            toolName: 'translate_to_spanish',
            toolDescription: 'Translate text to Spanish',
        }),
        frenchTranslator.asTool({
            toolName: 'translate_to_french',
            toolDescription: 'Translate text to French',
        }),
    ],
});

async function main() {
    const result = await run(
        orchestrator,
        'Translate "Good morning, how are you?" into Spanish and French.',
    );
    console.log(result.finalOutput);
}

main().catch(console.error);