import { createBrowserRouter, RouterProvider, Navigate } from "react-router-dom";
import RootLayout from "./components/RootLayout";
import RoleSelection from "./components/RoleSelection";
import UserDashboard from "./components/UserDashboard";
import AuthorDashboard from "./components/AuthorDashboard";
import Home from "./components/Home";
import AllArticles from "./components/AllArticles";
import ArticleById from "./components/ArticleById";
import PostArticle from "./components/PostArticle";
import AuthorArticles from "./components/AuthorArticles";
import Analytics from "./components/Analytics";
import EditArticle from "./components/EditArticle";

function App() {
  const router = createBrowserRouter([
    {
      path: "",
      element: <RootLayout />,
      children: [
        { path: "/", element: <Home /> },
        { path: "role-selection", element: <RoleSelection /> },
        {
          path: "user-dashboard",
          element: <UserDashboard />,
          children: [
            { path: "all-articles", element: <AllArticles /> },
            { path: ":articleId", element: <ArticleById /> },
            { path: "", element: <Navigate to="all-articles" /> },
          ],
        },
        {
          path: "author-dashboard",
          element: <AuthorDashboard />,
          children: [
            { path: "articles", element: <AuthorArticles /> },
            { path: "article", element: <PostArticle /> },
            { path: "analytics", element: <Analytics /> },
            { path: "edit-article/:articleId", element: <EditArticle /> },
            { path: ":articleId", element: <ArticleById /> },
            { path: "", element: <Navigate to="articles" /> },
          ],
        },
      ],
    },
  ]);

  return <RouterProvider router={router} />;
}

export default App;
