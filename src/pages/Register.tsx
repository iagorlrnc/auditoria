import React, { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { supabase } from "../lib/supabase"
import { useAuth } from "../contexts/AuthContext"
import { Loader2 } from "lucide-react"

export default function Register() {
  const [nome, setNome] = useState("")
  const [cpf, setCpf] = useState("")
  const [telefone, setTelefone] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const navigate = useNavigate()
  const { profile } = useAuth()

  // Redireciona usuários que já possuam perfil ativo e esbarrem na rota de registro
  React.useEffect(() => {
    if (profile) {
      if (profile.status === "aprovado") {
        navigate(profile.is_admin ? "/admin" : "/analise", { replace: true })
      } else if (profile.status === "pendente") {
        navigate("/pendente", { replace: true })
      }
    }
  }, [profile, navigate])

  const formatCPF = (val: string) => {
    return val
      .replace(/\D/g, "")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})/, "$1-$2")
      .replace(/(-\d{2})\d+?$/, "$1")
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const signUpPromise = supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            nome,
            cpf,
            telefone,
          },
        },
      }) as Promise<{ error?: { message: string } | null }>
      const timeoutPromise = new Promise<{ timeout: boolean }>((resolve) =>
        setTimeout(() => resolve({ timeout: true }), 1000),
      )
      const result:
        | { error?: { message: string } | null }
        | { timeout: boolean } = await Promise.race([
        signUpPromise,
        timeoutPromise,
      ])

      // Se não for timeout, é resposta do supabase
      if ("error" in result && result.error) throw result.error

      setLoading(false)
      navigate("/pendente", { replace: true })
    } catch (err) {
      setLoading(false)
      if (err instanceof Error) {
        setError(
          err.message || "Falha ao solicitar acesso. Verifique os dados.",
        )
      } else {
        setError("Falha ao solicitar acesso. Verifique os dados.")
      }
    }
  }

  return (
    <div>
      <h3 className="text-xl font-semibold text-center mb-6 text-text-main">
        Solicitar Acesso ao Sistema
      </h3>

      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm mb-4 border border-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleRegister} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-text-main">
            Nome Completo
          </label>
          <div className="mt-1">
            <input
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
              placeholder="João da Silva"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-text-main">
            Telefone
          </label>
          <div className="mt-1">
            <input
              type="tel"
              required
              maxLength={15}
              value={telefone}
              onChange={(e) => {
                const raw = e.target.value.replace(/\D/g, "").slice(0, 11)
                let formatted = raw
                if (raw.length > 0) formatted = `(${raw.slice(0, 2)}`
                if (raw.length > 2) formatted += `) ${raw.slice(2, 7)}`
                if (raw.length > 7) formatted += `-${raw.slice(7, 11)}`
                setTelefone(formatted)
              }}
              className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
              placeholder="(99) 99999-9999"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-text-main">
            CPF
          </label>
          <div className="mt-1">
            <input
              type="text"
              required
              value={cpf}
              onChange={(e) => setCpf(formatCPF(e.target.value))}
              maxLength={14}
              className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
              placeholder="000.000.000-00"
            />
          </div>
        </div>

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
              pattern=".*"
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
              minLength={6}
              className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
              placeholder="••••••••"
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-light focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 transition-colors"
          >
            {loading ? (
              <Loader2 className="animate-spin h-5 w-5" />
            ) : (
              "Criar Conta"
            )}
          </button>
        </div>
      </form>

      <div className="mt-6 text-center">
        <p className="text-sm text-text-muted">
          Já possui conta?{" "}
          <Link
            to="/login"
            className="font-medium text-primary hover:text-primary-light transition-colors"
          >
            Fazer login
          </Link>
        </p>
      </div>
    </div>
  )
}
