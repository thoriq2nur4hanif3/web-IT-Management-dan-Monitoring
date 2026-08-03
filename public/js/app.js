/**
 * Main Application Module Entry Point (app.js)
 * Initializes Router, Sidebar Master IP list, Role permissions, and global event handlers.
 */

import { api } from './api.js';
import { Router } from './router.js';
import { showToast } from './notification.js';
import { escapeHtml } from './utils.js';

// Application State
export const AppState = {
    currentRole: 'Admin', // Default Role
    activeMasterIp: null,
    masterIps: []
};

// Initialize Application
document.addEventListener('DOMContentLoaded', async () => {
    // 1. Initialize SPA Router
    Router.init();

    // 2. Load Master IP Sidebar List
    await loadMasterIpsSidebar();

    // 3. Setup Global UI Listeners
    setupGlobalListeners();
});

// Load & Render Master IP list in Sidebar
async function loadMasterIpsSidebar() {
    const container = document.getElementById('masterIpSidebarList');
    const countBadge = document.getElementById('masterIpCount');

    if (!container) return;

    try {
        const masters = await api.getMasterIps();
        AppState.masterIps = masters;

        if (countBadge) countBadge.textContent = masters.length;

        if (masters.length === 0) {
            container.innerHTML = `<p class="text-xs text-slate-500 px-2 py-1">Belum ada network discan.</p>`;
            return;
        }

        container.innerHTML = masters.map(m => `
            <button class="btn-master-ip master-ip-badge w-full text-left px-3 py-2 rounded-lg border border-slate-800 text-xs font-mono flex items-center justify-between transition ${
                AppState.activeMasterIp && AppState.activeMasterIp.id === m.id ? 'bg-blue-600/20 border-blue-500 text-blue-400 font-bold' : 'text-slate-300 hover:bg-slate-800'
            }" data-id="${m.id}">
                <div class="truncate">
                    <div class="font-bold">${escapeHtml(m.network)}</div>
                    <div class="text-[10px] text-slate-500 font-sans truncate">${escapeHtml(m.description || 'Segment')}</div>
                </div>
                <span class="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-sans ml-1">${m.scanned_count || 1} dev</span>
            </button>
        `).join('');

        // Attach click listeners to Master IP items
        container.querySelectorAll('.btn-master-ip').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.getAttribute('data-id'));
                const selected = AppState.masterIps.find(m => m.id === id);
                if (selected) {
                    AppState.activeMasterIp = selected;
                    Router.setMasterIpFilter(selected);
                    loadMasterIpsSidebar();
                    showToast(`Filter aktif: Subnet ${selected.network}`);
                }
            });
        });

    } catch (err) {
        console.error("Error loading master IPs:", err);
    }
}

// Global Event Listeners Setup
function setupGlobalListeners() {
    // 1. Clear Master IP filter button in header
    const btnClearFilter = document.getElementById('btnClearMasterFilter');
    if (btnClearFilter) {
        btnClearFilter.addEventListener('click', () => {
            AppState.activeMasterIp = null;
            Router.clearMasterIpFilter();
            loadMasterIpsSidebar();
            showToast("Filter segmen IP dibersihkan.");
        });
    }

    // 2. Listen for custom event when scan adds a new Master IP
    window.addEventListener('master-ip-updated', () => {
        loadMasterIpsSidebar();
    });

    // 3. Role Switcher Dropdown listener
    const roleSelect = document.getElementById('roleSwitcher');
    if (roleSelect) {
        roleSelect.addEventListener('change', (e) => {
            AppState.currentRole = e.target.value;
            
            // Update User Profile Text
            const roleNameText = document.getElementById('currentUserRole');
            if (roleNameText) {
                roleNameText.textContent = AppState.currentRole;
            }

            showToast(`Role diubah menjadi: ${AppState.currentRole}`);
            
            // Refresh current router view to re-evaluate permissions
            Router.navigate(Router.currentRoute);
        });
    }
}
