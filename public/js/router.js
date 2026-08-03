/**
 * SPA Router Module (router.js)
 * Manages single-page navigation and active sidebar routes without page reload.
 */

import { renderDashboardPage } from './dashboard.js';
import { renderDevicePage } from './device.js';
import { renderMonitoringPage } from './monitoring.js';
import { renderPingPage } from './ping.js';
import { renderReportPage } from './report.js';
import { renderSettingPage } from './setting.js';

export class Router {
    static currentRoute = 'dashboard';
    static activeMasterIpFilter = null; // Filter network e.g. 192.168.1.0/24

    static init() {
        // Navigation button listeners
        document.querySelectorAll('.nav-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const route = e.currentTarget.getAttribute('data-route');
                if (route) {
                    this.navigate(route);
                }
            });
        });

        // Initial Route load
        this.navigate(this.currentRoute);
    }

    static setMasterIpFilter(masterIp) {
        this.activeMasterIpFilter = masterIp;
        this.updateMasterIpFilterUI();
        // Re-render current page with active filter
        this.navigate(this.currentRoute);
    }

    static clearMasterIpFilter() {
        this.activeMasterIpFilter = null;
        this.updateMasterIpFilterUI();
        this.navigate(this.currentRoute);
    }

    static updateMasterIpFilterUI() {
        const badge = document.getElementById('masterIpFilterBadge');
        const text = document.getElementById('activeNetworkText');
        if (badge && text) {
            if (this.activeMasterIpFilter) {
                badge.classList.remove('hidden');
                badge.classList.add('flex');
                text.textContent = this.activeMasterIpFilter.network;
            } else {
                badge.classList.add('hidden');
                badge.classList.remove('flex');
            }
        }
    }

    static navigate(route) {
        this.currentRoute = route;

        // Update active sidebar styling
        document.querySelectorAll('.nav-item').forEach(btn => {
            const btnRoute = btn.getAttribute('data-route');
            if (btnRoute === route) {
                btn.classList.add('bg-blue-600', 'text-white', 'shadow-md', 'shadow-blue-500/20');
                btn.classList.remove('text-slate-400', 'hover:bg-slate-800');
            } else {
                btn.classList.remove('bg-blue-600', 'text-white', 'shadow-md', 'shadow-blue-500/20');
                btn.classList.add('text-slate-400', 'hover:bg-slate-800');
            }
        });

        // Update Header Title
        const titleEl = document.getElementById('pageTitle');
        const titleMap = {
            dashboard: 'Dashboard Inventaris & Network Health',
            device: 'Daftar Perangkat & Manajemen Inventaris',
            monitoring: 'Realtime Network Performance Monitoring',
            ping: 'Ping Test & Network Scanner',
            report: 'Laporan Audit & Analisis Inventaris',
            setting: 'Pengaturan Hak Akses & System Logs'
        };
        if (titleEl) {
            titleEl.textContent = titleMap[route] || 'Dashboard';
        }

        // Render Page View into #app-content
        const container = document.getElementById('app-content');
        if (!container) return;

        switch (route) {
            case 'dashboard':
                renderDashboardPage(container, this.activeMasterIpFilter);
                break;
            case 'device':
                renderDevicePage(container, this.activeMasterIpFilter);
                break;
            case 'monitoring':
                renderMonitoringPage(container, this.activeMasterIpFilter);
                break;
            case 'ping':
                renderPingPage(container, this.activeMasterIpFilter);
                break;
            case 'report':
                renderReportPage(container, this.activeMasterIpFilter);
                break;
            case 'setting':
                renderSettingPage(container, this.activeMasterIpFilter);
                break;
            default:
                renderDashboardPage(container, this.activeMasterIpFilter);
                break;
        }

        // Re-initialize Lucide Icons
        if (window.lucide) {
            window.lucide.createIcons();
        }
    }
}
