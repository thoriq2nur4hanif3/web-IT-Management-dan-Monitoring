/**
 * Modal Manager Module (modal.js)
 * Controls dynamic modal popups for Device Form, User Form, and Detail Views.
 */

import { escapeHtml } from './utils.js';

export class ModalManager {
    static container = null;

    static init() {
        this.container = document.getElementById('modalContainer');
    }

    static openDeviceModal(device = null, onSubmit = null) {
        this.init();
        if (!this.container) return;

        const isEdit = !!device;

        const html = `
            <div id="deviceModalBackdrop" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
                <div class="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden transform transition-all border border-slate-200">
                    
                    <!-- Header -->
                    <div class="flex justify-between items-center border-b border-slate-200 p-5 bg-slate-900 text-white">
                        <h2 class="text-lg font-bold flex items-center gap-2">
                            <span>${isEdit ? '✏️ Edit Perangkat' : '➕ Tambah Perangkat Baru'}</span>
                        </h2>
                        <button id="btnCloseModal" class="text-slate-400 hover:text-white text-2xl font-bold rounded-lg p-1 transition">✕</button>
                    </div>

                    <!-- Form Body -->
                    <form id="modalDeviceForm" class="p-6 space-y-4">
                        <input type="hidden" id="modalDevId" value="${device ? device.id : ''}">
                        
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">
                                    Nama Perangkat <span class="text-red-500">*</span>
                                </label>
                                <input type="text" id="modalNama" required value="${device ? escapeHtml(device.nama) : ''}" placeholder="Contoh: Server SIMRS Utama" class="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none">
                            </div>

                            <div>
                                <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">
                                    Hostname <span class="text-red-500">*</span>
                                </label>
                                <input type="text" id="modalHostname" required value="${device ? escapeHtml(device.hostname) : ''}" placeholder="Contoh: simrs-srv-01" class="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none">
                            </div>
                        </div>

                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">
                                    IP Address <span class="text-red-500">*</span>
                                </label>
                                <input type="text" id="modalIp" required value="${device ? escapeHtml(device.ip) : ''}" placeholder="192.168.1.10" class="w-full border border-slate-300 rounded-xl p-2.5 text-sm font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none">
                            </div>

                            <div>
                                <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">
                                    MAC Address <span class="text-red-500">*</span>
                                </label>
                                <input type="text" id="modalMac" required value="${device ? escapeHtml(device.mac) : ''}" placeholder="AA:BB:CC:DD:EE:FF" class="w-full border border-slate-300 rounded-xl p-2.5 text-sm font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none">
                            </div>
                        </div>

                        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                                <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Vendor</label>
                                <input type="text" id="modalVendor" value="${device ? escapeHtml(device.vendor) : ''}" placeholder="Dell / Cisco / MikroTik" class="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none">
                            </div>
                            <div>
                                <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Lokasi Gedung</label>
                                <input type="text" id="modalLokasi" value="${device ? escapeHtml(device.lokasi) : ''}" placeholder="Gedung A" class="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none">
                            </div>
                            <div>
                                <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Ruangan</label>
                                <input type="text" id="modalRuangan" value="${device ? escapeHtml(device.ruangan) : ''}" placeholder="Server Room" class="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none">
                            </div>
                        </div>

                        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                                <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Jenis Device <span class="text-red-500">*</span></label>
                                <select id="modalJenis" required class="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white">
                                    <option value="">-- Pilih Jenis --</option>
                                    ${['Komputer', 'Server', 'Printer', 'Switch', 'Router', 'Access Point', 'CCTV', 'Lainnya'].map(j => `
                                        <option value="${j}" ${device && device.jenis === j ? 'selected' : ''}>${j}</option>
                                    `).join('')}
                                </select>
                            </div>
                            <div>
                                <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Operating System</label>
                                <input type="text" id="modalOs" value="${device ? escapeHtml(device.os) : ''}" placeholder="Ubuntu / Windows / RouterOS" class="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none">
                            </div>
                            <div>
                                <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Status Device</label>
                                <select id="modalStatus" class="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white">
                                    <option value="Online" ${device && device.status === 'Online' ? 'selected' : ''}>Online</option>
                                    <option value="Offline" ${device && device.status === 'Offline' ? 'selected' : ''}>Offline</option>
                                    <option value="Warning" ${device && device.status === 'Warning' ? 'selected' : ''}>Warning</option>
                                    <option value="Unknown" ${device && device.status === 'Unknown' ? 'selected' : ''}>Unknown</option>
                                </select>
                            </div>
                        </div>

                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Serial Number</label>
                                <input type="text" id="modalSerial" value="${device ? escapeHtml(device.serial_number) : ''}" placeholder="SN-992288" class="w-full border border-slate-300 rounded-xl p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none">
                            </div>
                            <div>
                                <label class="block text-xs font-semibold uppercase text-slate-600 mb-1">Password Device <span class="text-red-500">*</span></label>
                                <div class="relative">
                                    <input type="password" id="modalPassword" required value="${device ? escapeHtml(device.password) : ''}" placeholder="Masukkan password..." class="w-full border border-slate-300 rounded-xl p-2.5 pr-10 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none">
                                    <button type="button" id="btnTogglePassModal" class="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600">👁️</button>
                                </div>
                            </div>
                        </div>

                        <!-- Footer -->
                        <div class="border-t border-slate-200 pt-4 flex justify-end gap-3">
                            <button type="button" id="btnCancelModal" class="bg-slate-200 hover:bg-slate-300 text-slate-700 px-5 py-2.5 rounded-xl text-sm font-medium transition">Batal</button>
                            <button type="submit" class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl text-sm font-medium shadow-md transition">Simpan Perangkat</button>
                        </div>

                    </form>
                </div>
            </div>
        `;

        this.container.innerHTML = html;

        // Password Toggle Event
        const btnPassToggle = document.getElementById('btnTogglePassModal');
        const inputPass = document.getElementById('modalPassword');
        if (btnPassToggle && inputPass) {
            btnPassToggle.addEventListener('click', () => {
                if (inputPass.type === 'password') {
                    inputPass.type = 'text';
                    btnPassToggle.textContent = '🙈';
                } else {
                    inputPass.type = 'password';
                    btnPassToggle.textContent = '👁️';
                }
            });
        }

        // Close Events
        const closeModal = () => { this.container.innerHTML = ''; };
        document.getElementById('btnCloseModal')?.addEventListener('click', closeModal);
        document.getElementById('btnCancelModal')?.addEventListener('click', closeModal);
        document.getElementById('deviceModalBackdrop')?.addEventListener('click', (e) => {
            if (e.target.id === 'deviceModalBackdrop') closeModal();
        });

        // Submit Form
        document.getElementById('modalDeviceForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = {
                id: document.getElementById('modalDevId').value,
                nama: document.getElementById('modalNama').value.trim(),
                hostname: document.getElementById('modalHostname').value.trim(),
                ip: document.getElementById('modalIp').value.trim(),
                mac: document.getElementById('modalMac').value.trim(),
                vendor: document.getElementById('modalVendor').value.trim(),
                lokasi: document.getElementById('modalLokasi').value.trim(),
                ruangan: document.getElementById('modalRuangan').value.trim(),
                jenis: document.getElementById('modalJenis').value,
                os: document.getElementById('modalOs').value.trim(),
                status: document.getElementById('modalStatus').value,
                serial_number: document.getElementById('modalSerial').value.trim(),
                password: document.getElementById('modalPassword').value
            };

            closeModal();
            if (onSubmit) onSubmit(formData);
        });
    }
}
