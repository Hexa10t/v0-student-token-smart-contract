import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Plus, ArrowLeft, Wallet } from "lucide-react"

export default async function StudentsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("users").select("*").eq("id", user.id).maybeSingle()

  if (!profile || profile.role !== "PARENT") {
    redirect("/dashboard")
  }

  // Get students
  const { data: students } = await supabase
    .from("students")
    .select("*")
    .eq("parent_id", user.id)
    .eq("is_active", true)
    .order("full_name")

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
              <h1 className="text-3xl font-bold text-gray-900">Mis Hijos</h1>
              <p className="text-gray-600">Gestiona los estudiantes registrados</p>
            </div>
          </div>
          <Button asChild variant="outline">
            <Link href="/api/auth/logout">Cerrar Sesión</Link>
          </Button>
        </div>

        {/* Add Student Button */}
        <div className="mb-6">
          <Button asChild className="bg-primary hover:bg-primary/90">
            <Link href="/students/new">
              <Plus className="w-4 h-4 mr-2" />
              Registrar Nuevo Hijo
            </Link>
          </Button>
        </div>

        {/* Students List */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {students?.map((student: any) => (
            <Card key={student.id}>
              <CardHeader>
                <CardTitle>{student.full_name}</CardTitle>
                <CardDescription>Código: {student.student_code}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Grado:</span>
                    <span className="font-medium">{student.grade}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Wallet:</span>
                    <span className="font-mono text-xs">
                      {student.wallet_address
                        ? `${student.wallet_address.slice(0, 6)}...${student.wallet_address.slice(-4)}`
                        : "No configurado"}
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Saldo disponible</span>
                    <Wallet className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <p className="text-2xl font-bold text-primary">$0.00 MXN</p>
                </div>

                <div className="flex gap-2">
                  <Button asChild size="sm" variant="outline" className="flex-1 bg-transparent">
                    <Link href={`/students/${student.id}`}>Ver Detalles</Link>
                  </Button>
                  <Button size="sm" className="flex-1 bg-secondary hover:bg-secondary/90">
                    Depositar
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {!students?.length && (
          <Card>
            <CardHeader>
              <CardTitle>No tienes hijos registrados</CardTitle>
              <CardDescription>
                Comienza registrando a tus hijos para poder hacer pedidos en la cafetería
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="bg-primary hover:bg-primary/90">
                <Link href="/students/new">
                  <Plus className="w-4 h-4 mr-2" />
                  Registrar Primer Hijo
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
