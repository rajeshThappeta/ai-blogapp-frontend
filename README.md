# AI Blog App — Frontend

React 19 single-page application for an AI-powered blog platform. Supports social login (Google, GitHub, LinkedIn) via Clerk, role-based dashboards, AI-assisted article writing with live streaming, and an author analytics dashboard.

## Tech Stack

| Layer | Tech |
|---|---|
| Framework | React 19 + Vite 7 |
| Routing | React Router v7 |
| Styling | Tailwind CSS 4 |
| Auth | Clerk (`@clerk/clerk-react`) |
| HTTP | Axios (requests) + Fetch API (SSE streaming) |
| Forms | React Hook Form |
| Charts | Recharts |
| Icons | React Icons |

## Features

- **Social login** — Google, GitHub, LinkedIn OAuth via Clerk; no passwords stored
- **First-login role selection** — new users choose `USER` or `AUTHOR` on their first sign-in
- **User dashboard** — browse all published articles, read full articles, add comments
- **Author dashboard** — create, edit, soft-delete, and restore articles
- **AI Writing Assistant** — "Improve with AI" button streams an AI-edited draft in a side panel using SSE; author can accept, modify, or discard
- **Author Analytics** — stat cards (total articles, total comments, avg comments/article) and a bar chart of articles by category, powered by MongoDB aggregation

## Getting Started

### Prerequisites

- Node.js 20+
- Clerk account — [dashboard.clerk.com](https://dashboard.clerk.com) (enable Google, GitHub, LinkedIn social connections)
- Backend running — see [ai-blogapp-backend](https://github.com/rajeshThappeta/ai-blogapp-backend)

### Local Setup

```bash
git clone https://github.com/rajeshThappeta/ai-blogapp-frontend.git
cd ai-blogapp-frontend
npm install
cp .env.example .env   # fill in your Clerk publishable key
npm run dev            # Vite dev server, port 5173
```

### Environment Variables

```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
VITE_API_URL=http://localhost:4000
```

## Deployment (Vercel)

1. Push this repo to GitHub (already done)
2. Import the repo on [vercel.com](https://vercel.com)
3. Add environment variables in the Vercel dashboard:
   - `VITE_CLERK_PUBLISHABLE_KEY` — your Clerk publishable key
   - `VITE_API_URL` — your deployed backend URL (Render)
4. Vercel detects Vite automatically — no extra build config needed
5. Add your Vercel domain to Clerk's **Allowed origins** list

## Route Map

```
/                              Home (landing)
/role-selection                Role picker — first login only
/user-dashboard
  /all-articles                Browse all published articles
  /:articleId                  Article detail + comments
/author-dashboard
  /articles                    Author's article list (manage)
  /article                     Create new article (+ AI assist panel)
  /:articleId                  Article detail view
  /analytics                   Analytics dashboard (charts + stats)
```

## Project Structure

```
frontend/src/
├── main.jsx                   # ClerkProvider + AuthorContextProvider + Router
├── App.jsx                    # createBrowserRouter — all routes
├── config.js                  # API base URL from env
├── index.css                  # Tailwind + custom brand tokens + component classes
├── contexts/
│   └── AuthorContext.jsx      # currentUser state, localStorage sync
└── components/
    ├── Header.jsx             # Nav, sign-in/out, first-login redirect
    ├── RootLayout.jsx         # Header + <Outlet>
    ├── Home.jsx               # Landing page
    ├── RoleSelection.jsx      # First-login role picker
    ├── UserDashboard.jsx      # /user-dashboard shell
    ├── AuthorDashboard.jsx    # /author-dashboard shell + nav
    ├── AllArticles.jsx        # Article cards for users
    ├── ArticleById.jsx        # Article detail + comment form
    ├── PostArticle.jsx        # Create article form
    ├── EditArticle.jsx        # Edit article form
    ├── AuthorArticles.jsx     # Author's articles list with actions
    ├── AIAssistPanel.jsx      # Streaming AI writing assistant panel
    └── Analytics.jsx          # Author analytics dashboard
```

## Key Patterns

### Auth token for API calls

```js
const { getToken } = useAuth();
const token = await getToken();
const res = await axios.get(`${API_URL}/user-api/articles`, {
  headers: { Authorization: `Bearer ${token}` },
});
```

### SSE streaming (AI writing assistant)

```js
const response = await fetch(`${API_URL}/author-api/ai/improve`, {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
  body: JSON.stringify({ content }),
});
const reader = response.body.getReader();
const decoder = new TextDecoder();
// read chunks and parse `data: {"text": "..."}` lines
```

Axios is not used for the SSE endpoint because it doesn't support streaming responses natively.

### Reading current user

```js
const { currentUser } = useContext(userContextObj);
// { firstName, lastName, email, profileImageUrl, role }
```

Role lives in MongoDB — never read it from Clerk's `useUser()`.

## Brand Colors (Tailwind CSS 4)

Custom tokens defined in `index.css` under `@theme`:

| Token | Hex | Usage |
|---|---|---|
| `royal-blue` | `#002349` | Primary dark — headers, nav |
| `app-blue` | `#96c2db` | Accent — cards, highlights |
| `cream` | `#fffdf2` | Background |
| `bright-red` | `#e7473c` | Danger — delete buttons |
