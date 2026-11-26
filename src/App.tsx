import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom"
import { NotFound } from "@/components/common/NotFound"
import { RouteError } from "@/components/common/RouteError"
import { SiteLayout } from "@/components/site/SiteLayout"
import { Toaster } from "@/components/ui/sonner"
import { AboutPage } from "@/features/site/AboutPage"
import { EntriesPage } from "@/features/site/EntriesPage"
import { SearchPage } from "@/features/site/SearchPage"
import { TechPage } from "@/features/site/TechPage"

const router = createBrowserRouter([
  {
    element: <SiteLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <AboutPage /> },
      { path: "blog", element: <EntriesPage kind="blog" /> },
      { path: "notes", element: <EntriesPage kind="note" /> },
      { path: "tech", element: <TechPage /> },
      { path: "search", element: <SearchPage /> },
      // Markdown + syntax highlighting load only when an article is opened.
      { path: "read/:id", lazy: async () => ({ Component: (await import("@/features/site/ArticlePage")).ArticlePage }) },
      { path: "about", element: <Navigate to="/" replace /> },
      {
        path: "*",
        element: (
          <div className="devprep">
            <NotFound />
          </div>
        ),
      },
    ],
  },
  {
    // The admin bundle (editor, auth) is only downloaded when visiting /admin.
    path: "admin",
    errorElement: <RouteError />,
    lazy: async () => {
      const [{ AdminGate }, { AdminLayout }] = await Promise.all([
        import("@/features/admin/AdminGate"),
        import("@/features/admin/AdminLayout"),
      ])
      return {
        element: (
          <AdminGate>
            <AdminLayout />
          </AdminGate>
        ),
      }
    },
    children: [
      { index: true, lazy: async () => ({ Component: (await import("@/features/admin/AdminEntriesPage")).AdminEntriesPage }) },
      { path: "new", lazy: async () => ({ Component: (await import("@/features/admin/EntryFormPage")).NewEntryPage }) },
      { path: ":id/edit", lazy: async () => ({ Component: (await import("@/features/admin/EntryFormPage")).EditEntryPage }) },
    ],
  },
])

export function App() {
  return (
    <>
      <RouterProvider router={router} />
      <Toaster />
    </>
  )
}
