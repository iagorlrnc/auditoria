import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
    LayoutDashboard,
    FileSpreadsheet,
    Users,
    LogOut,
    Bell,
    Activity
} from 'lucide-react';

export function AppLayout() {
    const { profile, signOut } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = async () => {
        await signOut();
        navigate('/login');
    };

    const navItems = [
        { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
        { name: 'Nova Análise', href: '/analise', icon: FileSpreadsheet },
    ];

    if (profile?.is_admin) {
        navItems.push({ name: 'Painel Admin', href: '/admin', icon: Users });
    }

    return (
        <div className="flex h-screen bg-secondary overflow-hidden">
            {/* Sidebar */}
            <div className="w-64 bg-primary text-white flex flex-col shadow-xl flex-shrink-0 relative z-20">
                <div className="h-16 flex items-center px-6 border-b border-primary-light">
                    <Activity className="h-6 w-6 mr-3 text-blue-300" />
                    <span className="text-xl font-bold tracking-tight">Auditoria IA</span>
                </div>

                <nav className="flex-1 py-6 px-4 space-y-2">
                    {navItems.map((item) => {
                        const isActive = location.pathname.startsWith(item.href);
                        return (
                            <Link
                                key={item.href}
                                to={item.href}
                                className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${isActive
                                    ? 'bg-primary-light text-white'
                                    : 'text-blue-100 hover:bg-primary-dark hover:text-white'
                                    }`}
                            >
                                <item.icon className={`mr-3 h-5 w-5 ${isActive ? 'text-white' : 'text-blue-200'}`} />
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-primary-light">
                    <div className="flex items-center mb-4 px-2">
                        <div className="h-8 w-8 rounded-full bg-primary-light flex items-center justify-center text-sm font-bold border border-blue-400">
                            {profile?.nome.charAt(0).toUpperCase()}
                        </div>
                        <div className="ml-3 truncate">
                            <p className="text-sm font-medium text-white truncate">{profile?.nome}</p>
                            <p className="text-xs text-blue-200 capitalize">{profile?.is_admin ? 'Administrador' : 'Auditor'}</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center w-full px-4 py-2 text-sm font-medium text-blue-200 rounded-lg hover:bg-primary-dark hover:text-white transition-colors"
                    >
                        <LogOut className="mr-3 h-5 w-5" />
                        Sair do Sistema
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col w-0 overflow-hidden relative z-10">
                <header className="h-16 bg-white shadow-sm flex items-center justify-between px-8 z-10 border-b border-gray-200">
                    <h1 className="text-xl font-semibold text-text-main capitalize">
                        {location.pathname.replace('/', '').replace('-', ' ') || 'Início'}
                    </h1>
                    <div className="flex items-center space-x-4">
                        <button className="p-2 text-gray-400 hover:text-gray-500 relative transition-colors">
                            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500 border-2 border-white"></span>
                            <Bell className="h-6 w-6" />
                        </button>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto bg-secondary p-8 scroll-smooth focus:outline-none">
                    <div className="max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
