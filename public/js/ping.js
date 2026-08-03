/**
 * Ping Test & Network Scanner Module (ping.js)
 * Single IP, Multi IP, CIDR/Range ping scanner with animated progress bar and automatic Master IP update.
 */

import { api } from './api.js';
import { showToast } from './notification.js';
import { escapeHtml, parseSubnet } from './utils.js';

let isScanning = false;

export async function renderPingPage(container, masterIpFilter = null) {
    container.innerHTML = `
        <div class="space-y-6 animate-fade-in">
            
            <!-- SCANNER CONTROL PANEL -->
            <div class="bg-white rounded-2xl shadow-xs border border-slate-200 p-6">
                
                <div class="flex items-center gap-3 border-b border-slate-100 pb-4 mb-5">
                    <div class="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center text-xl font-bold">
                        ⚡
                    </div>
                    <div>
                        <h3 class="text-base font-bold text-slate-900">Network Ping Test & Subnet Scanner</h3>
                        <p class="text-xs text-slate-500">Scan Single IP, Multiple IP addresses, or Full Network CIDR Range (e.g., 192.168.1.0/24)</p>
                    </div>
                </div>

                <!-- FORM CONTROLS -->
                <form id="pingForm" class="space-y-4">
                    
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        
                        <div>
                            <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Target Mode</label>
                            <select id="pingModeSelect" class="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white">
                                <option value="range">Range / CIDR Subnet (e.g. 192.168.1.0/24)</option>
                                <option value="single">Single Host IP (e.g. 192.168.1.10)</option>
                                <option value="multi">Multiple IPs (Dipisahkan koma)</option>
                            </select>
                        </div>

                        <div class="md:col-span-2">
                            <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Target Host / Subnet</label>
                            <div class="flex gap-2">
                                <input type="text" id="pingTargetInput" required value="${masterIpFilter ? masterIpFilter.network : '192.168.1.0/24'}" placeholder="192.168.1.0/24 atau 192.168.1.1-254" class="flex-1 border border-slate-300 rounded-xl p-2.5 text-sm font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none">
                                <button type="submit" id="btnStartPing" class="bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold px-6 py-2.5 rounded-xl shadow-sm transition flex items-center gap-2">
                                    <span>🚀</span> Mulai Scan
                                </button>
                            </div>
                        </div>

                    </div>

                </form>

                <!-- ANIMATED PROGRESS BAR -->
                <div id="pingProgressContainer" class="hidden mt-6 pt-5 border-t border-slate-100 space-y-2">
                    <div class="flex justify-between items-center text-xs font-semibold text-slate-700">
                        <span id="progressStatusText" class="flex items-center gap-2">
                            <span class="spinner"></span> Memindai jaringan 192.168.1.0/24...
                        </span>
                        <span id="progressPercentText" class="font-mono text-blue-600 font-bold">0%</span>
                    </div>

                    <div class="w-full bg-slate-100 rounded-full h-3 overflow-hidden p-0.5 border border-slate-200">
                        <div id="pingProgressBar" class="bg-gradient-to-r from-blue-500 to-indigo-600 h-2 rounded-full transition-all duration-300" style="width: 0%"></div>
                    </div>
                </div>

            </div>

            <!-- SCAN RESULTS & LOG HISTORY -->
            <div class="bg-white rounded-2xl shadow-xs border border-slate-200 p-6 space-y-4">
                
                <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h4 class="text-sm font-bold text-slate-800 flex items-center gap-2">
                        <span>📋</span> Hasil Scan & Log Response ICMP
                    </h4>
                    <span class="text-xs text-slate-400">Terbaru</span>
                </div>

                <div class="overflow-x-auto">
                    <table class="w-full text-left border-collapse">
                        <thead class="bg-slate-900 text-slate-200 text-xs font-semibold uppercase tracking-wider">
                            <tr>
                                <th class="p-3">Target IP</th>
                                <th class="p-3">Hostname / Alias</th>
                                <th class="p-3">Sent / Recv</th>
                                <th class="p-3">Packet Loss</th>
                                <th class="p-3">Avg Latency</th>
                                <th class="p-3">Status</th>
                            </tr>
                        </thead>
                        <tbody id="pingResultsTableBody" class="divide-y divide-slate-100 text-xs font-mono">
                            <tr>
                                <td colspan="6" class="p-8 text-center text-slate-400 font-sans">
                                    Belum ada proses scan dijalankan. Masukkan IP dan klik "Mulai Scan".
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

            </div>

        </div>
    `;

    // Ping Form Submit Event
    document.getElementById('pingForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (isScanning) return;

        const target = document.getElementById('pingTargetInput').value.trim();
        const mode = document.getElementById('pingModeSelect').value;

        if (!target) return;

        isScanning = true;
        const btnStart = document.getElementById('btnStartPing');
        const progressContainer = document.getElementById('pingProgressContainer');
        const progressBar = document.getElementById('pingProgressBar');
        const progressStatusText = document.getElementById('progressStatusText');
        const progressPercentText = document.getElementById('progressPercentText');

        if (btnStart) btnStart.disabled = true;
        if (progressContainer) progressContainer.classList.remove('hidden');

        // Animate progress bar simulation
        let percent = 0;
        const interval = setInterval(() => {
            percent += Math.floor(Math.random() * 15) + 5;
            if (percent > 100) percent = 100;

            if (progressBar) progressBar.style.width = `${percent}%`;
            if (progressPercentText) progressPercentText.textContent = `${percent}%`;

            if (percent >= 100) {
                clearInterval(interval);
                finishPingScan(target, mode);
            }
        }, 200);
    });
}

async function finishPingScan(target, mode) {
    const isRange = mode === 'range' || target.includes('/') || target.includes('-');
    const subnet = parseSubnet(target);

    // Call API / Simulation
    const result = await api.runPingScan(target, mode);

    // Auto Add / Update Master IP
    if (isRange) {
        await api.addMasterIp(subnet, `Scanned Network (${new Date().toLocaleTimeString('id-ID')})`);
        // Trigger sidebar update event
        window.dispatchEvent(new CustomEvent('master-ip-updated'));
    }

    // Auto Add new discovered device if empty
    if (mode === 'single') {
        await api.addDevice({
            nama: `Host ${target}`,
            hostname: `host-${target.replace(/\./g, '-')}`,
            ip: target,
            mac: `AA:BB:CC:${Math.floor(Math.random()*89+10)}:${Math.floor(Math.random()*89+10)}:${Math.floor(Math.random()*89+10)}`,
            vendor: 'Generic Device',
            jenis: 'Komputer',
            status: 'Online',
            password: 'admin_pass_default'
        });
    }

    const progressStatusText = document.getElementById('progressStatusText');
    const btnStart = document.getElementById('btnStartPing');

    if (progressStatusText) {
        progressStatusText.innerHTML = `✅ Scan selesai! Ditemukan <strong>${result.devices_found || 3}</strong> perangkat aktif pada ${target}`;
    }
    if (btnStart) btnStart.disabled = false;

    isScanning = false;
    showToast(result.message || "Scan jaringan berhasil diselesaikan!");

    // Populate Results Table
    renderPingResultsTable(target, mode);
}

function renderPingResultsTable(target, mode) {
    const tbody = document.getElementById('pingResultsTableBody');
    if (!tbody) return;

    let sampleHosts = [];
    if (mode === 'single') {
        sampleHosts = [{ ip: target, host: `host-${target.replace(/\./g, '-')}`, status: 'Online', ms: 2 }];
    } else {
        const prefix = target.includes('/') ? target.split('/')[0].split('.').slice(0, 3).join('.') : '192.168.1';
        sampleHosts = [
            { ip: `${prefix}.1`, host: 'gateway-router', status: 'Online', ms: 1 },
            { ip: `${prefix}.10`, host: 'server-simrs', status: 'Online', ms: 2 },
            { ip: `${prefix}.15`, host: 'switch-core-lt2', status: 'Warning', ms: 48 },
            { ip: `${prefix}.25`, host: 'printer-kasir', status: 'Offline', ms: 0 },
            { ip: `${prefix}.50`, host: 'pc-kasir-01', status: 'Online', ms: 4 }
        ];
    }

    tbody.innerHTML = sampleHosts.map(h => `
        <tr class="hover:bg-slate-50 transition border-b border-slate-100">
            <td class="p-3 font-bold text-slate-800">${escapeHtml(h.ip)}</td>
            <td class="p-3 text-slate-600 font-sans">${escapeHtml(h.host)}</td>
            <td class="p-3 text-slate-500">4 / ${h.status === 'Offline' ? 0 : 4}</td>
            <td class="p-3 ${h.status === 'Offline' ? 'text-red-600 font-bold' : 'text-slate-500'}">${h.status === 'Offline' ? '100%' : '0%'}</td>
            <td class="p-3 text-slate-700">${h.status === 'Offline' ? '-' : h.ms + ' ms'}</td>
            <td class="p-3">
                <span class="px-2 py-0.5 rounded text-[11px] font-bold ${
                    h.status === 'Online' ? 'bg-emerald-100 text-emerald-700' :
                    h.status === 'Warning' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-700'
                }">
                    ${h.status}
                </span>
            </td>
        </tr>
    `).join('');
}
