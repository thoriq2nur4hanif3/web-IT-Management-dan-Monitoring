/**
 * Dashboard Presenter Module (dashboard.js)
 * Renders stats cards, 3 Chart.js graphs, recent activity feeds, and metric widgets.
 */

import { api } from './api.js';
import { ChartManager } from './chart.js';
import { escapeHtml, formatDate } from './utils.js';

export async function renderDashboardPage(container, masterIpFilter = null) {
    let devices = await api.getDevices();

    // Apply master IP filter if active
    if (masterIpFilter) {
        const seg = masterIpFilter.network.split('.')[2]; // e.g. 192.168.1.0 -> '1'
        devices = devices.filter(d => d.ip.split('.')[2] === seg);
    }

    const total = devices.length;
    const online = devices.filter(d => d.status === 'Online').length;
    const offline = devices.filter(d => d.status === 'Offline').length;
    const warning = devices.filter(d => d.status === 'Warning').length;
    const unknown = devices.filter(d => d.status === 'Unknown').length;

    // Calculate Response Time Average
    const onlineDevs = devices.filter(d => d.status === 'Online' && d.response_time > 0);
    const avgResponse = onlineDevs.length ? (onlineDevs.reduce((acc, curr) => acc + curr.response_time, 0) / onlineDevs.length).toFixed(1) : 0;

    container.innerHTML = `
        <div class="space-y-6 animate-fade-in">
            
            <!-- 5 STATS CARDS -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
                
                <div class="glass-card glass-card-hover rounded-2xl p-5 border-l-4 border-l-blue-600 flex items-center justify-between">
                    <div>
                        <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Device</p>
                        <h2 class="text-3xl font-bold text-slate-900 mt-1">${total}</h2>
                        <span class="text-xs text-slate-400 font-medium mt-1 inline-block">Terdaftar di sistem</span>
                    </div>
                    <div class="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center text-xl font-bold">
                        💻
                    </div>
                </div>

                <div class="glass-card glass-card-hover rounded-2xl p-5 border-l-4 border-l-emerald-500 flex items-center justify-between">
                    <div>
                        <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Online</p>
                        <h2 class="text-3xl font-bold text-emerald-600 mt-1">${online}</h2>
                        <span class="text-xs text-emerald-600 font-medium mt-1 inline-block">● Responding</span>
                    </div>
                    <div class="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center text-xl font-bold">
                        ✅
                    </div>
                </div>

                <div class="glass-card glass-card-hover rounded-2xl p-5 border-l-4 border-l-red-500 flex items-center justify-between">
                    <div>
                        <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Offline</p>
                        <h2 class="text-3xl font-bold text-red-600 mt-1">${offline}</h2>
                        <span class="text-xs text-red-600 font-medium mt-1 inline-block">⚠️ Unreachable</span>
                    </div>
                    <div class="w-12 h-12 bg-red-50 text-red-600 rounded-xl flex items-center justify-center text-xl font-bold">
                        🚨
                    </div>
                </div>

                <div class="glass-card glass-card-hover rounded-2xl p-5 border-l-4 border-l-yellow-500 flex items-center justify-between">
                    <div>
                        <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Warning</p>
                        <h2 class="text-3xl font-bold text-yellow-600 mt-1">${warning}</h2>
                        <span class="text-xs text-yellow-600 font-medium mt-1 inline-block">High Latency</span>
                    </div>
                    <div class="w-12 h-12 bg-yellow-50 text-yellow-600 rounded-xl flex items-center justify-center text-xl font-bold">
                        ⚡
                    </div>
                </div>

                <div class="glass-card glass-card-hover rounded-2xl p-5 border-l-4 border-l-slate-400 flex items-center justify-between">
                    <div>
                        <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Unknown</p>
                        <h2 class="text-3xl font-bold text-slate-600 mt-1">${unknown}</h2>
                        <span class="text-xs text-slate-400 font-medium mt-1 inline-block">Belum Di-scan</span>
                    </div>
                    <div class="w-12 h-12 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center text-xl font-bold">
                        ❓
                    </div>
                </div>

            </div>

            <!-- 3 CHARTS SECTION -->
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">

                <!-- Chart 1: Online vs Offline Status -->
                <div class="bg-white rounded-2xl shadow-xs border border-slate-200 p-5">
                    <div class="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
                        <h3 class="text-sm font-bold text-slate-800 flex items-center gap-2">
                            <span>📊</span> Device Online vs Offline
                        </h3>
                    </div>
                    <div class="h-64 relative">
                        <canvas id="chartStatus"></canvas>
                    </div>
                </div>

                <!-- Chart 2: Device Berdasarkan Jenis -->
                <div class="bg-white rounded-2xl shadow-xs border border-slate-200 p-5">
                    <div class="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
                        <h3 class="text-sm font-bold text-slate-800 flex items-center gap-2">
                            <span>💻</span> Device Berdasarkan Jenis
                        </h3>
                    </div>
                    <div class="h-64 relative">
                        <canvas id="chartJenis"></canvas>
                    </div>
                </div>

                <!-- Chart 3: Device Berdasarkan Segmen IP -->
                <div class="bg-white rounded-2xl shadow-xs border border-slate-200 p-5">
                    <div class="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
                        <h3 class="text-sm font-bold text-slate-800 flex items-center gap-2">
                            <span>🌐</span> Device Berdasarkan Segmen IP
                        </h3>
                    </div>
                    <div class="h-64 relative">
                        <canvas id="chartSegmen"></canvas>
                    </div>
                </div>

            </div>

            <!-- LOWER ROW: RECENT ACTIVITY & WIDGET STATS -->
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                <!-- Recent Activity Feed -->
                <div class="lg:col-span-2 bg-white rounded-2xl shadow-xs border border-slate-200 p-5">
                    <div class="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
                        <h3 class="text-sm font-bold text-slate-800 flex items-center gap-2">
                            <span>🕒</span> Activity & Event Log Terbaru
                        </h3>
                        <span class="text-xs text-slate-400 font-medium">Realtime updates</span>
                    </div>

                    <div class="space-y-4 max-h-72 overflow-y-auto pr-1">
                        <div class="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                            <span class="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center text-sm font-bold mt-0.5">➕</span>
                            <div class="flex-1">
                                <div class="flex justify-between items-center">
                                    <h4 class="text-xs font-bold text-slate-900">Device Baru Ditambahkan</h4>
                                    <span class="text-xs text-slate-400">10 Menit lalu</span>
                                </div>
                                <p class="text-xs text-slate-600 mt-0.5">Server SIMRS Utama (192.168.1.10) berhasil didaftarkan.</p>
                            </div>
                        </div>

                        <div class="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                            <span class="w-8 h-8 rounded-lg bg-red-100 text-red-700 flex items-center justify-center text-sm font-bold mt-0.5">🚨</span>
                            <div class="flex-1">
                                <div class="flex justify-between items-center">
                                    <h4 class="text-xs font-bold text-slate-900">Alert Device Offline</h4>
                                    <span class="text-xs text-slate-400">25 Menit lalu</span>
                                </div>
                                <p class="text-xs text-slate-600 mt-0.5">Printer Kasir Rawat Jalan (192.168.1.25) gagal merespon ping request.</p>
                            </div>
                        </div>

                        <div class="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                            <span class="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-bold mt-0.5">📡</span>
                            <div class="flex-1">
                                <div class="flex justify-between items-center">
                                    <h4 class="text-xs font-bold text-slate-900">Ping Scan Terakhir</h4>
                                    <span class="text-xs text-slate-400">1 Jam lalu</span>
                                </div>
                                <p class="text-xs text-slate-600 mt-0.5">Ping scan otomatis pada segmen 192.168.1.0/24 selesai.</p>
                            </div>
                        </div>

                        <div class="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                            <span class="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center text-sm font-bold mt-0.5">👤</span>
                            <div class="flex-1">
                                <div class="flex justify-between items-center">
                                    <h4 class="text-xs font-bold text-slate-900">User Login System</h4>
                                    <span class="text-xs text-slate-400">2 Jam lalu</span>
                                </div>
                                <p class="text-xs text-slate-600 mt-0.5">User admin (System Admin) berhasil login dari IP 127.0.0.1.</p>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Metrics Widget Card -->
                <div class="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 flex flex-col justify-between">
                    <div>
                        <div class="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
                            <h3 class="text-sm font-bold text-slate-800 flex items-center gap-2">
                                <span>⚡</span> Telemetri Ringkas
                            </h3>
                        </div>

                        <div class="space-y-4">
                            <div class="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                                <span class="text-xs font-semibold text-slate-600">Total Ping Hari Ini</span>
                                <span class="text-sm font-bold font-mono text-blue-600">1,482</span>
                            </div>

                            <div class="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                                <span class="text-xs font-semibold text-slate-600">Total Scan Done</span>
                                <span class="text-sm font-bold font-mono text-indigo-600">24</span>
                            </div>

                            <div class="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                                <span class="text-xs font-semibold text-slate-600">Device Error</span>
                                <span class="text-sm font-bold font-mono text-red-600">${offline + warning}</span>
                            </div>

                            <div class="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                                <span class="text-xs font-semibold text-slate-600">Avg Response Time</span>
                                <span class="text-sm font-bold font-mono text-emerald-600">${avgResponse} ms</span>
                            </div>
                        </div>
                    </div>

                    <div class="mt-4 pt-3 border-t border-slate-100 text-center">
                        <span class="text-xs text-slate-400 font-medium">Status Jaringan: <strong>STABIL (98.4%)</strong></span>
                    </div>
                </div>

            </div>

        </div>
    `;

    // Render Charts
    setTimeout(() => {
        // Chart 1: Status Donut
        ChartManager.createDoughnutChart(
            'chartStatus',
            ['Online', 'Offline', 'Warning', 'Unknown'],
            [online, offline, warning, unknown],
            ['#10b981', '#ef4444', '#f59e0b', '#94a3b8']
        );

        // Chart 2: Device by Type Bar
        const jenisCount = {};
        devices.forEach(d => {
            jenisCount[d.jenis] = (jenisCount[d.jenis] || 0) + 1;
        });
        ChartManager.createBarChart(
            'chartJenis',
            Object.keys(jenisCount),
            Object.values(jenisCount),
            'Jumlah Device',
            '#3b82f6'
        );

        // Chart 3: Device by Segment
        const segCount = {};
        devices.forEach(d => {
            const seg = d.ip.split('.').slice(0, 3).join('.') + '.0/24';
            segCount[seg] = (segCount[seg] || 0) + 1;
        });
        ChartManager.createBarChart(
            'chartSegmen',
            Object.keys(segCount),
            Object.values(segCount),
            'Jumlah per Network',
            '#6366f1'
        );
    }, 100);
}
