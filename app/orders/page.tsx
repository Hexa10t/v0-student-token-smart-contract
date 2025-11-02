import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, Clock, CheckCircle, XCircle } from "lucide-react"

export default async function OrdersPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("users").select("*").eq("id", user.id).maybeSingle()

  if (!profile) {
    redirect("/dashboard")
  }

  // Get orders
  const { data: orders } = await supabase
    .from("orders")
    .select("*, students(full_name, student_code)")
    .eq("parent_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50)

  const statusConfig = {
    PENDING: { label: "Pendiente", icon: Clock, color: "text-orange-600" },
    COMPLETED: { label: "Completado", icon: CheckCircle, color: "text-green-600" },
    CANCELLED: { label: "Cancelado", icon: XCircle, color: "text-red-600" },
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button asChild variant="ghost" size="icon">
              <Link href="/dashboard">
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Mis Pedidos</h1>
              <p className="text-gray-600">Historial de pedidos realizados</p>
            </div>
          </div>
          <Button asChild variant="outline">
            <Link href="/api/auth/logout">Cerrar Sesión</Link>
          </Button>
        </div>

        {/* Orders List */}
        <div className="space-y-4">
          {orders?.map((order: any) => {
            const status = statusConfig[order.status as keyof typeof statusConfig]
            const StatusIcon = status.icon

            return (
              <Card key={order.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{order.students?.full_name}</CardTitle>
                      <CardDescription>Código: {order.students?.student_code}</CardDescription>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-primary">${order.total_amount}</p>
                      <div className={`flex items-center gap-1 ${status.color}`}>
                        <StatusIcon className="w-4 h-4" />
                        <span className="text-sm font-medium">{status.label}</span>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    <span>{new Date(order.created_at).toLocaleString("es-MX")}</span>
                  </div>
                  {order.blockchain_tx_hash && (
                    <p className="text-xs text-muted-foreground mt-2">
                      TX: {order.blockchain_tx_hash.slice(0, 10)}...{order.blockchain_tx_hash.slice(-8)}
                    </p>
                  )}
                </CardContent>
              </Card>
            )
          })}

          {!orders?.length && (
            <Card>
              <CardHeader>
                <CardTitle>No tienes pedidos</CardTitle>
                <CardDescription>Aún no has realizado ningún pedido</CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild className="bg-primary hover:bg-primary/90">
                  <Link href="/menu">Ver Menú del Día</Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
