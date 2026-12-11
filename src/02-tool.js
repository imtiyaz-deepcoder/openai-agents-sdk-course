import { Agent, run, tool } from '@openai/agents';
import 'dotenv/config';
import { z } from 'zod';

const getWeather = tool({
    name: 'get_weather',
    description: 'Get the current weather for a city',
    parameters: z.object({
        city: z.string().describe('The city to look up, e.g. London'),
    }),
    execute: async ({ city }) => {
        // sample data for a real weather API call
        const fakeReadings = {
            'London': '58F, overcast, light drizzle',
            'New York': '72F, partly cloudy',
        };
        return fakeReadings[city] ?? `No data for ${city}, assume 70F and clear.`;
    },
})

const weatherAgent = new Agent({
    name: 'Weather Assistant',
    instructions: 'Use the get_weather tool whenever asked about weather.',
    tools: [getWeather],
});

async function main() {
    const result = await run(weatherAgent, "What's the weather in London right now?");
    console.log(result.finalOutput);
}

main().catch(console.error);