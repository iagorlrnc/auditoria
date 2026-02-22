import { Outlet } from 'react-router-dom';
import { Activity } from 'lucide-react';

export function AuthLayout() {
    return (
        <div className="min-h-screen bg-secondary flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
                <div className="flex justify-center">
                    <div className="bg-primary p-3 rounded-full">
                        <Activity className="h-8 w-8 text-white" />
                    </div>
                </div>
                <h2 className="mt-6 text-center text-3xl font-extrabold text-primary">
                    Auditoria IA
                </h2>
                <p className="mt-2 text-center text-sm text-text-muted">
                    Sistema de Automação de Auditoria Fiscal
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow-xl sm:rounded-lg sm:px-10 border border-gray-100">
                    <Outlet />
                </div>
            </div>
        </div>
    );
}
