import { getComputersData } from "@/lib/actions/computers"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Computer } from "lucide-react"

export default async function ComputersPage() {
  const { computers, error } = await getComputersData()

  const statusColors: Record<string, string> = {
    AVAILABLE: 'bg-green-100 text-green-800',
    IN_USE: 'bg-blue-100 text-blue-800',
    RESERVED: 'bg-yellow-100 text-yellow-800',
    MAINTENANCE: 'bg-orange-100 text-orange-800',
    DISABLED: 'bg-gray-100 text-gray-800',
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Komputer</h2>
        <p className="text-muted-foreground mt-1">Monitor dan kelola billing komputer</p>
      </div>

      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <p className="text-sm text-red-600">Error: {error}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Status Komputer</CardTitle>
        </CardHeader>
        <CardContent>
          {computers.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Computer className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <p>Tidak ada komputer tersedia.</p>
              <p className="text-xs mt-2">Total hasil query: {computers.length}</p>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Ditemukan {computers.length} komputer
              </p>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {computers.map((comp) => (
                  <div key={comp.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-lg">{comp.name}</p>
                        <p className="text-sm text-muted-foreground">{comp.code}</p>
                      </div>
                      <Badge className={statusColors[comp.status] || 'bg-gray-100'}>
                        {comp.status}
                      </Badge>
                    </div>

                    <div className="pt-2 border-t text-sm text-muted-foreground">
                      Siap digunakan
                    </div>

                    <div className="text-sm">
                      <span className="text-muted-foreground">Tarif:</span>{' '}
                      <span className="font-medium">
                        Rp {Number(comp.hourly_rate).toLocaleString('id-ID')}/jam
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
