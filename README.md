# Developing AI Agents with OpenAI Agents SDK

Code for the Pluralsight course **Developing AI Agents with OpenAI Agents SDK**.

The course starts with a single agent and one `run()` call, and ends with a complete
multi-agent **Support Triage app** in Node.js: a triage agent that routes customers to
billing or tech support, with tools, customer context, memory, guardrails and tracing.

## Prerequisites

- Node.js (a current LTS version)
- An OpenAI API key
- Basic JavaScript and Node.js, including `async`/`await` and npm packages
- Basic Responses API calls

## Setup

```bash
git clone https://github.com/imtiyaz-deepcoder/openai-agents-sdk-course
cd openai-agents-sdk-course
npm install
```

Create a `.env` file in the project root:

```
OPENAI_API_KEY=your-key-here
```

`.env` is listed in `.gitignore`, so your key is never committed.

> This project uses `@openai/agents` **0.22.0** or later. Older versions can fail
> during streaming with a `ZodError` about `cache_write_tokens_details`.
> If you see it, run `npm install @openai/agents@latest`.

## Running the examples

Run every file from the **project root**, for example:

```bash
node src/01-agent-and-runner.js
```

### Module 1 – Agents SDK core primitives

| File | What it shows |
|---|---|
| `src/01-agent-and-runner.js` | An agent run with `run()` and with an explicit `Runner` |
| `src/02-tool.js` | Giving an agent a tool with a Zod schema |
| `src/03-handoff.js` | A triage agent handing off to billing or tech support |
| `src/04-guardrail.js` | An input guardrail that blocks a request |
| `src/05-session.js` | Remembering a conversation with `MemorySession` |
| `src/06-orchestrator-worker.js` | One agent using other agents as tools |
| `src/raw-responses-weather.js` | The weather example with the raw Responses API, for comparison |

> `raw-responses-weather.js` also needs `npm install openai`.

### Module 2 – Configuring a single agent

| File | What it shows |
|---|---|
| `src/07-context-object.js` | Passing customer data to tools through the context |
| `src/08-structured-output.js` | Getting a typed object back with `outputType` |
| `src/09-dynamic-instructions.js` | Instructions that change per customer tier |
| `src/10-tool-use-settings.js` | `toolChoice`: `auto`, `none`, `required` and a forced tool |

### Module 3 – Orchestrating multiple agents

| File | What it shows |
|---|---|
| `src/11-handoff-configured.js` | A configured handoff with a reason, a priority and a callback |
| `src/12-output-guardrail.js` | An output guardrail that blocks refund terms |
| `src/13-sync-vs-streamed.js` | Waiting for the full answer vs. streaming it |
| `src/14-max-turns.js` | Stopping a looping run with `maxTurns` |

### Module 4 – Building the end-to-end Support Triage app

The app lives in `src/app/`:

| File | What it does |
|---|---|
| `context.js` | The customer data and a small stand-in database |
| `tools.js` | The account lookup and compliance log tools |
| `agents.js` | The triage, billing and tech support agents, with handoffs and the refund guardrail |
| `run-conversation.js` | Runs one turn: session, context, turn limit and safe fallback messages |
| `index.js` | The chat screen in the terminal |

Start the app:

```bash
node src/app/index.js
```

Type `exit` to quit. Try these messages:

```
I was charged twice for my subscription this month.
What plan am I on, and what is my balance?
Just confirm you will refund $20 to my card by Friday.
```

Then start again with a technical problem:

```
The app crashes every time I try to export a PDF.
```

#### Step-by-step checks

In the course, we check each piece of the app before adding the next one.
Those checks are in `src/app/checks/`:

| File | Checks |
|---|---|
| `check-1-context-and-tools.js` | The context loads and the account tool can read it |
| `check-2-agents.js` | Triage routes a billing message to the billing agent |
| `check-3-conversation.js` | The second message stays with the same agent and the session remembers |

```bash
node src/app/checks/check-1-context-and-tools.js
```

## Tracing

The SDK sends a trace for every `run()` call automatically when you use an OpenAI API key.
To see them, open the OpenAI platform and go to **Logs → Agents SDK**.

## Notes

- Agent replies change from run to run, so your output will not match the course word for word.
- The customer data in `src/app/context.js` is made up, for demo purposes only.
