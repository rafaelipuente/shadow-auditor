'use client';

import React, { useEffect, useState } from 'react';
import { ShieldCheck, Activity, Terminal, AlertCircle, CheckCircle } from 'lucide-react';

interface ScanIssue {
    check_id: string;
    path: string;
    line: number;
    message: string;
    extra: {
        severity: string;
    }
}

interface ScanEvent {
    type: 'start' | 'complete' | 'error';
    repo?: string;
    branch?: string;
    message?: string;
    results?: {
        issues: ScanIssue[];
        stats: any;
    };
}

export default function Dashboard() {
    const [logs, setLogs] = useState<string[]>([]);
    const [activeScans, setActiveScans] = useState<number>(0);
    const [issues, setIssues] = useState<ScanIssue[]>([]);

    useEffect(() => {
        // Determine backend URL (client-side)
        // Note: In Docker, this might need adjustment or a proxy.
        // For localhost development, it works if port mapped.
        const eventSource = new EventSource('http://localhost:8000/api/v1/feed/stream');

        eventSource.onopen = () => {
            addLog("Connected to Agent Feed.");
        };

        eventSource.onmessage = (event) => {
            try {
                const parsedData = JSON.parse(event.data) as ScanEvent;
                handleEvent(parsedData);
            } catch (e) {
                console.error("Failed to parse event", e);
            }
        };

        eventSource.onerror = (err) => {
            console.error("EventSource failed:", err);
            eventSource.close();
        };

        return () => {
            eventSource.close();
        };
    }, []);

    const addLog = (msg: string) => {
        const time = new Date().toLocaleTimeString();
        setLogs(prev => [`[${time}] ${msg}`, ...prev.slice(0, 50)]);
    };

    const handleEvent = (data: ScanEvent) => {
        if (data.type === 'start') {
            setActiveScans(prev => prev + 1);
            addLog(`Started scanning ${data.repo} (${data.branch})...`);
        } else if (data.type === 'complete') {
            setActiveScans(prev => Math.max(0, prev - 1));
            addLog(`Scan complete for ${data.repo}. Found ${data.results?.issues.length} issues.`);
            if (data.results?.issues) {
                setIssues(prev => [...data.results!.issues, ...prev]);
            }
        } else if (data.type === 'error') {
            addLog(`Error: ${data.message}`);
            setActiveScans(prev => Math.max(0, prev - 1));
        }
    };

    return (
        <main className="flex min-h-screen flex-col items-center p-24 relative overflow-hidden">
            <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm lg:flex">
                <p className="fixed left-0 top-0 flex w-full justify-center border-b border-gray-800 bg-gradient-to-b from-zinc-900 pb-6 pt-8 backdrop-blur-2xl lg:static lg:w-auto lg:rounded-xl lg:border lg:bg-gray-900/50 lg:p-4 text-emerald-400">
                    <ShieldCheck className="mr-2 h-5 w-5" />
                    <code className="font-bold">Shadow-Auditor Status: ONLINE</code>
                </p>
            </div>

            <div className="relative z-[-1] flex place-items-center before:absolute before:h-[300px] before:w-[480px] before:-translate-x-1/2 before:rounded-full before:bg-gradient-to-br before:from-emerald-900 before:to-transparent before:blur-2xl before:content-[''] after:absolute after:-z-20 after:h-[180px] after:w-[240px] after:translate-x-1/3 after:bg-gradient-to-t after:from-cyan-900 after:via-cyan-900 after:blur-2xl after:content-['']">
                <h1 className="text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-500 drop-shadow-sm">
                    SHADOW AUDITOR
                </h1>
            </div>

            <div className="mb-32 grid text-center lg:mb-0 lg:w-full lg:max-w-5xl lg:grid-cols-2 lg:text-left gap-8 mt-16">

                <div className="group rounded-lg border border-gray-800 px-5 py-4 transition-colors hover:border-gray-700 hover:bg-gray-900/40 col-span-2 lg:col-span-1">
                    <h2 className="mb-3 text-2xl font-semibold text-emerald-400 flex items-center">
                        <Activity className="h-6 w-6 mr-3" />
                        Live Activity
                        <span className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transform-none">
                            -&gt;
                        </span>
                    </h2>
                    <div className="text-sm opacity-80 h-48 overflow-y-auto font-mono text-left bg-black/50 p-4 rounded border border-gray-800/50 custom-scrollbar">
                        {logs.length === 0 && <p className="text-gray-500">Waiting for events...</p>}
                        {logs.map((log, i) => (
                            <p key={i} className="text-emerald-500/80 mb-1 border-b border-gray-800/30 pb-1 last:border-0">{log}</p>
                        ))}
                    </div>
                </div>

                <div className="group rounded-lg border border-gray-800 px-5 py-4 transition-colors hover:border-gray-700 hover:bg-gray-900/40 col-span-2 lg:col-span-1">
                    <h2 className="mb-3 text-2xl font-semibold text-cyan-400 flex items-center">
                        <Terminal className="h-6 w-6 mr-3" />
                        Active Agents
                        <span className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transform-none">
                            -&gt;
                        </span>
                    </h2>
                    <div className="grid grid-cols-2 gap-4 text-sm opacity-80">
                        <div className="bg-gray-900/50 p-3 rounded text-center border border-gray-800">
                            <span className="block text-xl font-bold text-white">{activeScans}</span>
                            <span className="text-gray-500">Active Scans</span>
                        </div>
                        <div className="bg-gray-900/50 p-3 rounded text-center border border-gray-800">
                            <span className="block text-xl font-bold text-white">READY</span>
                            <span className="text-gray-500">System Status</span>
                        </div>
                    </div>
                </div>

                {issues.length > 0 && (
                    <div className="group rounded-lg border border-gray-800 px-5 py-4 transition-colors hover:border-gray-700 hover:bg-gray-900/40 col-span-2">
                        <h2 className="mb-3 text-2xl font-semibold text-red-400 flex items-center">
                            <AlertCircle className="h-6 w-6 mr-3" />
                            Detected Issues
                        </h2>
                        <div className="grid gap-2">
                            {issues.map((issue, idx) => (
                                <div key={idx} className="bg-red-950/20 border border-red-900/50 p-3 rounded flex justify-between items-start">
                                    <div>
                                        <p className="font-bold text-red-300">{issue.check_id}</p>
                                        <p className="text-xs text-gray-400">{issue.path}:{issue.line}</p>
                                        <p className="text-sm text-gray-300 mt-1">{issue.message}</p>
                                    </div>
                                    <span className="px-2 py-1 rounded bg-red-900/50 text-xs uppercase font-bold text-red-200">
                                        {issue.extra.severity}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

            </div>
        </main>
    );
}
