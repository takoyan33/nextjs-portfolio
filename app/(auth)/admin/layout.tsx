import type { ReactNode } from "react"

import { AdminToast } from "@/components/admin/admin-toast"

const AdminLayout = ({ children }: { children: ReactNode }) => (
  <>
    {children}
    <AdminToast />
  </>
)

export default AdminLayout
