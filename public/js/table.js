/**
 * Dynamic Table Component (table.js)
 * Provides reusable sorting, pagination, search rendering, and action handlers.
 */

import { escapeHtml } from './utils.js';

export class DataTable {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        this.headers = options.headers || [];
        this.data = options.data || [];
        this.pageSize = options.pageSize || 10;
        this.currentPage = 1;
        this.sortColumn = null;
        this.sortDirection = 'asc';
        this.renderRow = options.renderRow || null;
        this.emptyMessage = options.emptyMessage || 'Tidak ada data ditemukan.';
    }

    setData(newData) {
        this.data = newData;
        this.currentPage = 1;
        this.render();
    }

    getSortedAndPaginatedData() {
        let result = [...this.data];

        // Sorting
        if (this.sortColumn !== null) {
            result.sort((a, b) => {
                let valA = a[this.sortColumn];
                let valB = b[this.sortColumn];

                if (typeof valA === 'string') valA = valA.toLowerCase();
                if (typeof valB === 'string') valB = valB.toLowerCase();

                if (valA < valB) return this.sortDirection === 'asc' ? -1 : 1;
                if (valA > valB) return this.sortDirection === 'asc' ? 1 : -1;
                return 0;
            });
        }

        // Pagination
        const totalItems = result.length;
        const totalPages = Math.ceil(totalItems / this.pageSize) || 1;
        if (this.currentPage > totalPages) this.currentPage = totalPages;

        const startIndex = (this.currentPage - 1) * this.pageSize;
        const pageData = result.slice(startIndex, startIndex + this.pageSize);

        return { pageData, totalItems, totalPages };
    }

    render() {
        if (!this.container) return;

        const { pageData, totalItems, totalPages } = this.getSortedAndPaginatedData();

        let tableHtml = `
            <div class="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden">
                <div class="overflow-x-auto">
                    <table class="w-full text-left border-collapse">
                        <thead class="bg-slate-900 text-slate-200 text-xs font-semibold uppercase tracking-wider">
                            <tr>
                                ${this.headers.map(h => `
                                    <th class="p-4 cursor-pointer hover:bg-slate-800 transition text-slate-300 select-none" data-key="${h.key}">
                                        <div class="flex items-center gap-1.5">
                                            <span>${escapeHtml(h.label)}</span>
                                            ${this.sortColumn === h.key ? (this.sortDirection === 'asc' ? '▲' : '▼') : ''}
                                        </div>
                                    </th>
                                `).join('')}
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100 text-sm">
        `;

        if (pageData.length === 0) {
            tableHtml += `
                <tr>
                    <td colspan="${this.headers.length}" class="p-8 text-center text-slate-500 font-medium">
                        <div class="flex flex-col items-center justify-center gap-2">
                            <span class="text-2xl">🔍</span>
                            <p>${escapeHtml(this.emptyMessage)}</p>
                        </div>
                    </td>
                </tr>
            `;
        } else {
            pageData.forEach(item => {
                if (this.renderRow) {
                    tableHtml += this.renderRow(item);
                }
            });
        }

        tableHtml += `
                        </tbody>
                    </table>
                </div>

                <!-- Pagination Footer -->
                <div class="p-4 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
                    <div>
                        Menampilkan <strong>${totalItems ? (this.currentPage - 1) * this.pageSize + 1 : 0}</strong> - 
                        <strong>${Math.min(this.currentPage * this.pageSize, totalItems)}</strong> dari 
                        <strong>${totalItems}</strong> data
                    </div>

                    <div class="flex items-center gap-2">
                        <button class="btn-prev-page px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition" ${this.currentPage === 1 ? 'disabled' : ''}>
                            &laquo; Prev
                        </button>
                        <span class="px-2 font-semibold">Halaman ${this.currentPage} / ${totalPages}</span>
                        <button class="btn-next-page px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition" ${this.currentPage >= totalPages ? 'disabled' : ''}>
                            Next &raquo;
                        </button>
                    </div>
                </div>
            </div>
        `;

        this.container.innerHTML = tableHtml;
        this.attachEvents();
    }

    attachEvents() {
        // Sort click
        this.container.querySelectorAll('th[data-key]').forEach(th => {
            th.addEventListener('click', () => {
                const key = th.getAttribute('data-key');
                if (this.sortColumn === key) {
                    this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
                } else {
                    this.sortColumn = key;
                    this.sortDirection = 'asc';
                }
                this.render();
            });
        });

        // Pagination buttons
        const btnPrev = this.container.querySelector('.btn-prev-page');
        const btnNext = this.container.querySelector('.btn-next-page');

        if (btnPrev) {
            btnPrev.addEventListener('click', () => {
                if (this.currentPage > 1) {
                    this.currentPage--;
                    this.render();
                }
            });
        }

        if (btnNext) {
            btnNext.addEventListener('click', () => {
                const totalPages = Math.ceil(this.data.length / this.pageSize);
                if (this.currentPage < totalPages) {
                    this.currentPage++;
                    this.render();
                }
            });
        }
    }
}
