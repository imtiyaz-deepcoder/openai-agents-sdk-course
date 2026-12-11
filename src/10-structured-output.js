import { Agent, run } from '@openai/agents';
import 'dotenv/config';
import { z } from 'zod';

const TicketClassification = z.object({
    category: z.enum(['billing', 'technical', 'account', 'other']),
    urgency: z.enum(['low', 'medium', 'high']),
    summary: z.string(),
});

const triageClassifier = new Agent({
    name: 'Ticket Classifier',
    instructions:
        `Read the support ticket and classify it into the given structure.
         Urgency is high only if the customer cannot use the product at all   or is being charged incorrectly right now.`,
    outputType: TicketClassification,
});

async function main() {
    const ticket =
        "I've been charged twice for my subscription this month and I need " +
        'this fixed before my card gets charged again next week.';

    const result = await run(triageClassifier, ticket);

    // finalOutput here is a real object matching TicketClassification.
    console.log('category:', result.finalOutput.category);
    console.log('urgency:', result.finalOutput.urgency);
    console.log('summary:', result.finalOutput.summary);
}

main().catch(console.error);