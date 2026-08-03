/**
 * Monitoring Presenter Module (monitoring.js)
 * Realtime telemetri gauges, color statuses, auto-refresh 30s toggle switch.
 */

import { api } from './api.js';
import { ChartManager } from './chart.js';
import { escapeHtml } from './utils.js';

let autoRefreshTimer = null;

export async function renderMonitoringPage(container, masterIpFilter = null) {
    let devices = await api.getDevices();

    if (masterIpFilter) {
        const seg = masterIpFilter.network.split('.')[2];
        devices = devices.filter(d => d.ip.split('.')[2] === seg);
    }

    container.innerHTML = `
        <div class="space-y-6 animate-fade-in">
            
            <!-- HEADER TOOLBAR -->
            <div class="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-5 rounded-2xl shadow-xs border border-slate-200">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center text-xl font-bold">
                        📡
                    </div>
                    <div>
                        <h3 class="text-sm font-bold text-slate-900">Realtime Network Monitoring Telemetry</h3>
                        <p class="text-xs text-slate-500">Live CPU, Memory, Storage, Bandwidth & Packet Loss metrics</p>
                    </div>
                </div>

                <!-- Auto Refresh Switch -->
                <div class="flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-xl border border-slate-200">
                    <span class="text-xs font-semibold text-slate-700">Auto Refresh (30s)</span>
                    <label class="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" id="toggleAutoRefresh" class="sr-only peer" checked>
                        <div class="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
                    </label>
                </div>
            </div>

            <!-- REALTIME GRAPH CONTAINER -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                <!-- Graph 1: Bandwidth Aggregated -->
                <div class="bg-white rounded-2xl shadow-xs border border-slate-200 p-5">
                    <div class="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
                        <h4 class="text-xs font-bold text-slate-800 flex items-center gap-2">
                            <span>🚀</span> Network Bandwidth Throughput (Mbps)
                        </h4>
                        <span class="text-xs text-emerald-600 font-semibold animate-pulse">● Live Stream</span>
                    </div>
                    <div class="h-56 relative">
                        <canvas id="chartBandwidth"></canvas>
                    </div>
                </div>

                <!-- Graph 2: Latency & Packet Loss -->
                <div class="bg-white rounded-2xl shadow-xs border border-slate-200 p-5">
                    <div class="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
                        <h4 class="text-xs font-bold text-slate-800 flex items-center gap-2">
                            <span>⚡</span> Latency & Response Times (ms)
                        </h4>
                        <span class="text-xs text-blue-600 font-semibold">ICMP Probes</span>
                    </div>
                    <div class="h-56 relative">
                        <canvas id="chartLatency"></canvas>
                    </div>
                </div>

            </div>

            <!-- DEVICE TELEMETRY CARDS LIST -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                ${devices.map(dev => renderMonitoringCard(dev)).join('')}
            </div>

        </div>
    `;

    // Render Charts
    setTimeout(() => {
        const timeLabels = ['10:00', '10:05', '10:10', '10:15', '10:20', '10:25', '10:30'];
        ChartManager.createLineChart('chartBandwidth', timeLabels, [12, 18, 45, 32, 68, 54, 82], 'Download (Mbps)', '#10b981');
        ChartManager.createLineChart('chartLatency', timeLabels, [2, 3, 5, 2, 45, 4, 3], 'Latency (ms)', '#3b82f6');
    }, 100);

    // Auto Refresh 30 seconds timer setup
    const autoToggle = document.getElementById('toggleAutoRefresh');
    if (autoToggle) {
        if (autoRefreshTimer) clearInterval(autoRefreshTimer);
        autoRefreshTimer = setInterval(() => {
            if (autoToggle.checked) {
                renderMonitoringPage(container, masterIpFilter);
            }
        }, 30000);

        autoToggle.addEventListener('change', (e) => {
            if (!e.target.checked && autoRefreshTimer) {
                clearInterval(autoRefreshTimer);
            }
        });
    }
}

function renderMonitoringCard(dev) {
    // Generate mock telemetry data
    const cpu = dev.status === 'Online' ? Math.floor(Math.random() * 40) + 10 : 0;
    const ram = dev.status === 'Online' ? Math.floor(Math.random() * 50) + 30 : 0;
    const storage = dev.status === 'Online' ? Math.floor(Math.random() * 30) + 40 : 0;
    const bandwidth = dev.status === 'Online' ? (Math.random() * 50 + 5).toFixed(1) : 0;
    const latency = dev.status === 'Online' ? (dev.response_time || Math.floor(Math.random() * 10) + 1) : 0;
    const packetLoss = dev.status === 'Online' ? (dev.status === 'Warning' ? 5.2 : 0) : 100;

    let statusBg = 'border-l-emerald-500';
    let badgeColor = 'bg-emerald-100 text-emerald-800 border-emerald-200';
    if (dev.status === 'Offline') {
        statusBg = 'border-l-red-500';
        badgeColor = 'bg-red-100 text-red-800 border-red-200';
    } else if (dev.status === 'Warning') {
        statusBg = 'border-l-yellow-500';
        badgeColor = 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }

    return `
        <div class="bg-white rounded-2xl shadow-xs border border-slate-200 border-l-4 ${statusBg} p-5 space-y-4">
            
            <!-- Header -->
            <div class="flex justify-between items-start border-b border-slate-100 pb-3">
                <div>
                    <h4 class="text-sm font-bold text-slate-900 leading-tight">${escapeHtml(dev.nama)}</h4>
                    <p class="text-xs font-mono text-slate-500 mt-0.5">${escapeHtml(dev.ip)} • ${escapeHtml(dev.jenis)}</p>
                </div>
                <span class="text-xs font-semibold px-2.5 py-1 rounded-full border ${badgeColor}">
                    ${dev.status}
                </span>
            </div>

            <!-- Progress Bar Metrics -->
            <div class="space-y-3">
                
                <!-- CPU -->
                <div>
                    <div class="flex justify-between text-xs font-medium text-slate-600 mb-1">
                        <span>CPU Usage</span>
                        <span class="font-bold text-slate-800">${cpu}%</span>
                    </div>
                    <div class="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div class="bg-blue-600 h-2 rounded-full transition-all duration-500" style="width: ${cpu}%"></div>
                    </div>
                </div>

                <!-- RAM -->
                <div>
                    <div class="flex justify-between text-xs font-medium text-slate-600 mb-1">
                        <span>RAM Usage</span>
                        <span class="font-bold text-slate-800">${ram}%</span>
                    </div>
                    <div class="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div class="bg-indigo-600 h-2 rounded-full transition-all duration-500" style="width: ${ram}%"></div>
                    </div>
                </div>

                <!-- Storage -->
                <div>
                    <div class="flex justify-between text-xs font-medium text-slate-600 mb-1">
                        <span>Storage</span>
                        <span class="font-bold text-slate-800">${storage}%</span>
                    </div>
                    <div class="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div class="bg-emerald-500 h-2 rounded-full transition-all duration-500" style="width: ${storage}%"></div>
                    </div>
                </div>

            </div>

            <!-- Bottom Telemetry Grid -->
            <div class="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center text-xs">
                <div class="bg-slate-50 p-2 rounded-xl">
                    <span class="text-slate-400 block text-[10px]">Bandwidth</span>
                    <strong class="text-slate-800 font-mono">${bandwidth} Mbps</strong>
                </div>
                <div class="bg-slate-50 p-2 rounded-xl">
                    <span class="text-slate-400 block text-[10px]">Latency</span>
                    <strong class="text-slate-800 font-mono">${latency} ms</strong>
                </div>
                <div class="bg-slate-50 p-2 rounded-xl">
                    <span class="text-slate-400 block text-[10px]">Packet Loss</span>
                    <strong class="${packetLoss > 0 ? 'text-red-600' : 'text-emerald-600'} font-mono">${packetLoss}%</strong>
                </div>
            </div>

            <!-- Uptime Footer -->
            <div class="text-[11px] text-slate-400 text-right font-mono">
                Uptime: 14d 06h 22m • Last seen: Ready
            </div>

        </div>
    `;
}
