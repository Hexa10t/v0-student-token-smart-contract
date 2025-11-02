import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, TrendingUp, Users, ShoppingCart, DollarSign } from "lucide-react"

export default async function AdminReportsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("users").select("*").eq("id", user.id).maybeSingle()

  if (!profile || profile.role !== "ADMIN") {
    redirect("/dashboard")
  }

  // Obtener estadísticas generales
  const { data: orders } = await supabase.from("orders").select("*, order_items(*)")

  const { data: students } = await supabase.from("students").select("*")

  const { data: transactions } = await supabase.from("transactions").select("*")

  // Calcular métricas
  const totalOrders = orders?.length || 0
  const totalStudents = students?.length || 0
  const totalRevenue = transactions?.reduce((sum, t) => sum + Number.parseFloat(t.amount || "0"), 0) || 0
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0

  // Pedidos por estado
  const pendingOrders = orders?.filter((o) => o.status === "PENDING").length || 0
  const completedOrders = orders?.filter((o) => o.status === "COMPLETED").length || 0
  const cancelledOrders = orders?.filter((o) => o.status === "CANCELLED").length || 0

  // Alimentos más vendidos
  const foodItemsCount: Record<string, number> = {}
  orders?.forEach((order) => {
    order.order_items?.forEach((item: any) => {
      foodItemsCount[item.food_item_id] = (foodItemsCount[item.food_item_id] || 0) + item.quantity
    })
  })

  const topFoodItems = Object.entries(foodItemsCount)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Reportes y Estadísticas</h1>
              <p className="text-sm text-muted-foreground">Análisis completo del sistema de cafetería</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Métricas principales */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ingresos Totales</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${totalRevenue.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">MXNB tokens</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Pedidos</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalOrders}</div>
              <p className="text-xs text-muted-foreground">
                {completedOrders} completados, {pendingOrders} pendientes
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Estudiantes Activos</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalStudents}</div>
              <p className="text-xs text-muted-foreground">Registrados en el sistema</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ticket Promedio</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${averageOrderValue.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">Por pedido</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Estado de pedidos */}
          <Card>
            <CardHeader>
              <CardTitle>Estado de Pedidos</CardTitle>
              <CardDescription>Distribución de pedidos por estado</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-yellow-500" />
                    <span className="text-sm">Pendientes</span>
                  </div>
                  <span className="text-sm font-medium">{pendingOrders}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-green-500" />
                    <span className="text-sm">Completados</span>
                  </div>
                  <span className="text-sm font-medium">{completedOrders}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-red-500" />
                    <span className="text-sm">Cancelados</span>
                  </div>
                  <span className="text-sm font-medium">{cancelledOrders}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Top alimentos */}
          <Card>
            <CardHeader>
              <CardTitle>Alimentos Más Vendidos</CardTitle>
              <CardDescription>Top 5 productos más populares</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topFoodItems.length > 0 ? (
                  topFoodItems.map(([foodId, count], index) => (
                    <div key={foodId} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-muted-foreground">#{index + 1}</span>
                        <span className="text-sm">ID: {foodId}</span>
                      </div>
                      <span className="text-sm font-medium">{count} unidades</span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No hay datos disponibles</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Transacciones recientes */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Transacciones Recientes</CardTitle>
              <CardDescription>Últimas 10 transacciones en blockchain</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {transactions && transactions.length > 0 ? (
                  <div className="rounded-md border">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b bg-muted/50">
                          <th className="p-2 text-left text-sm font-medium">Tipo</th>
                          <th className="p-2 text-left text-sm font-medium">Estudiante</th>
                          <th className="p-2 text-left text-sm font-medium">Monto</th>
                          <th className="p-2 text-left text-sm font-medium">Hash</th>
                          <th className="p-2 text-left text-sm font-medium">Fecha</th>
                        </tr>
                      </thead>
                      <tbody>
                        {transactions.slice(0, 10).map((tx) => (
                          <tr key={tx.id} className="border-b">
                            <td className="p-2 text-sm">
                              <span
                                className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                                  tx.transaction_type === "DEPOSIT"
                                    ? "bg-green-100 text-green-700"
                                    : "bg-blue-100 text-blue-700"
                                }`}
                              >
                                {tx.transaction_type}
                              </span>
                            </td>
                            <td className="p-2 text-sm">{tx.student_id}</td>
                            <td className="p-2 text-sm font-medium">${tx.amount}</td>
                            <td className="p-2 text-sm font-mono text-xs">{tx.transaction_hash?.slice(0, 10)}...</td>
                            <td className="p-2 text-sm text-muted-foreground">
                              {new Date(tx.created_at).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No hay transacciones registradas</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
