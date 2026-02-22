import { useAuth } from "../contexts/AuthContext"
import { Clock, LogOut } from "lucide-react"
import { useNavigate } from "react-router-dom"

export default function Pendente() {
  const { signOut } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await signOut()
    navigate("/", { replace: true }) // replace garante que o histórico seja limpo
  }

  return (
    <div className="text-center">
      <div className="flex justify-center mb-6">
        <div className="bg-orange-100 p-4 rounded-full">
          <Clock className="h-10 w-10 text-orange-600" />
        </div>
      </div>

      <h3 className="text-xl font-semibold text-text-main mb-2">
        Acesso em Análise
      </h3>

      <p className="text-text-muted mb-8">
        Seu acesso está aguardando aprovação de um administrador. Você receberá
        uma notificação quando sua conta for ativada.
      </p>

      <button
        onClick={handleLogout}
        type="button"
        className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors cursor-pointer"
      >
        <LogOut className="h-4 w-4 mr-2 text-gray-500" />
        Voltar para Login
      </button>
    </div>
  )
}
