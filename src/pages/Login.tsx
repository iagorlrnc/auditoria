import React, { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { supabase } from "../lib/supabase"
import { useAuth } from "../contexts/AuthContext"
import { Loader2 } from "lucide-react"

export default function Login() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const navigate = useNavigate()
  const { profile, isLoading: isAuthLoading } = useAuth()

  // Redirecionamento condicional ao identificar que o perfil foi carregado
  React.useEffect(() => {
    if (!isAuthLoading && !profile && loading) {
      setLoading(false)
      if (!error)
        setError("Não foi possível carregar seu perfil. Tente novamente.")
    } else if (profile) {
      setLoading(false)
      if (profile.status === "aprovado") {
        if (profile.is_admin) {
          navigate("/admin", { replace: true })
        } else if (profile.slug) {
          navigate(`/${profile.slug}`, { replace: true })
        } else {
          navigate("/analise", { replace: true })
        }
      } else if (profile.status === "pendente") {
        navigate("/pendente", { replace: true })
      } else if (profile.status === "recusado") {
        setError("Seu acesso foi recusado pelo administrador.")
      }
    }
  }, [profile, isAuthLoading, navigate, loading, error])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) throw error

      // The auth context will update and handle redirection
    } catch (err) {
      if (err instanceof Error) {
        setError(
          err.message || "Falha ao fazer login. Verifique suas credenciais.",
        )
      } else {
        setError("Falha ao fazer login. Verifique suas credenciais.")
      }
      setLoading(false)
    }
  }

  return (
    <div>
      <h3 className="text-xl font-semibold text-center mb-6 text-text-main">
        Entrar na sua conta
      </h3>

      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm mb-4 border border-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-text-main">
            Email Institucional
          </label>
          <div className="mt-1">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
              placeholder="seu.nome@receita.fazenda.gov.br"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-text-main">
            Senha
          </label>
          <div className="mt-1">
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
              placeholder="••••••••"
            />
          </div>
        </div>

        <div>
          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-light focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 transition-colors"
          >
            {loading ? <Loader2 className="animate-spin h-5 w-5" /> : "Entrar"}
          </button>
        </div>
      </form>

      <div className="mt-6 text-center">
        <p className="text-sm text-text-muted">
          Não tem uma conta?{" "}
          <Link
            to="/register"
            className="font-medium text-primary hover:text-primary-light transition-colors"
          >
            Solicitar acesso
          </Link>
        </p>
      </div>
    </div>
  )
}
