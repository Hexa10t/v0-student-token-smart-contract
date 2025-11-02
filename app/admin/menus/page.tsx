import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Plus, ArrowLeft } from "lucide-react"

export default async function AdminMenusPage() {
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

  // Get menu categories
  const { data: categories } = await supabase.from("menu_categories").select("*").order("name")

  // Get food items
  const { data: foodItems } = await supabase
    .from("food_items")
    .select("*, menu_categories(name)")
    .eq("is_available", true)
    .order("name")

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
              <h1 className="text-3xl font-bold text-gray-900">Gestión de Menús</h1>
              <p className="text-gray-600">Administra categorías y alimentos</p>
            </div>
          </div>
          <Button asChild variant="outline">
            <Link href="/api/auth/logout">Cerrar Sesión</Link>
          </Button>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Categories */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Categorías</CardTitle>
                  <CardDescription>{categories?.length || 0} categorías registradas</CardDescription>
                </div>
                <Button size="sm" className="bg-primary hover:bg-primary/90">
                  <Plus className="w-4 h-4 mr-2" />
                  Nueva Categoría
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {categories?.map((category: any) => (
                  <div key={category.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{category.name}</p>
                      <p className="text-sm text-muted-foreground">{category.description}</p>
                    </div>
                  </div>
                ))}
                {!categories?.length && (
                  <p className="text-center text-muted-foreground py-8">No hay categorías registradas</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Food Items */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Alimentos</CardTitle>
                  <CardDescription>{foodItems?.length || 0} alimentos disponibles</CardDescription>
                </div>
                <Button size="sm" className="bg-secondary hover:bg-secondary/90">
                  <Plus className="w-4 h-4 mr-2" />
                  Nuevo Alimento
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {foodItems?.map((item: any) => (
                  <div key={item.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-muted-foreground">{item.menu_categories?.name}</p>
                    </div>
                    <p className="font-bold text-primary">${item.price}</p>
                  </div>
                ))}
                {!foodItems?.length && (
                  <p className="text-center text-muted-foreground py-8">No hay alimentos registrados</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
