import React, { useState, useRef, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import {
    Upload,
    FileSpreadsheet,
    X,
    AlertCircle,
    CheckCircle2,
    Loader2,
    Table as TableIcon,
    Send,
    Bot,
    User as UserIcon
} from 'lucide-react';
import * as XLSX from 'xlsx';

interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    createdAt?: Date;
}

function useChatSimulation() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInput(e.target.value);
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const newUserMessage: Message = {
            id: Math.random().toString(),
            role: 'user',
            content: input.trim(),
            createdAt: new Date(),
        };

        setMessages(prev => [...prev, newUserMessage]);
        setInput('');
        setIsLoading(true);

        // Simulate AI response delay
        setTimeout(() => {
            const newAssistantMessage: Message = {
                id: Math.random().toString(),
                role: 'assistant',
                content: 'Aviso: Esta é uma resposta simulada porque o backend de IA não está configurado nesta demonstração frontend. Em um ambiente de produção, minha resposta seria gerada analisando os dados da planilha que você enviou.',
                createdAt: new Date(),
            };
            setMessages(prev => [...prev, newAssistantMessage]);
            setIsLoading(false);
        }, 1500);
    };

    return {
        messages,
        input,
        handleInputChange,
        handleSubmit,
        setMessages,
        isLoading
    };
}

export default function Analise() {
    const { user } = useAuth();
    const [file, setFile] = useState<File | null>(null);
    const [isDragActive, setIsDragActive] = useState(false);
    const [uploadState, setUploadState] = useState<'idle' | 'uploading' | 'processing' | 'success' | 'error'>('idle');
    const [uploadError, setUploadError] = useState('');
    const [previewData, setPreviewData] = useState<unknown[]>([]);
    const [headers, setHeaders] = useState<string[]>([]);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Note: Vercel AI SDK useChat expects an API route at /api/chat by default.
    // Since this is a Vite SPA, we would normally need a backend or serverless function
    // to securely call the LLM API without exposing keys. 
    // For MVP purposes in a purely frontend Vite app, you either need a proxy or we simulate it.
    const { messages, input, handleInputChange, handleSubmit, setMessages, isLoading: isChatLoading } = useChatSimulation();

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleDragEnter = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragActive(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragActive(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileSelection(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            handleFileSelection(e.target.files[0]);
        }
    };

    const handleFileSelection = (selectedFile: File) => {
        setUploadError('');

        const validTypes = [
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'application/vnd.ms-excel',
            'text/csv'
        ];

        if (!validTypes.includes(selectedFile.type) && !selectedFile.name.endsWith('.xlsx')) {
            setUploadError('Por favor, envie apenas arquivos .xlsx, .xls ou .csv.');
            return;
        }

        if (selectedFile.size > 10 * 1024 * 1024) {
            setUploadError('O arquivo excede o limite de 10MB.');
            return;
        }

        setFile(selectedFile);
        processExcelPreview(selectedFile);
    };

    const processExcelPreview = (file: File) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = e.target?.result;
                const workbook = XLSX.read(data, { type: 'binary' });
                const firstSheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[firstSheetName];

                const json = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

                if (json.length > 0) {
                    const hdrs = json[0] as string[];
                    setHeaders(hdrs);
                    setPreviewData(json.slice(1, 6));

                }
            } catch (err) {
                setUploadError('Falha ao ler o arquivo para pré-visualização.');
                console.error(err);
            }
        };
        reader.readAsBinaryString(file);
    };

    const clearFile = () => {
        setFile(null);
        setPreviewData([]);
        setHeaders([]);
        setUploadState('idle');
        setUploadError('');
        setMessages([]);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleUploadAndAnalyze = async () => {
        if (!file || !user) return;

        setUploadState('uploading');
        setUploadError('');

        try {
            const fileExt = file.name.split('.').pop();
            const fileName = `${user.id}-${Math.random()}.${fileExt}`;
            const filePath = `uploads/${fileName}`;

            const { error: uploadError } = await supabase.storage
                .from('audits')
                .upload(filePath, file);

            if (uploadError) throw uploadError;

            const { error: dbError } = await supabase
                .from('uploads')
                .insert([
                    { user_id: user.id, file_name: file.name, storage_path: filePath }
                ]);

            if (dbError) throw dbError;

            await supabase.from('logs').insert([
                { user_id: user.id, action: `Upload e Análise IA: ${file.name}` }
            ]);

            setUploadState('processing');

            // Simulate processing trigger
            setTimeout(() => {
                setUploadState('success');
                setMessages([
                    {
                        id: 'system-1',
                        role: 'assistant',
                        content: `**Análise Concluída:** A planilha *${file.name}* foi processada com sucesso. \n\nIdentifiquei ${headers.length} colunas e extraí a amostra inicial para contexto.\n\nComo posso ajudar você a auditar esses dados? Você pode perguntar coisas como:\n- *Há indícios de sonegação ou discrepâncias?*\n- *Quais os maiores valores atípicos?*\n- *Resuma as principais métricas de risco.*`,
                        createdAt: new Date()
                    }
                ]);
            }, 2000);

        } catch (error) {
            console.error('Upload Error:', error);
            setUploadState('error');
            if (error instanceof Error) {
                setUploadError(error.message);
            } else {
                setUploadError('Ocorreu um erro durante o upload.');
            }
        }
    };

    return (
        <div className="space-y-6 flex flex-col h-full">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-text-main">Análise Assistida por IA</h2>
            </div>

            <div className="flex flex-col lg:flex-row gap-6 flex-1 min-h-[600px]">
                {/* Left Column - File Management */}
                <div className="flex-1 flex flex-col bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-6 flex-1 overflow-y-auto">
                        {!file && (
                            <div
                                className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors cursor-pointer flex flex-col items-center justify-center min-h-[400px]
                  ${isDragActive ? 'border-primary bg-blue-50' : 'border-gray-300 hover:border-primary-light hover:bg-gray-50'}`}
                                onDragEnter={handleDragEnter}
                                onDragOver={handleDragEnter}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    className="hidden"
                                    accept=".xlsx,.xls,.csv"
                                    onChange={handleChange}
                                />
                                <div className="p-4 bg-blue-50 rounded-full text-primary mb-4">
                                    <Upload className="h-10 w-10" />
                                </div>
                                <h3 className="text-xl font-medium text-text-main">
                                    Importar Planilha de Auditoria
                                </h3>
                                <p className="text-sm text-text-muted mt-2 max-w-sm">
                                    Arraste e solte o arquivo .xlsx ou .csv aqui, ou clique para navegar nos seus documentos.
                                </p>
                            </div>
                        )}

                        {file && (
                            <div className="space-y-6">
                                <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start justify-between">
                                    <div className="flex items-center space-x-4">
                                        <div className="p-3 bg-white rounded-lg shadow-sm text-primary">
                                            <FileSpreadsheet className="h-8 w-8" />
                                        </div>
                                        <div>
                                            <h4 className="text-base font-semibold text-text-main">{file.name}</h4>
                                            <p className="text-sm text-text-muted">{(file.size / 1024 / 1024).toFixed(2)} MB • {headers.length} Colunas</p>
                                        </div>
                                    </div>
                                    {uploadState === 'idle' && (
                                        <button
                                            onClick={clearFile}
                                            className="p-1 hover:bg-blue-100 rounded-md text-gray-500 hover:text-red-500 transition-colors"
                                            title="Remover arquivo"
                                        >
                                            <X className="h-5 w-5" />
                                        </button>
                                    )}
                                </div>

                                {uploadError && (
                                    <div className="bg-red-50 text-red-600 p-4 rounded-md text-sm border border-red-200 flex items-center">
                                        <AlertCircle className="h-5 w-5 mr-2 flex-shrink-0" />
                                        {uploadError}
                                    </div>
                                )}

                                {previewData.length > 0 && uploadState === 'idle' && (
                                    <div className="border border-gray-200 rounded-xl overflow-hidden">
                                        <div className="bg-gray-50 px-4 py-3 flex items-center border-b border-gray-200">
                                            <TableIcon className="h-5 w-5 text-gray-400 mr-2" />
                                            <h5 className="text-sm font-medium text-gray-700">Pré-visualização de Dados</h5>
                                        </div>
                                        <div className="overflow-x-auto">
                                            <table className="min-w-full divide-y divide-gray-200 text-sm">
                                                <thead className="bg-gray-50">
                                                    <tr>
                                                        {headers.map((header, i) => (
                                                            <th key={i} className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider whitespace-nowrap">
                                                                {header || `Col ${i + 1}`}
                                                            </th>
                                                        ))}
                                                    </tr>
                                                </thead>
                                                <tbody className="bg-white divide-y divide-gray-200">
                                                    {previewData.map((row, rowIndex) => (
                                                        <tr key={rowIndex} className="hover:bg-gray-50">
                                                            {headers.map((_, colIndex) => {
                                                                let cellVal = '-';
                                                                if (Array.isArray(row)) {
                                                                    cellVal = String(row[colIndex] ?? '-');
                                                                } else if (typeof row === 'object' && row !== null) {
                                                                    const objVals = Object.values(row);
                                                                    cellVal = String(objVals[colIndex] ?? '-');
                                                                }
                                                                return (
                                                                    <td key={colIndex} className="px-4 py-2 whitespace-nowrap text-gray-600 font-mono text-xs">
                                                                        {cellVal}
                                                                    </td>
                                                                );
                                                            })}
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}

                                {uploadState === 'idle' && (
                                    <button
                                        onClick={handleUploadAndAnalyze}
                                        className="w-full flex items-center justify-center px-6 py-4 border border-transparent text-lg font-medium rounded-xl shadow-sm text-white bg-primary hover:bg-primary-light focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all transform hover:scale-[1.01]"
                                    >
                                        <Bot className="h-6 w-6 mr-3" />
                                        Iniciar Motor de Auditoria IA
                                    </button>
                                )}

                                {uploadState === 'uploading' && (
                                    <div className="w-full flex flex-col items-center justify-center p-8 border border-gray-200 rounded-xl bg-gray-50">
                                        <Loader2 className="animate-spin h-10 w-10 text-primary mb-4" />
                                        <p className="font-medium text-gray-700">Enviando dados de forma segura...</p>
                                    </div>
                                )}

                                {uploadState === 'processing' && (
                                    <div className="w-full flex flex-col items-center justify-center p-8 border border-gray-200 rounded-xl bg-gray-50">
                                        <Bot className="animate-pulse h-10 w-10 text-primary mb-4" />
                                        <p className="font-medium text-gray-700">IA analisando os registros...</p>
                                    </div>
                                )}

                                {uploadState === 'success' && (
                                    <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl flex items-center">
                                        <CheckCircle2 className="h-6 w-6 mr-3 flex-shrink-0" />
                                        <div>
                                            <h5 className="font-semibold">Auditoria Ativa</h5>
                                            <p className="text-sm">Os dados estão em contexto. Você pode fazer perguntas no chat ao lado.</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column - IA Chat */}
                <div className={`flex-1 flex flex-col bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden transition-opacity duration-300 ${uploadState === 'success' ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
                    <div className="bg-primary px-6 py-4 text-white flex items-center justify-between shadow-md z-10">
                        <div className="flex items-center">
                            <Bot className="h-6 w-6 mr-2 text-blue-300" />
                            <h3 className="font-semibold text-lg">Assistente de Auditoria</h3>
                        </div>
                        <span className="flex h-3 w-3 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                        </span>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-secondary custom-scrollbar">
                        {messages.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4">
                                <Bot className="h-16 w-16 opacity-20" />
                                <p className="text-center max-w-xs">
                                    A IA estará pronta para analisar os dados assim que o import for concluído.
                                </p>
                            </div>
                        ) : (
                            messages.map(m => (
                                <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`flex max-w-[85%] ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                                        <div className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center shadow-sm 
                      ${m.role === 'user' ? 'bg-primary-light ml-3' : 'bg-white border border-gray-200 mr-3'}`}
                                        >
                                            {m.role === 'user' ? (
                                                <UserIcon className="h-4 w-4 text-white" />
                                            ) : (
                                                <Bot className="h-4 w-4 text-primary" />
                                            )}
                                        </div>
                                        <div className={`py-3 px-4 rounded-2xl shadow-sm whitespace-pre-wrap text-sm
                      ${m.role === 'user'
                                                ? 'bg-primary text-white rounded-tr-none'
                                                : 'bg-white border border-gray-100 text-gray-800 rounded-tl-none'}`}
                                        >
                                            {m.content}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}

                        {isChatLoading && (
                            <div className="flex justify-start">
                                <div className="flex">
                                    <div className="flex-shrink-0 h-8 w-8 rounded-full bg-white border border-gray-200 mr-3 flex items-center justify-center">
                                        <Bot className="h-4 w-4 text-primary" />
                                    </div>
                                    <div className="bg-white border border-gray-100 py-3 px-4 rounded-2xl rounded-tl-none flex space-x-2 items-center h-10">
                                        <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></div>
                                        <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                        <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <form onSubmit={handleSubmit} className="p-4 bg-white border-t border-gray-100">
                        <div className="relative">
                            <input
                                value={input}
                                onChange={handleInputChange}
                                placeholder="Ex: Identifique discrepâncias nos valores contábeis..."
                                disabled={uploadState !== 'success' || isChatLoading}
                                className="w-full bg-gray-50 border border-gray-200 rounded-full pl-6 pr-14 py-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50 disabled:bg-gray-100 shadow-inner"
                            />
                            <button
                                type="submit"
                                disabled={!input.trim() || uploadState !== 'success' || isChatLoading}
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-primary text-white rounded-full hover:bg-primary-light disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors shadow-sm"
                            >
                                <Send className="h-4 w-4" />
                            </button>
                        </div>
                        <p className="text-center text-[10px] text-gray-400 mt-2">
                            A IA pode cometer erros. Verifique informações importantes.
                        </p>
                    </form>
                </div>
            </div>
        </div>
    );
}
