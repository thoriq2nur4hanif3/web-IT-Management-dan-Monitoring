/**
 * API Service Module (api.js)
 * Intercepts REST requests via Axios and falls back gracefully to reactive localStorage if backend/MySQL is unreachable.
 */

const API_BASE = '/api';

// Initial Mock Seed Data if localStorage is empty
function getMockDevices() {
    const saved = localStorage.getItem('inventaris_devices');
    if (saved) {
        try { return JSON.parse(saved); } catch (e) { }
    }
    const defaultData = [
        { id: 1, nama: "Server SIMRS Utama", hostname: "simrs-srv-01", ip: "192.168.1.10", mac: "AA:BB:CC:DD:EE:01", vendor: "Dell Inc.", lokasi: "Gedung A", ruangan: "Server Room Lt 1", jenis: "Server", os: "Ubuntu Server 22.04 LTS", serial_number: "SN-DELL-99881", password: "admin_simrs_pass", status: "Online", response_time: 2, master_ip_id: 1 },
        { id: 2, nama: "Router Utama Mikrotik", hostname: "mikrotik-core", ip: "192.168.1.1", mac: "AA:BB:CC:DD:EE:02", vendor: "MikroTik", lokasi: "Gedung A", ruangan: "Server Room Lt 1", jenis: "Router", os: "RouterOS v7", serial_number: "SN-MT-112233", password: "router_admin_pass", status: "Online", response_time: 1, master_ip_id: 1 },
        { id: 3, nama: "Printer Kasir Rawat Jalan", hostname: "printer-rj-01", ip: "192.168.1.25", mac: "AA:BB:CC:DD:EE:03", vendor: "Epson", lokasi: "Gedung B", ruangan: "Loket Kasir 1", jenis: "Printer", os: "Firmware 1.2", serial_number: "SN-EP-8877", password: "printer_pass123", status: "Offline", response_time: 0, master_ip_id: 1 },
        { id: 4, nama: "Switch Core Cisco Lt 2", hostname: "switch-cisco-lt2", ip: "192.168.1.15", mac: "AA:BB:CC:DD:EE:04", vendor: "Cisco Systems", lokasi: "Gedung A", ruangan: "Rack Lt 2", jenis: "Switch", os: "Cisco IOS 15", serial_number: "SN-CS-5544", password: "switch_core_pass", status: "Warning", response_time: 45, master_ip_id: 1 },
        { id: 5, nama: "Access Point Lobby Utama", hostname: "ap-lobby-01", ip: "192.168.2.10", mac: "AA:BB:CC:DD:EE:05", vendor: "Ubiquiti UniFi", lokasi: "Gedung A", ruangan: "Lobby Utama", jenis: "Access Point", os: "UniFi OS v3", serial_number: "SN-UF-7711", password: "ap_pass_123", status: "Online", response_time: 5, master_ip_id: 2 },
        { id: 6, nama: "CCTV Post Satpam Gate 1", hostname: "cctv-gate-01", ip: "192.168.10.12", mac: "AA:BB:CC:DD:EE:06", vendor: "Hikvision", lokasi: "Area Parkir", ruangan: "Post Satpam", jenis: "CCTV", os: "Embedded Linux", serial_number: "SN-HK-9922", password: "cctv_pass_sec", status: "Online", response_time: 8, master_ip_id: 3 }
    ];
    localStorage.setItem('inventaris_devices', JSON.stringify(defaultData));
    return defaultData;
}

function saveMockDevices(devices) {
    localStorage.setItem('inventaris_devices', JSON.stringify(devices));
}

function getMockMasterIps() {
    const saved = localStorage.getItem('inventaris_master_ips');
    if (saved) {
        try { return JSON.parse(saved); } catch (e) { }
    }
    const defaultMasters = [
        { id: 1, network: "192.168.1.0/24", description: "Segmen Utama Server & Office", total_hosts: 254, scanned_count: 4 },
        { id: 2, network: "192.168.2.0/24", description: "Segmen Wi-Fi Public & Guest", total_hosts: 254, scanned_count: 1 },
        { id: 3, network: "192.168.10.0/24", description: "Segmen IP Camera & CCTV", total_hosts: 254, scanned_count: 1 }
    ];
    localStorage.setItem('inventaris_master_ips', JSON.stringify(defaultMasters));
    return defaultMasters;
}

function saveMockMasterIps(masters) {
    localStorage.setItem('inventaris_master_ips', JSON.stringify(masters));
}

export const api = {
    // 1. Fetch Devices
    async getDevices(params = {}) {
        try {
            const response = await axios.get(`${API_BASE}/devices`, { params });
            if (response.data && response.data.data) {
                return response.data.data;
            }
        } catch (err) {
            console.warn("⚠️ Express API unavailable, using local mock devices data:", err.message);
        }

        // Mock Fallback
        let devices = getMockDevices();
        if (params.master_ip_id) {
            const masterId = parseInt(params.master_ip_id);
            devices = devices.filter(d => d.master_ip_id === masterId);
        }
        if (params.search) {
            const term = params.search.toLowerCase();
            devices = devices.filter(d =>
                d.nama.toLowerCase().includes(term) ||
                d.ip.toLowerCase().includes(term) ||
                d.mac.toLowerCase().includes(term) ||
                d.jenis.toLowerCase().includes(term) ||
                (d.hostname && d.hostname.toLowerCase().includes(term))
            );
        }
        return devices;
    },

    // 2. Add Device
    async addDevice(deviceData) {
        try {
            const response = await axios.post(`${API_BASE}/devices`, deviceData);
            if (response.data && response.data.success) return response.data;
        } catch (err) {
            console.warn("⚠️ Express API unavailable, saving device to local storage:", err.message);
        }

        // Mock Fallback
        const devices = getMockDevices();
        const newDevice = {
            id: Date.now(),
            ...deviceData,
            status: deviceData.status || 'Online',
            response_time: deviceData.status === 'Online' ? Math.floor(Math.random() * 10) + 1 : 0
        };
        devices.unshift(newDevice);
        saveMockDevices(devices);
        return { success: true, message: "Perangkat berhasil disimpan", id: newDevice.id };
    },

    // 3. Update Device
    async updateDevice(id, deviceData) {
        try {
            const response = await axios.put(`${API_BASE}/devices/${id}`, deviceData);
            if (response.data && response.data.success) return response.data;
        } catch (err) {
            console.warn("⚠️ Express API unavailable, updating device in local storage:", err.message);
        }

        // Mock Fallback
        let devices = getMockDevices();
        const index = devices.findIndex(d => d.id === parseInt(id));
        if (index !== -1) {
            devices[index] = { ...devices[index], ...deviceData };
            saveMockDevices(devices);
        }
        return { success: true, message: "Perangkat berhasil diperbarui" };
    },

    // 4. Delete Device
    async deleteDevice(id) {
        try {
            const response = await axios.delete(`${API_BASE}/devices/${id}`);
            if (response.data && response.data.success) return response.data;
        } catch (err) {
            console.warn("⚠️ Express API unavailable, deleting device from local storage:", err.message);
        }

        // Mock Fallback
        let devices = getMockDevices();
        devices = devices.filter(d => d.id !== parseInt(id));
        saveMockDevices(devices);
        return { success: true, message: "Perangkat berhasil dihapus" };
    },

    // 5. Get Master IPs
    async getMasterIps() {
        try {
            const response = await axios.get(`${API_BASE}/master-ips`);
            if (response.data && response.data.data) {
                return response.data.data;
            }
        } catch (err) {
            console.warn("⚠️ Express API unavailable, returning mock master IPs:", err.message);
        }
        return getMockMasterIps();
    },

    // 6. Add / Update Master IP
    async addMasterIp(network, description = 'Scanned Network') {
        try {
            const response = await axios.post(`${API_BASE}/master-ips`, { network, description });
            if (response.data && response.data.success) return response.data;
        } catch (err) {
            console.warn("⚠️ Express API unavailable, adding master IP to local storage:", err.message);
        }

        const masters = getMockMasterIps();
        let existing = masters.find(m => m.network === network);
        if (!existing) {
            const newMaster = {
                id: Date.now(),
                network,
                description,
                total_hosts: 254,
                scanned_count: 1
            };
            masters.push(newMaster);
            saveMockMasterIps(masters);
            return newMaster;
        }
        existing.scanned_count += 1;
        saveMockMasterIps(masters);
        return existing;
    },

    // 7. Ping / Scan Execution
    async runPingScan(target, type = 'single') {
        try {
            const response = await axios.post(`${API_BASE}/ping/scan`, { target, type });
            if (response.data) return response.data;
        } catch (err) {
            console.warn("⚠️ Express API unavailable, running client side ping simulation:", err.message);
        }

        // Mock Simulation
        const found = type === 'range' ? Math.floor(Math.random() * 5) + 1 : 1;
        return {
            success: true,
            target,
            total_scanned: type === 'range' ? 254 : 1,
            devices_found: found,
            message: `Ping scan selesai pada target ${target}. Ditemukan ${found} device aktif.`
        };
    },

    // 8. Fetch Activity Logs
    async getLogs() {
        try {
            const response = await axios.get(`${API_BASE}/logs`);
            if (response.data && response.data.data) return response.data.data;
        } catch (e) {}

        const mockLogs = [
            { id: 1, username: 'admin', ip_address: '127.0.0.1', activity: 'User admin berhasil login', module: 'Auth', created_at: new Date().toISOString() },
            { id: 2, username: 'admin', ip_address: '127.0.0.1', activity: 'Menambahkan device Server SIMRS (192.168.1.10)', module: 'Device', created_at: new Date().toISOString() },
            { id: 3, username: 'operator', ip_address: '192.168.1.45', activity: 'Ping Scan 192.168.1.0/24 selesai', module: 'Ping', created_at: new Date().toISOString() }
        ];
        return mockLogs;
    },

    // 9. Fetch Users
    async getUsers() {
        try {
            const response = await axios.get(`${API_BASE}/users`);
            if (response.data && response.data.data) return response.data.data;
        } catch (e) {}

        return [
            { id: 1, username: 'admin', nama: 'Administrator System', email: 'admin@netman.local', role: 'Admin', status: 'Active' },
            { id: 2, username: 'supervisor', nama: 'Budi Santoso', email: 'budi@netman.local', role: 'Supervisor', status: 'Active' },
            { id: 3, username: 'operator', nama: 'Ahmad Dani', email: 'ahmad@netman.local', role: 'Operator', status: 'Active' },
            { id: 4, username: 'viewer', nama: 'Staf Monitor', email: 'staf@netman.local', role: 'Viewer', status: 'Active' }
        ];
    }
};
