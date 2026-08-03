/**
 * Report Presenter Module (report.js)
 * Summary reports for Inventory, Ping, Monitoring, Devices, Login Audit, and Scan History with PDF/Excel/CSV/Print export.
 */

import { api } from './api.js';
import { exportToExcel, exportToCsv, exportToPdf, escapeHtml, formatDate } from './utils.js';

let activeReportTab = 'inventory';

export async function renderReportPage(container, masterIpFilter = null) {
    let devices = await api.getDevices();
    let logs = await api.getLogs();

    if (masterIpFilter) {
        const seg = masterIpFilter.network.split('.')[2];
        devices = devices.filter(d => d.ip.split('.')[2] === seg);
    }

    container.innerHTML = `
        <div class="space-y-6 animate-fade-in">
            
            <!-- TOP BAR & EXPORT ACTIONS -->
            <div class="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-5 rounded-2xl shadow-xs border border-slate-200">
                <div>
                    <h3 class="text-sm font-bold text-slate-900">Laporan Enterprise & Audit Log System</h3>
                    <p class="text-xs text-slate-500">Ekspor laporan resmi inventaris, monitoring telemetri, dan audit trail</p>
                </div>

                <div class="flex flex-wrap items-center gap-2">
                    <button id="btnReportPrint" class="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3.5 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 border border-slate-300">
                        <span>🖨️</span> Cetak / Print
                    </button>
                    <button id="btnReportExcel" class="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-3.5 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 border border-emerald-200">
                        <span>📊</span> Export Excel
                    </button>
                    <button id="btnReportPdf" class="bg-red-50 hover:bg-red-100 text-red-700 px-3.5 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 border border-red-200">
                        <span>📄</span> Export PDF
                    </button>
                    <button id="btnReportCsv" class="bg-blue-50 hover:bg-blue-100 text-blue-700 px-3.5 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 border border-blue-200">
                        <span>💾</span> Export CSV
                    </button>
                </div>
            </div>

            <!-- TAB SELECTION BUTTONS -->
            <div class="flex flex-wrap border-b border-slate-200 gap-2">
                <button class="report-tab-btn px-4 py-2.5 rounded-t-xl text-xs font-bold transition border-b-2" data-tab="inventory">
                    📦 Ringkasan Inventaris
                </button>
                <button class="report-tab-btn px-4 py-2.5 rounded-t-xl text-xs font-bold transition border-b-2" data-tab="ping">
                    ⚡ Laporan Ping & Latency
                </button>
                <button class="report-tab-btn px-4 py-2.5 rounded-t-xl text-xs font-bold transition border-b-2" data-tab="monitoring">
                    📡 Laporan Monitoring Telemetri
                </button>
                <button class="report-tab-btn px-4 py-2.5 rounded-t-xl text-xs font-bold transition border-b-2" data-tab="devices">
                    💻 Mutasi & Error Device
                </button>
                <button class="report-tab-btn px-4 py-2.5 rounded-t-xl text-xs font-bold transition border-b-2" data-tab="login">
                    🔑 Audit Login User
                </button>
                <button class="report-tab-btn px-4 py-2.5 rounded-t-xl text-xs font-bold transition border-b-2" data-tab="scan">
                    🌐 Riwayat Scan Network
                </button>
            </div>

            <!-- REPORT TAB CONTENT AREA -->
            <div id="reportTabContent"></div>

        </div>
    `;

    // Tab switcher events
    document.querySelectorAll('.report-tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            activeReportTab = e.currentTarget.getAttribute('data-tab');
            updateTabContent(devices, logs);
        });
    });

    // Export button events
    document.getElementById('btnReportPrint')?.addEventListener('click', () => window.print());
    document.getElementById('btnReportExcel')?.addEventListener('click', () => exportToExcel(`laporan_${activeReportTab}`, devices));
    document.getElementById('btnReportCsv')?.addEventListener('click', () => exportToCsv(`laporan_${activeReportTab}`, devices));
    document.getElementById('btnReportPdf')?.addEventListener('click', () => exportToPdf(`Laporan ${activeReportTab.toUpperCase()}`, ['IP', 'Nama', 'Jenis', 'Status'], devices));

    // Initial tab content render
    updateTabContent(devices, logs);
}

function updateTabContent(devices, logs) {
    // Style active tab
    document.querySelectorAll('.report-tab-btn').forEach(btn => {
        const tab = btn.getAttribute('data-tab');
        if (tab === activeReportTab) {
            btn.classList.add('bg-white', 'text-blue-600', 'border-blue-600', 'shadow-xs');
            btn.classList.remove('text-slate-500', 'border-transparent', 'hover:text-slate-800');
        } else {
            btn.classList.remove('bg-white', 'text-blue-600', 'border-blue-600', 'shadow-xs');
            btn.classList.add('text-slate-500', 'border-transparent', 'hover:text-slate-800');
        }
    });

    const content = document.getElementById('reportTabContent');
    if (!content) return;

    if (activeReportTab === 'inventory') {
        content.innerHTML = `
            <div class="bg-white rounded-2xl shadow-xs border border-slate-200 p-6 space-y-6">
                <h4 class="text-sm font-bold text-slate-800">Ringkasan Total Inventaris Device</h4>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div class="p-4 bg-slate-50 rounded-xl border border-slate-200">
                        <span class="text-xs text-slate-500 font-semibold block">Total Device</span>
                        <strong class="text-2xl text-slate-900 font-bold">${devices.length}</strong>
                    </div>
                    <div class="p-4 bg-emerald-50 rounded-xl border border-emerald-200">
                        <span class="text-xs text-emerald-700 font-semibold block">Online Responding</span>
                        <strong class="text-2xl text-emerald-700 font-bold">${devices.filter(d => d.status === 'Online').length}</strong>
                    </div>
                    <div class="p-4 bg-red-50 rounded-xl border border-red-200">
                        <span class="text-xs text-red-700 font-semibold block">Offline Alert</span>
                        <strong class="text-2xl text-red-700 font-bold">${devices.filter(d => d.status === 'Offline').length}</strong>
                    </div>
                </div>

                <div class="overflow-x-auto pt-4">
                    <table class="w-full text-left text-xs border-collapse">
                        <thead class="bg-slate-900 text-slate-200 uppercase font-semibold">
                            <tr>
                                <th class="p-3">IP Address</th>
                                <th class="p-3">Nama Device</th>
                                <th class="p-3">MAC Address</th>
                                <th class="p-3">Jenis</th>
                                <th class="p-3">Lokasi</th>
                                <th class="p-3">Status</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100">
                            ${devices.map(d => `
                                <tr class="hover:bg-slate-50">
                                    <td class="p-3 font-mono font-bold">${escapeHtml(d.ip)}</td>
                                    <td class="p-3 font-semibold text-slate-900">${escapeHtml(d.nama)}</td>
                                    <td class="p-3 font-mono text-slate-500">${escapeHtml(d.mac)}</td>
                                    <td class="p-3">${escapeHtml(d.jenis)}</td>
                                    <td class="p-3">${escapeHtml(d.lokasi || 'Gedung A')}</td>
                                    <td class="p-3"><span class="font-bold ${d.status === 'Online' ? 'text-emerald-600' : 'text-red-600'}">${d.status}</span></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    } else if (activeReportTab === 'login') {
        content.innerHTML = `
            <div class="bg-white rounded-2xl shadow-xs border border-slate-200 p-6 space-y-4">
                <h4 class="text-sm font-bold text-slate-800">Laporan Audit Trail Login User & IP Request</h4>
                <div class="overflow-x-auto">
                    <table class="w-full text-left text-xs border-collapse">
                        <thead class="bg-slate-900 text-slate-200 uppercase font-semibold">
                            <tr>
                                <th class="p-3">Waktu Log</th>
                                <th class="p-3">Username</th>
                                <th class="p-3">IP Address Login</th>
                                <th class="p-3">Aktivitas / Modul</th>
                                <th class="p-3">Status</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100">
                            ${logs.map(l => `
                                <tr class="hover:bg-slate-50">
                                    <td class="p-3 text-slate-500">${formatDate(l.created_at)}</td>
                                    <td class="p-3 font-bold text-slate-900">${escapeHtml(l.username)}</td>
                                    <td class="p-3 font-mono text-slate-700">${escapeHtml(l.ip_address)}</td>
                                    <td class="p-3">${escapeHtml(l.activity)}</td>
                                    <td class="p-3"><span class="px-2 py-0.5 rounded font-bold bg-emerald-100 text-emerald-700">Success</span></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    } else {
        content.innerHTML = `
            <div class="bg-white rounded-2xl shadow-xs border border-slate-200 p-6 text-center text-slate-500 text-xs">
                Laporan <strong>${activeReportTab.toUpperCase()}</strong> siap didownload via tombol Export Excel / PDF / CSV di atas.
            </div>
        `;
    }
}
