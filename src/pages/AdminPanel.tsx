import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
    Users,
    UserCheck,
    UserX,
    Clock,
    CheckCircle2,
    XCircle,
    MoreVertical
} from 'lucide-react';

interface UserData {
    id: string;
    nome: string;
    cpf: string;
    telefone?: string;
    email: string;
    status: 'pendente' | 'aprovado' | 'recusado';
    is_admin: boolean;
    created_at: string;
}

export default function AdminPanel() {
    const [users, setUsers] = useState<UserData[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        total: 0,
        pendentes: 0,
        aprovados: 0
    });

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const { data, error } = await supabase.rpc('admin_get_all_users');

            if (error) throw error;

            if (data) {
                const typedData = data as UserData[];
                setUsers(typedData);
                setStats({
                    total: typedData.length,
                    pendentes: typedData.filter(u => u.status === 'pendente').length,
                    aprovados: typedData.filter(u => u.status === 'aprovado').length
                });
            }
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (userId: string, newStatus: 'aprovado' | 'recusado') => {
        try {
            const { error } = await supabase.rpc('admin_update_user_status', {
                target_user_id: userId,
                new_status: newStatus
            });

            if (error) throw error;

            // Update local state without refetching to be faster
            setUsers(users.map(u => u.id === userId ? { ...u, status: newStatus } : u));

            // Update stats
            setStats(prev => {
                const userWasPendente = users.find(u => u.id === userId)?.status === 'pendente';

                return {
                    ...prev,
                    pendentes: userWasPendente ? Math.max(0, prev.pendentes - 1) : prev.pendentes,
                    aprovados: newStatus === 'aprovado' ? prev.aprovados + 1 : prev.aprovados
                };
            });

        } catch (error) {
            console.error('Error updating user status:', error);
            alert('Falha ao atualizar o status do usuário.');
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'aprovado':
                return (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Aprovado
                    </span>
                );
            case 'recusado':
                return (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
                        <XCircle className="w-3 h-3 mr-1" />
                        Recusado
                    </span>
                );
            case 'pendente':
            default:
                return (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
                        <Clock className="w-3 h-3 mr-1" />
                        Pendente
                    </span>
                );
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-text-main">Gestão de Usuários</h2>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div className="bg-white overflow-hidden shadow rounded-xl border border-gray-100 p-5 flex items-center">
                    <div className="p-3 rounded-md bg-blue-50 text-blue-600 mr-4">
                        <Users className="h-6 w-6" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-text-muted truncate">Total de Usuários</p>
                        <p className="mt-1 text-2xl font-semibold text-text-main">{stats.total}</p>
                    </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-xl border border-gray-100 p-5 flex items-center">
                    <div className="p-3 rounded-md bg-yellow-50 text-yellow-600 mr-4">
                        <Clock className="h-6 w-6" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-text-muted truncate">Aguardando Aprovação</p>
                        <p className="mt-1 text-2xl font-semibold text-text-main">{stats.pendentes}</p>
                    </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-xl border border-gray-100 p-5 flex items-center">
                    <div className="p-3 rounded-md bg-green-50 text-green-600 mr-4">
                        <UserCheck className="h-6 w-6" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-text-muted truncate">Usuários Ativos</p>
                        <p className="mt-1 text-2xl font-semibold text-text-main">{stats.aprovados}</p>
                    </div>
                </div>
            </div>

            {/* Users Table */}
            <div className="bg-white shadow rounded-xl border border-gray-100 overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <h3 className="text-lg leading-6 font-medium text-text-main">
                        Lista de Auditores
                    </h3>
                </div>

                {loading ? (
                    <div className="p-12 text-center text-text-muted flex justify-center">
                        <svg className="animate-spin h-8 w-8 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Nome / Email
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        CPF
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Telefone
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Data de Cadastro
                                    </th>
                                    <th scope="col" className="relative px-6 py-3">
                                        <span className="sr-only">Ações</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {users.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-10 text-center text-gray-500 text-sm">
                                            Nenhum usuário encontrado.
                                        </td>
                                    </tr>
                                ) : (
                                    users.map((user) => (
                                        <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap hidden sm:table-cell">
                                                <div className="flex items-center">
                                                    <div className="flex-shrink-0 h-10 w-10 bg-primary-light rounded-full flex items-center justify-center text-white font-bold opacity-80">
                                                        {user.nome.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="text-sm font-medium text-gray-900">{user.nome}</div>
                                                        <div className="text-sm text-gray-500">{user.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900">{user.cpf}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900">{user.telefone || '-'}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {getStatusBadge(user.status)}
                                                {user.is_admin && (
                                                    <span className="ml-2 inline-flex items-center px-2 py-0.5 text-xs font-medium bg-purple-100 text-purple-800 rounded-md">
                                                        Admin
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {new Date(user.created_at).toLocaleDateString('pt-BR')}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                {!user.is_admin && user.status === 'pendente' && (
                                                    <div className="flex justify-end space-x-2">
                                                        <button
                                                            onClick={() => handleUpdateStatus(user.id, 'aprovado')}
                                                            className="text-green-600 hover:text-green-900 bg-green-50 p-1.5 rounded-md hover:bg-green-100 transition-colors"
                                                            title="Aprovar Acesso"
                                                        >
                                                            <UserCheck className="h-5 w-5" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleUpdateStatus(user.id, 'recusado')}
                                                            className="text-red-600 hover:text-red-900 bg-red-50 p-1.5 rounded-md hover:bg-red-100 transition-colors"
                                                            title="Recusar Acesso"
                                                        >
                                                            <UserX className="h-5 w-5" />
                                                        </button>
                                                    </div>
                                                )}

                                                {!user.is_admin && user.status === 'aprovado' && (
                                                    <button
                                                        onClick={() => handleUpdateStatus(user.id, 'recusado')}
                                                        className="text-gray-400 hover:text-red-600 transition-colors"
                                                        title="Revogar Acesso"
                                                    >
                                                        <MoreVertical className="h-5 w-5" />
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
