import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Users, UtensilsCrossed, Wallet, History, Settings } from "lucide-react"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect("/auth/login")
  }

  let { data: profile, error: profileError } = await supabase.from("users").select("*").eq("id", user.id).maybeSingle()

  if (!profile) {
    const fullName = user.user_metadata?.full_name || user.email?.split("@")[0] || "Usuario"
    const role = user.user_metadata?.role || "PARENT"

    const { data: newProfile, error: insertError } = await supabase
      .from("users")
      .insert({
        id: user.id,
        email: user.email!,
        full_name: fullName,
        role: role,
      })
      .select()
      .single()

    if (insertError) {
      console.error("[v0] Error creating profile:", insertError)
      return (
        <div className="min-h-screen bg-gradient-to-b from-red-50 to-white flex items-center justify-center">
          <Card className="max-w-md">
            <CardHeader>
              <CardTitle>Error al crear perfil</CardTitle>
              <CardDescription>
                No se pudo crear tu perfil de usuario. Por favor contacta al administrador.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">Error: {insertError.message}</p>
              <Button asChild className="w-full">
                <Link href="/api/auth/logout">Cerrar Sesión</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      )
    }

    profile = newProfile
  }

  // Get students if parent
  let students = []
  if (profile.role === "PARENT") {
    const { data } = await supabase.from("students").select("*").eq("parent_id", user.id).eq("is_active", true)
    students = data || []
  }

  // Get today's orders count
  const { count: ordersCount } = await supabase
    .from("orders")
    .select("*", { count: "exact", head: true })
    .eq(profile.role === "PARENT" ? "parent_id" : "status", profile.role === "PARENT" ? user.id : "PENDING")

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Bienvenido, {profile.full_name}</h1>
            <p className="text-gray-600">
              {profile.role === "PARENT" && "Panel de Padre de Familia"}
              {profile.role === "EMPLOYEE" && "Panel de Empleado - POS"}
              {profile.role === "ADMIN" && "Panel de Administrador"}
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/api/auth/logout">Cerrar Sesión</Link>
          </Button>
        </div>

        {/* Parent Dashboard */}
        {profile.role === "PARENT" && (
          <div className="space-y-6">
            {/* Quick Stats */}
            <div className="grid md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Mis Hijos</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{students.length}</div>
                  <p className="text-xs text-muted-foreground">Estudiantes registrados</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pedidos</CardTitle>
                  <UtensilsCrossed className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{ordersCount || 0}</div>
                  <p className="text-xs text-muted-foreground">Pedidos realizados</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Saldo Total</CardTitle>
                  <Wallet className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">$0.00</div>
                  <p className="text-xs text-muted-foreground">MXN disponibles</p>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Button asChild className="h-24 bg-primary hover:bg-primary/90 text-primary-foreground">
                <Link href="/students" className="flex flex-col items-center gap-2">
                  <Users className="w-6 h-6" />
                  <span>Mis Hijos</span>
                </Link>
              </Button>

              <Button asChild className="h-24 bg-secondary hover:bg-secondary/90 text-secondary-foreground">
                <Link href="/menu" className="flex flex-col items-center gap-2">
                  <UtensilsCrossed className="w-6 h-6" />
                  <span>Ver Menú</span>
                </Link>
              </Button>

              <Button asChild className="h-24 bg-[#1976d2] hover:bg-[#1565c0] text-white">
                <Link href="/orders" className="flex flex-col items-center gap-2">
                  <History className="w-6 h-6" />
                  <span>Mis Pedidos</span>
                </Link>
              </Button>

              <Button asChild variant="outline" className="h-24 bg-transparent">
                <Link href="/profile" className="flex flex-col items-center gap-2">
                  <Settings className="w-6 h-6" />
                  <span>Configuración</span>
                </Link>
              </Button>
            </div>

            {/* Students List */}
            {students.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Mis Hijos</CardTitle>
                  <CardDescription>Estudiantes registrados en tu cuenta</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {students.map((student: any) => (
                      <div key={student.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <p className="font-semibold">{student.full_name}</p>
                          <p className="text-sm text-muted-foreground">
                            Grado: {student.grade} • Código: {student.student_code}
                          </p>
                        </div>
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/students/${student.id}`}>Ver Detalles</Link>
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {students.length === 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>No tienes hijos registrados</CardTitle>
                  <CardDescription>Comienza registrando a tus hijos para poder hacer pedidos</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild className="bg-primary hover:bg-primary-dark">
                    <Link href="/students/new">Registrar Hijo</Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Employee/POS Dashboard */}
        {profile.role === "EMPLOYEE" && (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Button asChild className="h-32 bg-[#1976d2] hover:bg-[#1565c0] text-white text-lg">
                <Link href="/pos" className="flex flex-col items-center gap-3">
                  <UtensilsCrossed className="w-10 h-10" />
                  <span>Punto de Venta</span>
                </Link>
              </Button>

              <Button asChild className="h-32 bg-transparent" variant="outline">
                <Link href="/pos/orders" className="flex flex-col items-center gap-3">
                  <History className="w-10 h-10" />
                  <span>Ver Pedidos</span>
                </Link>
              </Button>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Pedidos Pendientes</CardTitle>
                <CardDescription>{ordersCount || 0} pedidos esperando ser despachados</CardDescription>
              </CardHeader>
            </Card>
          </div>
        )}

        {/* Admin Dashboard */}
        {profile.role === "ADMIN" && (
          <div className="space-y-6">
            <div className="grid md:grid-cols-3 gap-6">
              <Button asChild className="h-32 bg-primary hover:bg-primary/90 text-primary-foreground">
                <Link href="/admin/menus" className="flex flex-col items-center gap-3">
                  <UtensilsCrossed className="w-10 h-10" />
                  <span>Gestionar Menús</span>
                </Link>
              </Button>

              <Button asChild className="h-32 bg-secondary hover:bg-secondary/90 text-secondary-foreground">
                <Link href="/admin/users" className="flex flex-col items-center gap-3">
                  <Users className="w-10 h-10" />
                  <span>Usuarios</span>
                </Link>
              </Button>

              <Button asChild className="h-32 bg-[#1976d2] hover:bg-[#1565c0] text-white">
                <Link href="/admin/reports" className="flex flex-col items-center gap-3">
                  <History className="w-10 h-10" />
                  <span>Reportes</span>
                </Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
