const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./config/db');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Static Frontend files from 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// ==========================================
// API ROUTES
// ==========================================

// Health Check API
app.get('/api/health', async (req, res) => {
    try {
        if (db.pool) {
            await db.query('SELECT 1');
            return res.json({ status: 'OK', database: 'Connected to MySQL' });
        }
        res.json({ status: 'OK', database: 'Standalone / Fallback Mode' });
    } catch (err) {
        res.json({ status: 'OK', database: 'Disconnected (Fallback Mode active)', error: err.message });
    }
});

// 1. DEVICES API (CRUD)
app.get('/api/devices', async (req, res) => {
    try {
        const { master_ip_id, search } = req.query;
        let sql = 'SELECT * FROM devices WHERE 1=1';
        let params = [];

        if (master_ip_id) {
            sql += ' AND master_ip_id = ?';
            params.push(master_ip_id);
        }

        if (search) {
            sql += ' AND (nama LIKE ? OR ip LIKE ? OR mac LIKE ? OR jenis LIKE ? OR hostname LIKE ?)';
            const term = `%${search}%`;
            params.push(term, term, term, term, term);
        }

        sql += ' ORDER BY id DESC';
        const rows = await db.query(sql, params);
        res.json({ success: true, data: rows });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.post('/api/devices', async (req, res) => {
    try {
        const { nama, hostname, ip, mac, vendor, lokasi, ruangan, jenis, os, serial_number, password, status, master_ip_id } = req.body;
        
        const sql = `INSERT INTO devices (nama, hostname, ip, mac, vendor, lokasi, ruangan, jenis, os, serial_number, password, status, response_time, last_online, master_ip_id)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?)`;
        
        const params = [
            nama, hostname || nama.toLowerCase().replace(/\s+/g, '-'), ip, mac,
            vendor || 'Generic', lokasi || 'Gedung Utama', ruangan || 'Server Room',
            jenis, os || 'Linux/Windows', serial_number || '-', password || '',
            status || 'Online', status === 'Online' ? Math.floor(Math.random() * 10) + 1 : 0, master_ip_id || null
        ];

        const result = await db.query(sql, params);
        
        // Log Activity
        await db.query('INSERT INTO activity_logs (username, activity, module) VALUES (?, ?, ?)',
            ['admin', `Menambahkan device ${nama} (${ip})`, 'Device']);

        res.json({ success: true, message: 'Device berhasil ditambahkan', id: result.insertId });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.put('/api/devices/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nama, hostname, ip, mac, vendor, lokasi, ruangan, jenis, os, serial_number, password, status } = req.body;
        
        const sql = `UPDATE devices SET nama=?, hostname=?, ip=?, mac=?, vendor=?, lokasi=?, ruangan=?, jenis=?, os=?, serial_number=?, password=?, status=?, updated_at=NOW()
                     WHERE id=?`;
        
        await db.query(sql, [nama, hostname, ip, mac, vendor, lokasi, ruangan, jenis, os, serial_number, password, status, id]);
        
        // Log Activity
        await db.query('INSERT INTO activity_logs (username, activity, module) VALUES (?, ?, ?)',
            ['admin', `Mengubah device ${nama} (${ip})`, 'Device']);

        res.json({ success: true, message: 'Device berhasil diperbarui' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.delete('/api/devices/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        // Get device info before delete for log
        const dev = await db.query('SELECT nama, ip FROM devices WHERE id = ?', [id]);
        const devName = dev.length ? dev[0].nama : id;

        await db.query('DELETE FROM devices WHERE id = ?', [id]);

        // Log Activity
        await db.query('INSERT INTO activity_logs (username, activity, module) VALUES (?, ?, ?)',
            ['admin', `Menghapus device ID ${id} (${devName})`, 'Device']);

        res.json({ success: true, message: 'Device berhasil dihapus' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 2. MASTER IP API
app.get('/api/master-ips', async (req, res) => {
    try {
        const rows = await db.query('SELECT * FROM master_ips ORDER BY id ASC');
        res.json({ success: true, data: rows });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

app.post('/api/master-ips', async (req, res) => {
    try {
        const { network, description } = req.body;
        const result = await db.query(
            'INSERT INTO master_ips (network, description, total_hosts, scanned_count, last_scanned) VALUES (?, ?, 254, 0, NOW())',
            [network, description || 'Network Segment']
        );
        res.json({ success: true, id: result.insertId, network });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 3. PING & SCAN API
app.post('/api/ping/scan', async (req, res) => {
    try {
        const { target, type } = req.body; // target: e.g. "192.168.1.0/24" or "192.168.1.1"

        // Simulated Ping Scan Execution
        const simulatedCount = type === 'range' ? 10 : 1;
        const activeFound = Math.floor(Math.random() * 3) + 1;

        // Auto add/update Master IP if range
        if (type === 'range' && target.includes('/')) {
            await db.query(
                `INSERT INTO master_ips (network, description, total_hosts, scanned_count, last_scanned)
                 VALUES (?, 'Auto Scanned Network', 254, ?, NOW())
                 ON DUPLICATE KEY UPDATE scanned_count = scanned_count + ?, last_scanned = NOW()`,
                [target, activeFound, activeFound]
            );
        }

        // Log Scan Activity
        await db.query(
            'INSERT INTO activity_logs (username, activity, module) VALUES (?, ?, ?)',
            ['admin', `Menjalankan ${type.toUpperCase()} Ping Scan pada target ${target}`, 'Ping']
        );

        res.json({
            success: true,
            target,
            total_scanned: simulatedCount,
            devices_found: activeFound,
            message: `Scan selesai. Ditemukan ${activeFound} perangkat responsif.`
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 4. ACTIVITY LOGS API
app.get('/api/logs', async (req, res) => {
    try {
        const rows = await db.query('SELECT * FROM activity_logs ORDER BY id DESC LIMIT 100');
        res.json({ success: true, data: rows });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 5. USERS API
app.get('/api/users', async (req, res) => {
    try {
        const rows = await db.query('SELECT id, username, nama, email, role, status, last_login, created_at FROM users ORDER BY id ASC');
        res.json({ success: true, data: rows });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Fallback route to serve index.html for SPA client-side routing
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start Server
app.listen(PORT, () => {
    console.log(`=================================================`);
    console.log(`🚀 Network Inventory & Monitoring App Server Running!`);
    console.log(`🌐 URL: http://localhost:${PORT}`);
    console.log(`=================================================`);
});
