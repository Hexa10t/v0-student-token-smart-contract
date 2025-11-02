import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { ArrowLeft, Search, Clock } from "lucide-react"

export default async function POSPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("users").select("*").eq("id", user.id).maybeSingle()

  if (!profile || profile.role !== "EMPLOYEE") {
    redirect("/dashboard")
  }

  // Get pending orders
  const { data: pendingOrders } = await supabase
    .from("orders")
    .select("*, students(full_name, student_code), users(full_name)")
    .eq("status", "PENDING")
    .order("created_at", { ascending: false })
    .limit(10)

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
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
              <h1 className="text-3xl font-bold text-gray-900">Punto de Venta</h1>
              <p className="text-gray-600">Sistema POS - Cafetería Escolar</p>
            </div>
          </div>
          <Button asChild variant="outline">
            <Link href="/api/auth/logout">Cerrar Sesión</Link>
          </Button>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Search Student */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Buscar Estudiante</CardTitle>
              <CardDescription>Ingresa código o nombre</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Código o nombre..." className="pl-10" />
                </div>
                <Button className="w-full bg-[#1976d2] hover:bg-[#1565c0]">Buscar</Button>
              </div>
            </CardContent>
          </Card>

          {/* Pending Orders */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Pedidos Pendientes</CardTitle>
                  <CardDescription>{pendingOrders?.length || 0} pedidos esperando</CardDescription>
                </div>
                <Button asChild variant="outline" size="sm">
                  <Link href="/pos/orders">Ver Todos</Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-[600px] overflow-y-auto">
                {pendingOrders?.map((order: any) => (
                  <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg bg-white">
                    <div className="flex-1">
                      <p className="font-semibold">{order.students?.full_name}</p>
                      <p className="text-sm text-muted-foreground">Código: {order.students?.student_code}</p>
                      <p className="text-sm text-muted-foreground">Padre: {order.users?.full_name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Clock className="w-3 h-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          {new Date(order.created_at).toLocaleString("es-MX")}
                        </span>
                      </div>
                    </div>
                    <div className="text-right space-y-2">
                      <p className="text-lg font-bold text-primary">${order.total_amount}</p>
                      <Button size="sm" className="bg-[#1976d2] hover:bg-[#1565c0]">
                        Despachar
                      </Button>
                    </div>
                  </div>
                ))}
                {!pendingOrders?.length && (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground">No hay pedidos pendientes</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
