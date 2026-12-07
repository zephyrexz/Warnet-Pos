import { getAuthProfile } from "@/lib/auth-helpers"
import { getAdminComputers } from "@/lib/actions/computers"
import ComputersClient from "@/components/admin/computers-client"

export default async function ComputersPage() {
  const [profile, computers] = await Promise.all([
    getAuthProfile(),
    getAdminComputers()
  ])

  return <ComputersClient initialComputers={computers} userRole={profile.role} />
}
