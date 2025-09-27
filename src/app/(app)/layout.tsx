import type { ReactNode } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { SidebarInset } from "@/components/ui/sidebar"
import { AppHeader } from "@/components/app-header"

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <AppSidebar />
      <SidebarInset>
          <div className="flex flex-col h-screen">
              <AppHeader />
              <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
                  {children}
              </main>
          </div>
      </SidebarInset>
    </>
  )
}
