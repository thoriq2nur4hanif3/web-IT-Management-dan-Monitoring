/**
 * Daftar Perangkat Module (device.js)
 * Full CRUD, Table view with columns, password view toggle, search, filter, export Excel/PDF/CSV, import Excel.
 */

import { api } from './api.js';
import { ModalManager } from './modal.js';
import { DataTable } from './table.js';
import { showToast, showConfirm } from './notification.js';
import { escapeHtml, formatDate, exportToExcel, exportToCsv, exportToPdf } from './utils.js';

let dataTableInstance = null;
let currentDevices = [];

export async function renderDevicePage(container, masterIpFilter = null) {
    let devices = await api.getDevices();

    if (masterIpFilter) {
        const seg = masterIpFilter.network.split('.')[2];
        devices = devices.filter(d => d.ip.split('.')[2] === seg);
    }

    currentDevices = devices;

    container.innerHTML = `
        <div class="space-y-6 animate-fade-in">
            
            <!-- TOOLBAR -->
            <div class="flex flex-col lg:flex-row justify-between items-center gap-4 bg-white p-5 rounded-2xl shadow-xs border border-slate-200">
                
                <!-- Left: Search & Filter inputs -->
                <div class="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                    <div class="relative flex-1 sm:w-72">
                        <span class="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">🔍</span>
                        <input type="text" id="deviceSearchInput" placeholder="Cari IP, Nama, MAC, Hostname..." class="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white">
                    </div>

                    <select id="filterJenisSelect" class="bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="">Semua Jenis</option>
                        <option value="Komputer">Komputer</option>
                        <option value="Server">Server</option>
                        <option value="Printer">Printer</option>
                        <option value="Switch">Switch</option>
                        <option value="Router">Router</option>
                        <option value="Access Point">Access Point</option>
                        <option value="CCTV">CCTV</option>
                    </select>

                    <select id="filterStatusSelect" class="bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="">Semua Status</option>
                        <option value="Online">Online</option>
                        <option value="Offline">Offline</option>
                        <option value="Warning">Warning</option>
                    </select>
                </div>

                <!-- Right: Action Buttons -->
                <div class="flex flex-wrap items-center gap-2 w-full lg:w-auto justify-end">
                    <button id="btnImportExcel" class="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3.5 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 border border-slate-300">
                        <span>📥</span> Import Excel
                    </button>
                    <input type="file" id="excelFileInput" accept=".xlsx, .xls" class="hidden">

                    <button id="btnExportExcel" class="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-3.5 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 border border-emerald-200">
                        <span>📊</span> Export Excel
                    </button>

                    <button id="btnExportPdf" class="bg-red-50 hover:bg-red-100 text-red-700 px-3.5 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 border border-red-200">
                        <span>📄</span> Export PDF
                    </button>

                    <button id="btnExportCsv" class="bg-blue-50 hover:bg-blue-100 text-blue-700 px-3.5 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 border border-blue-200">
                        <span>💾</span> Export CSV
                    </button>

                    <button id="btnTambahDevice" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 shadow-sm shadow-blue-500/20">
                        <span>➕</span> Tambah Device
                    </button>
                </div>

            </div>

            <!-- DATA TABLE CONTAINER -->
            <div id="deviceTableContainer"></div>

        </div>
    `;

    // Table Headers Configuration
    const headers = [
        { key: 'ip', label: 'IP Address' },
        { key: 'nama', label: 'Nama Device & Hostname' },
        { key: 'mac', label: 'MAC & Vendor' },
        { key: 'lokasi', label: 'Lokasi & Ruangan' },
        { key: 'jenis', label: 'Jenis & OS' },
        { key: 'password', label: 'Password' },
        { key: 'status', label: 'Status & Ping' },
        { key: 'actions', label: 'Aksi' }
    ];

    // Instantiate DataTable
    dataTableInstance = new DataTable('deviceTableContainer', {
        headers,
        data: devices,
        pageSize: 8,
        renderRow: (dev) => {
            let statusBadge = '';
            if (dev.status === 'Online') {
                statusBadge = `<span class="bg-emerald-100 text-emerald-800 text-xs font-semibold px-2.5 py-1 rounded-full border border-emerald-200">● Online (${dev.response_time || 2}ms)</span>`;
            } else if (dev.status === 'Offline') {
                statusBadge = `<span class="bg-red-100 text-red-800 text-xs font-semibold px-2.5 py-1 rounded-full border border-red-200">● Offline</span>`;
            } else {
                statusBadge = `<span class="bg-yellow-100 text-yellow-800 text-xs font-semibold px-2.5 py-1 rounded-full border border-yellow-200">● Warning (${dev.response_time || 45}ms)</span>`;
            }

            return `
                <tr class="hover:bg-slate-50 transition border-b border-slate-100">
                    <td class="p-4 font-mono font-bold text-slate-800 text-xs">${escapeHtml(dev.ip)}</td>
                    <td class="p-4">
                        <div class="font-bold text-slate-900 text-xs">${escapeHtml(dev.nama)}</div>
                        <div class="text-xs text-slate-400 font-mono">${escapeHtml(dev.hostname || '-')}</div>
                    </td>
                    <td class="p-4">
                        <div class="font-mono text-xs text-slate-700">${escapeHtml(dev.mac)}</div>
                        <div class="text-xs text-slate-400">${escapeHtml(dev.vendor || '-')}</div>
                    </td>
                    <td class="p-4 text-xs">
                        <div class="font-medium text-slate-800">${escapeHtml(dev.lokasi || 'Gedung Utama')}</div>
                        <div class="text-slate-400">${escapeHtml(dev.ruangan || 'Server Room')}</div>
                    </td>
                    <td class="p-4 text-xs">
                        <span class="bg-slate-100 text-slate-700 font-semibold px-2 py-0.5 rounded border border-slate-200 inline-block mb-0.5">${escapeHtml(dev.jenis)}</span>
                        <div class="text-slate-400">${escapeHtml(dev.os || '-')}</div>
                    </td>
                    <td class="p-4 text-xs">
                        <div class="flex items-center gap-1">
                            <span id="pass-display-${dev.id}" class="font-mono text-slate-400">••••••••</span>
                            <button type="button" class="btn-toggle-pass text-slate-400 hover:text-blue-600 p-1" data-id="${dev.id}" title="Lihat Password">👁️</button>
                            <button type="button" class="btn-copy-pass text-slate-400 hover:text-slate-700 p-1" data-id="${dev.id}" title="Salin Password">📋</button>
                        </div>
                    </td>
                    <td class="p-4 text-xs">${statusBadge}</td>
                    <td class="p-4 text-center">
                        <div class="flex items-center justify-center gap-2">
                            <button type="button" class="btn-edit-dev bg-slate-100 hover:bg-blue-50 text-blue-600 p-2 rounded-xl transition border border-slate-200" data-id="${dev.id}" title="Edit Device">✏️</button>
                            <button type="button" class="btn-delete-dev bg-slate-100 hover:bg-red-50 text-red-600 p-2 rounded-xl transition border border-slate-200" data-id="${dev.id}" title="Hapus Device">🗑️</button>
                        </div>
                    </td>
                </tr>
            `;
        }
    });

    dataTableInstance.render();

    // Attach Action Listeners
    setupEvents();
}

function setupEvents() {
    // Search input listener
    document.getElementById('deviceSearchInput')?.addEventListener('input', applyFilters);
    document.getElementById('filterJenisSelect')?.addEventListener('change', applyFilters);
    document.getElementById('filterStatusSelect')?.addEventListener('change', applyFilters);

    // Tambah Device Button
    document.getElementById('btnTambahDevice')?.addEventListener('click', () => {
        ModalManager.openDeviceModal(null, async (formData) => {
            const res = await api.addDevice(formData);
            if (res && res.success) {
                showToast(res.message || "Perangkat berhasil ditambahkan!");
                refreshTable();
            }
        });
    });

    // Import Excel Button Trigger
    document.getElementById('btnImportExcel')?.addEventListener('click', () => {
        document.getElementById('excelFileInput')?.click();
    });

    document.getElementById('excelFileInput')?.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (evt) => {
            try {
                const data = new Uint8Array(evt.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
                const jsonData = XLSX.utils.sheet_to_json(firstSheet);
                
                if (jsonData && jsonData.length) {
                    jsonData.forEach(async (row) => {
                        await api.addDevice({
                            nama: row.Nama || row.nama || 'Imported Device',
                            hostname: row.Hostname || row.hostname || 'imported-dev',
                            ip: row.IP || row.ip || '192.168.1.100',
                            mac: row.MAC || row.mac || 'AA:BB:CC:DD:EE:99',
                            vendor: row.Vendor || 'Generic',
                            lokasi: row.Lokasi || 'Gedung Utama',
                            ruangan: row.Ruangan || 'Server Room',
                            jenis: row.Jenis || 'Komputer',
                            os: row.OS || 'Windows',
                            serial_number: row.SN || '-',
                            password: row.Password || 'pass123',
                            status: row.Status || 'Online'
                        });
                    });
                    showToast(`${jsonData.length} Perangkat berhasil diimport dari Excel!`);
                    refreshTable();
                }
            } catch (err) {
                alert("Gagal membaca file Excel: " + err.message);
            }
        };
        reader.readAsArrayBuffer(file);
    });

    // Export Buttons
    document.getElementById('btnExportExcel')?.addEventListener('click', () => {
        exportToExcel('daftar_perangkat', currentDevices);
    });

    document.getElementById('btnExportCsv')?.addEventListener('click', () => {
        exportToCsv('daftar_perangkat', currentDevices);
    });

    document.getElementById('btnExportPdf')?.addEventListener('click', () => {
        exportToPdf('Laporan Daftar Perangkat Inventaris IT', ['IP Address', 'Nama Device', 'MAC Address', 'Jenis', 'Status'], currentDevices);
    });

    // Delegate Table Row Action Listeners
    document.getElementById('deviceTableContainer')?.addEventListener('click', async (e) => {
        const target = e.target.closest('button');
        if (!target) return;

        const devId = parseInt(target.getAttribute('data-id'));
        if (!devId) return;

        const device = currentDevices.find(d => d.id === devId);
        if (!device) return;

        // Toggle Password
        if (target.classList.contains('btn-toggle-pass')) {
            const span = document.getElementById(`pass-display-${devId}`);
            if (span) {
                if (span.textContent === '••••••••') {
                    span.textContent = device.password;
                    span.classList.remove('text-slate-400');
                    span.classList.add('text-blue-700', 'font-bold');
                    target.textContent = '🙈';
                } else {
                    span.textContent = '••••••••';
                    span.classList.remove('text-blue-700', 'font-bold');
                    span.classList.add('text-slate-400');
                    target.textContent = '👁️';
                }
            }
        }

        // Copy Password
        if (target.classList.contains('btn-copy-pass')) {
            navigator.clipboard.writeText(device.password).then(() => {
                showToast("Password disalin ke clipboard!");
            });
        }

        // Edit Device
        if (target.classList.contains('btn-edit-dev')) {
            ModalManager.openDeviceModal(device, async (formData) => {
                const res = await api.updateDevice(devId, formData);
                if (res && res.success) {
                    showToast(res.message || "Perangkat diperbarui!");
                    refreshTable();
                }
            });
        }

        // Delete Device
        if (target.classList.contains('btn-delete-dev')) {
            const confirmed = await showConfirm(`Hapus Device?`, `Apakah Anda yakin ingin menghapus "${device.nama}"?`);
            if (confirmed) {
                const res = await api.deleteDevice(devId);
                if (res && res.success) {
                    showToast("Perangkat berhasil dihapus.");
                    refreshTable();
                }
            }
        }
    });
}

function applyFilters() {
    const term = document.getElementById('deviceSearchInput')?.value.toLowerCase().trim() || '';
    const jenis = document.getElementById('filterJenisSelect')?.value || '';
    const status = document.getElementById('filterStatusSelect')?.value || '';

    const filtered = currentDevices.filter(d => {
        const matchesTerm = d.nama.toLowerCase().includes(term) ||
                            d.ip.toLowerCase().includes(term) ||
                            d.mac.toLowerCase().includes(term) ||
                            (d.hostname && d.hostname.toLowerCase().includes(term));
        const matchesJenis = !jenis || d.jenis === jenis;
        const matchesStatus = !status || d.status === status;

        return matchesTerm && matchesJenis && matchesStatus;
    });

    if (dataTableInstance) {
        dataTableInstance.setData(filtered);
    }
}

async function refreshTable() {
    currentDevices = await api.getDevices();
    applyFilters();
}
