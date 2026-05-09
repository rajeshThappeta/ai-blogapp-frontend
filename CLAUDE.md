# Frontend — React 19 + Vite + Clerk

## Start

```bash
npm run dev   # Vite dev server, port 5173
```

## Key Patterns

### Getting the auth token for API calls

```js
const { getToken } = useAuth();
const token = await getToken();
const res = await axios.get("http://localhost:4000/user-api/articles", {
  headers: { Authorization: `Bearer ${token}` },
});
```

### Reading current user

```js
const { currentUser, setCurrentUser } = useContext(userContextObj);
// currentUser: { firstName, lastName, email, profileImageUrl, role }
```

Never call Clerk's `useUser()` to get role — role lives in MongoDB, not Clerk. Read it from context.

### Adding a new protected route (Author only)

1. Add the route in `App.jsx` under the `author-dashboard` children array
2. Create the component in `src/components/`
3. Add a nav link in `AuthorDashboard.jsx`

## Route Map

```
/                              Home (placeholder)
/role-selection                RoleSelection — first-time only
/user-dashboard
  /all-articles                AllArticles
  /:artilceId                  ArticleById        ← typo in param name, keep consistent
/author-dashboard
  /articles                    AuthorArticles
  /article                     PostArticle (create) ← AIAssistPanel lives inside this
  /:artilceId                  ArticleById
  /analytics                   Analytics (TO BUILD — non-AI, MongoDB aggregation)
```

## Context

`AuthorContext.jsx` exports `userContextObj`. Provider wraps the app in `main.jsx`.

State shape:
```js
{ firstName: "", lastName: "", email: "", profileImageUrl: "", role: "" }
```

localStorage key: derived from setState — verify in `AuthorContext.jsx` if adding new fields.

## Components to Build

### `AIAssistPanel.jsx` — AI Writing Assistant

- Used inside `PostArticle.jsx`
- Button: "Improve with AI" — visible only when the content field has text
- Calls `POST /author-api/ai/improve` with `{ content: currentDraft }`
- Streams SSE response using native `fetch` (not axios — axios doesn't support streams)
- Renders streamed text in a panel below the form; author can copy or dismiss

SSE streaming pattern:
```js
const response = await fetch("http://localhost:4000/author-api/ai/improve", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  },
  body: JSON.stringify({ content }),
});

const reader = response.body.getReader();
const decoder = new TextDecoder();
let done = false;
while (!done) {
  const { value, done: d } = await reader.read();
  done = d;
  const lines = decoder.decode(value).split("\n").filter(Boolean);
  for (const line of lines) {
    if (line.startsWith("data: ")) {
      const { text } = JSON.parse(line.slice(6));
      setSuggestion((prev) => prev + text);
    }
  }
}
```

State to manage: `suggestion` (string), `isImproving` (bool). Show spinner until first chunk arrives.

### `Analytics.jsx` — Author Analytics Dashboard (non-AI)

- Route: `/author-dashboard/analytics`
- Fetch `GET /author-api/analytics` on mount
- Render: stat cards (total articles, total comments, avg comments/article)
- Render: bar or pie chart of articles by category
- Library: `npm install recharts`
- Pattern: copy the fetch + loading + error pattern from `AuthorArticles.jsx`

## Dependencies

```json
"@clerk/clerk-react": "^5.59.6",
"react": "^19.2.0",
"react-router-dom": "^7.13.0",
"react-hook-form": "^7.71.1",
"tailwindcss": "^4.x",
"axios": "^1.13.4",
"react-icons": "^5.5.0"
```

Add for analytics: `npm install recharts`

## Styling Conventions

Tailwind CSS 4 with custom brand colors defined in `@theme` block (`index.css`):
- `text-royal-blue` / `bg-royal-blue` → `#002349`
- `text-app-blue` / `bg-app-blue` → `#96c2db`
- `text-cream` / `bg-cream` → `#fffdf2`
- `text-bright-red` / `bg-bright-red` → `#e7473c`

Custom component classes still live in `index.css` (`.custom-btn`, `.add-article-btn`, `.header`, `.link`, `.author-profile`, etc.) — use these directly in JSX when the styling is complex. Use Tailwind utilities for everything else.

## Environment

```
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
```

API base URL is hardcoded as `http://localhost:4000` in components. Extract to `VITE_API_BASE_URL` when deploying.
