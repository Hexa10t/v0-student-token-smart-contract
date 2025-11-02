import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, UtensilsCrossed } from "lucide-react"

export default async function MenuPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Get today's menu
  const today = new Date().toISOString().split("T")[0]
  const { data: dailyMenu } = await supabase
    .from("daily_menu")
    .select("*, food_items(*, menu_categories(name))")
    .eq("menu_date", today)
    .eq("is_available", true)

  // Group by category
  const menuByCategory: Record<string, any[]> = {}
  dailyMenu?.forEach((item: any) => {
    const category = item.food_items?.menu_categories?.name || "Sin categoría"
    if (!menuByCategory[category]) {
      menuByCategory[category] = []
    }
    menuByCategory[category].push(item.food_items)
  })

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
              <h1 className="text-3xl font-bold text-gray-900">Menú del Día</h1>
              <p className="text-gray-600">
                {new Date().toLocaleDateString("es-MX", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>
          <Button asChild variant="outline">
            <Link href="/api/auth/logout">Cerrar Sesión</Link>
          </Button>
        </div>

        {/* Menu Categories */}
        <div className="space-y-8">
          {Object.entries(menuByCategory).map(([category, items]) => (
            <Card key={category}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UtensilsCrossed className="w-5 h-5" />
                  {category}
                </CardTitle>
                <CardDescription>{items.length} opciones disponibles</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {items.map((item: any) => (
                    <div key={item.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-semibold">{item.name}</h3>
                        <span className="text-lg font-bold text-primary">${item.price}</span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{item.description}</p>
                      {item.allergens && <p className="text-xs text-orange-600 mb-3">Alérgenos: {item.allergens}</p>}
                      <Button size="sm" className="w-full bg-secondary hover:bg-secondary/90">
                        Agregar al Pedido
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}

          {Object.keys(menuByCategory).length === 0 && (
            <Card>
              <CardHeader>
                <CardTitle>No hay menú disponible</CardTitle>
                <CardDescription>El menú del día aún no ha sido configurado</CardDescription>
              </CardHeader>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
