import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { UtensilsCrossed, Wallet, History, ShieldCheck } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-primary rounded-full mb-6">
            <UtensilsCrossed className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4">Sistema de Cafetería Escolar</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
            Gestiona los alimentos de tus hijos de forma segura con tecnología blockchain descentralizada
          </p>
          <div className="flex gap-4 justify-center">
            <Button asChild size="lg" className="bg-primary hover:bg-primary-dark">
              <Link href="/auth/login">Iniciar Sesión</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/auth/sign-up">Registrarse</Link>
            </Button>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card>
            <CardHeader>
              <UtensilsCrossed className="w-8 h-8 text-primary mb-2" />
              <CardTitle>Menú Diario</CardTitle>
              <CardDescription>Selecciona los alimentos para tus hijos cada día</CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Wallet className="w-8 h-8 text-secondary mb-2" />
              <CardTitle>Saldo Digital</CardTitle>
              <CardDescription>Recarga y consulta el saldo en tiempo real</CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <History className="w-8 h-8 text-pos-primary mb-2" />
              <CardTitle>Historial</CardTitle>
              <CardDescription>Revisa todos los consumos y transacciones</CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <ShieldCheck className="w-8 h-8 text-primary mb-2" />
              <CardTitle>Blockchain</CardTitle>
              <CardDescription>Seguridad y transparencia garantizada</CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* How it works */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-3xl font-bold text-center mb-8">¿Cómo Funciona?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                1
              </div>
              <h3 className="font-semibold text-lg mb-2">Registra a tus hijos</h3>
              <p className="text-gray-600">Crea perfiles para cada uno de tus hijos con su información básica</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-secondary text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                2
              </div>
              <h3 className="font-semibold text-lg mb-2">Recarga saldo</h3>
              <p className="text-gray-600">Deposita fondos de forma segura usando tokens MXNB</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-pos-primary text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                3
              </div>
              <h3 className="font-semibold text-lg mb-2">Selecciona alimentos</h3>
              <p className="text-gray-600">Elige del menú diario y confirma los pedidos para tus hijos</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
