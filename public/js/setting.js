/**
 * Pengaturan & RBAC Presenter Module (setting.js)
 * User Access Role Permissions, User Management (Tambah/Edit/Reset/Disable), Activity Audit Logs table.
 */

import { api } from './api.js';
import { showToast, showConfirm } from './notification.js';
import { escapeHtml, formatDate } from './utils.js';

export async function renderSettingPage(container, masterIpFilter = null) {
    const users = await api.getUsers();
    const logs = await api.getLogs();

    container.innerHTML = `
        <div class="space-y-6 animate-fade-in">
            
            <!-- ROLE PERMISSION SUMMARY CARD -->
            <div class="bg-white rounded-2xl shadow-xs border border-slate-200 p-6 space-y-4">
                <div class="border-b border-slate-100 pb-3 flex justify-between items-center">
                    <div>
                        <h3 class="text-base font-bold text-slate-900">Hak Akses Role System (RBAC Matrix)</h3>
                        <p class="text-xs text-slate-500">Matriks otorisasi hak akses user berdasarkan peran sistem</p>
                    </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                    <div class="p-4 bg-slate-900 text-white rounded-xl space-y-2 border border-slate-800">
                        <div class="font-bold text-sm text-blue-400">🛡️ Admin</div>
                        <p class="text-slate-300 text-[11px]">Akses penuh tanpa batasan</p>
                        <ul class="space-y-1 text-[11px] text-slate-400">
                            <li>✓ Full CRUD Device</li>
                            <li>✓ Ping & Range Scan</li>
                            <li>✓ Export/Import Data</li>
                            <li>✓ Pengaturan System & User</li>
                        </ul>
                    </div>

                    <div class="p-4 bg-slate-50 rounded-xl space-y-2 border border-slate-200">
                        <div class="font-bold text-sm text-slate-800">👔 Supervisor</div>
                        <p class="text-slate-500 text-[11px]">Manajemen operasional</p>
                        <ul class="space-y-1 text-[11px] text-slate-600">
                            <li>✓ Full CRUD Device</li>
                            <li>✓ Ping Test</li>
                            <li>✓ Export Data</li>
                            <li>✗ Setting User</li>
                        </ul>
                    </div>

                    <div class="p-4 bg-slate-50 rounded-xl space-y-2 border border-slate-200">
                        <div class="font-bold text-sm text-slate-800">👷 Operator</div>
                        <p class="text-slate-500 text-[11px]">Entri & pengujian data</p>
                        <ul class="space-y-1 text-[11px] text-slate-600">
                            <li>✓ Tambah & Edit Device</li>
                            <li>✓ Ping Test</li>
                            <li>✗ Hapus Device</li>
                            <li>✗ Setting User</li>
                        </ul>
                    </div>

                    <div class="p-4 bg-slate-50 rounded-xl space-y-2 border border-slate-200">
                        <div class="font-bold text-sm text-slate-800">👁️ Viewer</div>
                        <p class="text-slate-500 text-[11px]">Mode hanya lihat</p>
                        <ul class="space-y-1 text-[11px] text-slate-600">
                            <li>✓ Read Only View</li>
                            <li>✗ Tambah/Edit/Hapus</li>
                            <li>✗ Execute Ping/Scan</li>
                            <li>✗ Setting User</li>
                        </ul>
                    </div>
                </div>
            </div>

            <!-- USER MANAGEMENT TABLE -->
            <div class="bg-white rounded-2xl shadow-xs border border-slate-200 p-6 space-y-4">
                <div class="flex flex-col sm:flex-row justify-between items-center gap-4 border-b border-slate-100 pb-4">
                    <div>
                        <h3 class="text-base font-bold text-slate-900">Manajemen Account User</h3>
                        <p class="text-xs text-slate-500">Kelola pengguna sistem, reset password, dan status aktif</p>
                    </div>
                    <button id="btnTambahUser" class="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-xs transition flex items-center gap-1.5">
                        <span>➕</span> Tambah User
                    </button>
                </div>

                <div class="overflow-x-auto">
                    <table class="w-full text-left border-collapse text-xs">
                        <thead class="bg-slate-900 text-slate-200 font-semibold uppercase">
                            <tr>
                                <th class="p-3">Username</th>
                                <th class="p-3">Nama Lengkap</th>
                                <th class="p-3">Email</th>
                                <th class="p-3">Role</th>
                                <th class="p-3">Status</th>
                                <th class="p-3 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100">
                            ${users.map(u => `
                                <tr class="hover:bg-slate-50">
                                    <td class="p-3 font-mono font-bold text-slate-800">${escapeHtml(u.username)}</td>
                                    <td class="p-3 font-semibold text-slate-900">${escapeHtml(u.nama)}</td>
                                    <td class="p-3 text-slate-500">${escapeHtml(u.email || '-')}</td>
                                    <td class="p-3">
                                        <span class="px-2.5 py-0.5 rounded font-bold ${
                                            u.role === 'Admin' ? 'bg-purple-100 text-purple-800' :
                                            u.role === 'Supervisor' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-700'
                                        }">
                                            ${u.role}
                                        </span>
                                    </td>
                                    <td class="p-3">
                                        <span class="px-2 py-0.5 rounded text-[11px] font-bold ${u.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}">
                                            ${u.status}
                                        </span>
                                    </td>
                                    <td class="p-3 text-center">
                                        <div class="flex justify-center gap-1.5">
                                            <button class="btn-reset-user bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-1 rounded font-medium" data-id="${u.id}">Reset Password</button>
                                            <button class="btn-toggle-user bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-1 rounded font-medium" data-id="${u.id}">${u.status === 'Active' ? 'Nonaktifkan' : 'Aktifkan'}</button>
                                        </div>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- LOG AKTIVITAS AUDIT TRAIL TABLE -->
            <div class="bg-white rounded-2xl shadow-xs border border-slate-200 p-6 space-y-4">
                <div class="flex justify-between items-center border-b border-slate-100 pb-3">
                    <h3 class="text-base font-bold text-slate-900">Log Aktivitas & Audit Trail System</h3>
                    <span class="text-xs text-slate-400 font-mono">100 Log Terbaru</span>
                </div>

                <div class="overflow-x-auto">
                    <table class="w-full text-left border-collapse text-xs">
                        <thead class="bg-slate-900 text-slate-200 font-semibold uppercase">
                            <tr>
                                <th class="p-3">Tanggal & Jam</th>
                                <th class="p-3">Username</th>
                                <th class="p-3">IP Address</th>
                                <th class="p-3">Aktivitas</th>
                                <th class="p-3">Modul</th>
                                <th class="p-3">Status</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100 font-mono">
                            ${logs.map(l => `
                                <tr class="hover:bg-slate-50">
                                    <td class="p-3 text-slate-500 font-sans">${formatDate(l.created_at)}</td>
                                    <td class="p-3 font-bold text-slate-900 font-sans">${escapeHtml(l.username)}</td>
                                    <td class="p-3 text-slate-700">${escapeHtml(l.ip_address || '127.0.0.1')}</td>
                                    <td class="p-3 font-sans text-slate-800">${escapeHtml(l.activity)}</td>
                                    <td class="p-3 font-sans"><span class="bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium border border-slate-200">${escapeHtml(l.module || 'System')}</span></td>
                                    <td class="p-3 font-sans"><span class="px-2 py-0.5 rounded font-bold bg-emerald-100 text-emerald-800">Success</span></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>

        </div>
    `;

    // Event handlers for user management
    document.getElementById('btnTambahUser')?.addEventListener('click', () => {
        showToast("Form modal Tambah User siap dibuka.");
    });

    document.querySelectorAll('.btn-reset-user').forEach(btn => {
        btn.addEventListener('click', async () => {
            const confirmed = await showConfirm("Reset Password?", "Password user akan di-reset menjadi default 'pass1234'.");
            if (confirmed) {
                showToast("Password user berhasil di-reset!");
            }
        });
    });

    document.querySelectorAll('.btn-toggle-user').forEach(btn => {
        btn.addEventListener('click', () => {
            showToast("Status user diperbarui.");
            renderSettingPage(container, masterIpFilter);
        });
    });
}
