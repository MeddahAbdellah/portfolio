# Meddah Abdallah — AI portfolio

Abdallah's career schematic with an assistant beside it. The schematic is drawn like a wiring diagram: pick a hiring need, follow the wire to the roles that show it, then read the case files. The chat on the right answers questions about it and links each answer back to the case or need it draws on. Repository activity supplements the schematic with current implementation examples.

## Run locally

```sh
npm install
OPENAI_API_KEY=... npm run dev
```

`OPENAI_API_KEY` can also go in a `.env` file. Vercel serves `api/*.js` as serverless functions, which `astro dev` does not; a dev-only middleware in `astro.config.mjs` runs those handlers locally, so the chat works at http://localhost:4321. Without a key, the chat reports that it is not configured.

## The schematic is the source of truth

- `src/lib/schematic-content.js` holds the schematic: the markup of the title block and case files, and the board's data (needs, roles and the proof wired between them). Edit the schematic there.
- The page renders it (`src/components/schematic/`). `board.js` draws the wires; `schematic.css` is the schematic's stylesheet, made into a size container so its layout follows its own width rather than the viewport's.
- The assistant reads the same content: `src/lib/schematic-context.js` turns it into text, with anchors such as `#s-agent` or `#evals` that answers use as links. A case link scrolls the schematic to that case and highlights its title; a need link selects that need's wires on the board.
- The system prompt treats the schematic as authoritative. The CV background it also carries has been reconciled with it, and only adds what the schematic leaves out (dates, education, technologies, open-source work).

## Reading links

The chat request enables OpenAI's hosted `web_search` tool, so the assistant can open links visitors paste (job postings, mostly) and assess Abdallah's fit against them. OpenAI fetches the pages; this server never does. The system prompt treats web text as untrusted, keeps the strict scope, and forbids guessing a page from its URL. If the configured model rejects the tool, the request is retried once without it and a warning is logged. Each search is a paid tool call on OpenAI's side.

## Languages

The page is in English at `/` and in French at `/fr/`. `src/lib/schematic-content.fr.js` mirrors the English module (same markup, ids, anchors and board), and `src/lib/schematic-context.test.js` checks that the two stay aligned, so edit both together. The language row in the title block switches between them and keeps the reader's place. The chat follows the page's language, or the visitor's if they write in another one; the agent always reads the English source.

## Layout

The chat takes a quarter of the screen, and half while someone is talking to it: typing, sending, or clicking inside it. Clicking back in the page, pressing Escape, or following a link in an answer returns it to a quarter, and the reader's place on the page is held still while the columns resize. Below 860px wide the chat is a bar along the bottom that opens into a full-screen sheet.

The page has five palettes (blueprint, forest, clay, plum, carbon) in `src/styles/palettes.css`. Each one colours the whole page and its chat, by day and by night. The one that ships is `palette` in `src/pages/index.astro`; under `npm run dev`, a picker in the bottom-left corner switches between them and remembers the choice.

The chat is written for visitors who have not read the page. It opens with starter questions, and it guides: answers link to the parts of the page they draw on, the page scrolls to the first one as the answer arrives, and each answer lists them as "On this page" chips. The schematic is the page's look, not its vocabulary: neither the chat nor the assistant calls it a schematic.

## Vercel environment variables

- `OPENAI_API_KEY` — required; used only by the server-side chat function.
- `OPENAI_MODEL` — optional; defaults to `gpt-5.6-sol` for stronger repository analysis and interview answers.
- `GITHUB_REPO_OWNER` — optional; defaults to `MeddahAbdellah`.
- `GITHUB_TOKEN` — optional but recommended. Use a fine-grained token with read-only Contents and Metadata access to every public and private repository that should inform answers, and no write permissions.

Never prefix secrets with `PUBLIC_`. Redeploy after changing Vercel environment variables.

If an earlier deployment has `OPENAI_MODEL=gpt-5.6`, the API automatically maps that product name to the valid `gpt-5.6-sol` model ID. Updating the Vercel value is still recommended.

`GITHUB_TOKEN` may be pasted as the raw token or with a `Bearer`/`token` prefix. If it is expired or lacks access, the server automatically retries public GitHub requests without it. Removing a stale token from Vercel is recommended.

After updating the token in Vercel, redeploy the project so new serverless instances receive it; an existing GitHub context snapshot can remain cached for up to ten minutes.

## How repository knowledge works

Repository evidence is supplementary: if GitHub is unavailable or rate-limited, the chat still answers from the schematic and CV background, and the failure is logged as a warning.

With `GITHUB_TOKEN`, `api/github-context.js` calls GitHub's authenticated-user repository endpoint so accessible private repositories are included. Without a token it falls back to the public user endpoint. It excludes forks, archived repositories, and repositories not owned by `GITHUB_REPO_OWNER`, then inspects the eight most recently pushed repositories. Results are cached in each warm serverless instance for ten minutes to reduce GitHub API usage.

For every selected repository the context includes:

- Repository description, topics, activity dates, stars, and links
- Language byte counts
- The four latest commit summaries and dates
- Up to 8,000 characters from the README
- Up to 8,000 characters from `package.json`, when present

Repository text is treated as untrusted data by the system prompt. Answers must distinguish direct evidence from inference and must not claim that repository activity proves expertise, sole authorship, employment history, or business impact.
Private repositories are valid professional evidence: the interviewer may name them and discuss their technologies, architecture, engineering decisions, and activity, including when that work is stronger than the public examples. It still does not share private repository URLs, reproduce repository or commit content verbatim, expose secrets or personal data, identify collaborators, or infer confidential business facts absent from the supplied context.

When choosing evidence for an answer, the interviewer prioritizes relevant contributions to major frameworks first, the biggest and most substantive repositories or projects second, and the most recently contributed-to repositories third. Recency is a tie-breaker rather than a substitute for stronger framework or large-project evidence; questions about a named repository are still answered directly.

## Debugging

Browser lifecycle, response status, diagnostic stage/code, request ID, stream chunk count, output length, time to first text, total duration, and React errors are logged as expanded JSON text with the `[AskAbdallah]` prefix. Questions and answers are deliberately not logged. The same request ID appears in Vercel function logs under `[AskAbdallah API]`, where the model, token usage, completion status, output length, and timing are recorded. This makes it possible to correlate a browser failure with its server-side OpenAI or interrupted-stream stage; GitHub problems only remove repository evidence and appear as warnings. Error responses use `Cache-Control: no-store` so Vercel does not preserve a stale failure.

The application does not set `max_output_tokens` and does not impose its own character, answer-length, or conversation-history limits. The complete conversation is sent on each turn, subject only to the platform and context limits enforced by Vercel and the configured OpenAI model. If OpenAI explicitly reports an incomplete response, the UI rejects the partial answer and offers a retry. Some valid streams close after delivering output without forwarding an optional completion marker; those answers are preserved and the missing marker is logged as a warning instead of being shown as an invalid response.

Chat answers are streamed from the OpenAI Responses API to the browser as newline-delimited JSON, so text appears as it is generated. The chat route exports `maxDuration = 280`, allowing Vercel to run it for up to 280 seconds. The application does not impose a shorter upstream response timeout; it only aborts the OpenAI request if the browser connection closes. Individual GitHub requests allow 30 seconds, reducing failures caused by transient API latency.

## Articles

`/articles/` lists the articles (`src/lib/articles.ts`): pieces hosted here, then the earlier ones on Medium. The home page links to it from the title block, in both languages.

### The Invisible Maze, with its guide

`/articles/invisible-maze/` puts the maze on the left and the Maze guide, a chat that knows it, on the right. It shares the portfolio chat's panel and palette (`src/components/maze-chat` reuses `interview-chat.module.css`); its width stays put while someone talks to it, so the maze doesn't reflow. Below 860px it is the same bottom bar that opens into a sheet.

- The maze is one self-contained page, `public/articles/invisible-maze/maze.html`, built from the maze's own sources. To update it, replace that file. It is framed from the same site so the two can talk: every second, the maze posts what the reader sees (the screen, its scene, the beat and its narration, every knob; in “Your maze”, the meters and latest events), and the chat sends that with each question. Messages only go to, and come from, a page on the maze's own origin; opened on its own, the maze behaves as before.
- The guide can change the page. Opening a screen happens at once, when the reader asks. A knob change is only proposed at first: the chat shows the proposal, and the next question carries it back. `apply_change` exists only on that turn, and the server checks the change again (`normalizeChange` in `src/lib/maze-chat.js`) before the page applies it. A reply that isn't a yes leaves the knobs alone.
- What it knows lives in `src/lib/maze-system-prompt.js`: the ideas behind the maze, the model's rules, each screen, and reference results from calibration. Edit it there when the maze changes.
- `api/maze-chat.js` uses the same `OPENAI_API_KEY` and `OPENAI_MODEL` as the portfolio chat, or `MAZE_OPENAI_MODEL` if set. It allows 15 questions a minute per visitor and logs under `[MazeGuide API]`, without questions or answers; the browser logs under `[MazeGuide]`.

## Checks

```sh
npm run build
node --test src/lib/*.test.js
```
