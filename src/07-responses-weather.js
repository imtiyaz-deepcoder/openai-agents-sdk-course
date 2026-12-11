import 'dotenv/config';
import OpenAI from 'openai';

const client = new OpenAI();

function getWeather(city) {
    const fakeReadings = {
        'London': '58F, overcast, light drizzle',
        'New York': '72F, partly cloudy',
    };
    return fakeReadings[city] ?? 'No data';
}

const tools = [{
    type: 'function',
    name: 'get_weather',
    description: 'Get the current weather for a city',
    parameters: {
        type: 'object',
        properties: { city: { type: 'string' } },
        required: ['city'],
        additionalProperties: false,
    },
    strict: true,
}];

// 1. Ask the model
const first = await client.responses.create({
    model: 'gpt-5.1',
    input: "What's the weather in London right now?",
    tools,
});

// 2. The model asks for our tool - we run it ourselves
const call = first.output.find((item) => item.type === 'function_call');
const { city } = JSON.parse(call.arguments);
const weather = getWeather(city);

// 3. Send the result back and get the final answer
const second = await client.responses.create({
    model: 'gpt-5.1',
    previous_response_id: first.id,
    input: [{ type: 'function_call_output', call_id: call.call_id, output: weather }],
    tools,
});

console.log(second.output_text);