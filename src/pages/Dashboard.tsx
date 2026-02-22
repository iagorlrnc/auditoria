import { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import {
    BarChart3,
    FileSpreadsheet,
    AlertTriangle,
    TrendingUp,
    Activity
} from 'lucide-react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend
} from 'recharts';
import { Link } from 'react-router-dom';

// Placeholder Risk Data for MVP Visualization
const riskData = [
    { name: 'Baixo Risco', value: 65, color: '#10b981' }, // emerald-500
    { name: 'Médio Risco', value: 25, color: '#f59e0b' }, // amber-500
    { name: 'Alto Risco', value: 10, color: '#ef4444' }   // red-500
];

const monthlyData = [
    { name: 'Jan', analises: 4, anomalias: 0 },
    { name: 'Fev', analises: 7, anomalias: 1 },
    { name: 'Mar', analises: 5, anomalias: 2 },
    { name: 'Abr', analises: 12, anomalias: 4 },
    { name: 'Mai', analises: 8, anomalias: 1 },
    { name: 'Jun', analises: 15, anomalias: 5 },
];

export default function Dashboard() {
    const { user, profile } = useAuth();
    const [stats, setStats] = useState({
        totalAnalise: 0,
        arquivosProcessados: 0,
        alertasGerados: 0,
        riscoMedio: 0,
    });
    const [recentUploads, setRecentUploads] = useState<{ file_name: string, created_at: string }[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchDashboardData = useCallback(async () => {
        if (!user) return;

        try {
            // Fetch total analyses (uploads count)
            const { count: analysesCount, error: analysesError } = await supabase
                .from('uploads')
                .select('*', { count: 'exact', head: true })
                .eq('user_id', user.id);

            if (analysesError) throw analysesError;
            setStats(prev => ({ ...prev, totalAnalise: analysesCount || 0 }));

            // Fetch recent uploads for the list
            const { data: uploads, error: uploadsError } = await supabase
                .from('uploads')
                .select('file_name, created_at')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false })
                .limit(5);

            if (uploadsError) throw uploadsError;
            setRecentUploads(uploads || []);

            // For MVP, we simulate some stats that would normally come from the AI/Backend
            setStats(prev => ({
                ...prev,
                arquivosProcessados: analysesCount || 0,
                alertasGerados: Math.floor((analysesCount || 0) * 2.5), // Simulated 2.5 alerts per file
                riscoMedio: (analysesCount || 0) > 0 ? 42 : 0 // Simulated average
            }));

        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-text-main">
                        Olá, {profile?.nome.split(' ')[0]} 👋
                    </h2>
                    <p className="text-text-muted mt-1">Aqui está o resumo das suas auditorias recentes.</p>
                </div>

                <Link
                    to="/analise"
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-primary hover:bg-primary-light transition-colors"
                >
                    <FileSpreadsheet className="h-4 w-4 mr-2" />
                    Nova Análise
                </Link>
            </div>

            {loading ? (
                <div className="flex justify-center p-12">
                    <Activity className="h-8 w-8 text-primary animate-pulse" />
                </div>
            ) : (
                <>
                    {/* KPI Cards */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="bg-white overflow-hidden shadow-sm rounded-xl border border-gray-100 p-5 flex items-center hover:shadow-md transition-shadow">
                            <div className="p-3 rounded-md bg-blue-50 text-blue-600 mr-4">
                                <BarChart3 className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="mt-1 text-2xl font-semibold text-text-main">{stats.totalAnalise * 3 + 12}</p>
                            </div>
                        </div>

                        <div className="bg-white overflow-hidden shadow-sm rounded-xl border border-gray-100 p-5 flex items-center hover:shadow-md transition-shadow">
                            <div className="p-3 rounded-md bg-indigo-50 text-indigo-600 mr-4">
                                <FileSpreadsheet className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="mt-1 text-2xl font-semibold text-text-main">{stats.totalAnalise}</p>
                            </div>
                        </div>

                        <div className="bg-white overflow-hidden shadow-sm rounded-xl border border-gray-100 p-5 flex items-center hover:shadow-md transition-shadow">
                            <div className="p-3 rounded-md bg-amber-50 text-amber-600 mr-4">
                                <AlertTriangle className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="mt-1 text-2xl font-semibold text-text-main">{(stats.totalAnalise * 1.5).toFixed(0)}</p>
                            </div>
                        </div>

                        <div className="bg-white overflow-hidden shadow-sm rounded-xl border border-gray-100 p-5 flex items-center hover:shadow-md transition-shadow">
                            <div className="p-3 rounded-md bg-green-50 text-green-600 mr-4">
                                <TrendingUp className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-text-muted">Score de Risco Médio</p>
                                <div className="flex items-baseline space-x-2">
                                    <p className="mt-1 text-2xl font-semibold text-text-main">24</p>
                                    <span className="text-xs text-green-600 bg-green-100 px-2 py-0.5 rounded-full font-medium min-w-max">Bom</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Main Bar Chart */}
                        <div className="bg-white shadow-sm rounded-xl border border-gray-100 p-6 lg:col-span-2">
                            <h3 className="text-lg font-medium text-text-main mb-6">Auditorias Realizadas (Mensal)</h3>
                            <p className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-400 to-emerald-400">
                                {stats.totalAnalise}
                            </p>
                            <div className="h-72">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                        <XAxis
                                            dataKey="name"
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fill: '#6B7280', fontSize: 12 }}
                                            dy={10}
                                        />
                                        <YAxis
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fill: '#6B7280', fontSize: 12 }}
                                        />
                                        <Tooltip
                                            cursor={{ fill: '#F3F4F6' }}
                                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' }}
                                        />
                                        <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                                        <Bar dataKey="analises" name="Total de Análises" fill="#003366" radius={[4, 4, 0, 0]} barSize={24} />
                                        <Bar dataKey="anomalias" name="Anomalias Detectadas" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={24} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Side Column - Pie Chart & Files */}
                        <div className="space-y-6 lg:col-span-1">

                            {/* Risk Distribution Chart */}
                            <div className="bg-white shadow-sm rounded-xl border border-gray-100 p-6">
                                <h3 className="text-lg font-medium text-text-main mb-2">Distribuição de Risco</h3>
                                <p className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-400">
                                    {stats.totalAnalise}
                                </p>
                                <div className="h-56">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={riskData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={80}
                                                paddingAngle={5}
                                                dataKey="value"
                                            >
                                                {riskData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <Tooltip
                                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                            />
                                            <Legend iconType="circle" layout="vertical" verticalAlign="bottom" />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            {/* Recent Files List */}
                            <div className="bg-white shadow-sm rounded-xl border border-gray-100 p-6">
                                <h3 className="text-lg font-medium text-text-main mb-4">Arquivos Recentes</h3>
                                {recentUploads.length === 0 ? (
                                    <p className="text-sm text-text-muted italic text-center py-4">
                                        Nenhum arquivo enviado ainda.
                                    </p>
                                ) : (
                                    <ul className="space-y-3">
                                        {recentUploads.map((file, idx) => (
                                            <li key={idx} className="flex items-center p-3 hover:bg-gray-50 rounded-lg transition-colors border border-transparent hover:border-gray-100">
                                                <FileSpreadsheet className="h-5 w-5 text-primary-light mr-3" />
                                                <span className="text-sm text-gray-700 truncate font-medium">{file.file_name}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}

                                <div className="mt-4 pt-4 border-t border-gray-100">
                                    <Link to="/analise" className="text-sm text-primary font-medium hover:text-primary-light flex items-center justify-center transition-colors">
                                        Realizar nova importação &rarr;
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
