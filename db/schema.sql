-- Database Schema: inventaris_jaringan
CREATE DATABASE IF NOT EXISTS `inventaris_jaringan` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `inventaris_jaringan`;

-- 1. Table Master IP Networks
CREATE TABLE IF NOT EXISTS `master_ips` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `network` VARCHAR(50) NOT NULL UNIQUE, -- e.g. 192.168.1.0/24
    `description` VARCHAR(255) DEFAULT 'Network Segment',
    `total_hosts` INT DEFAULT 254,
    `scanned_count` INT DEFAULT 0,
    `last_scanned` DATETIME NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Table Devices (Daftar Perangkat)
CREATE TABLE IF NOT EXISTS `devices` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `nama` VARCHAR(100) NOT NULL,
    `hostname` VARCHAR(100) NOT NULL,
    `ip` VARCHAR(45) NOT NULL UNIQUE,
    `mac` VARCHAR(50) NOT NULL,
    `vendor` VARCHAR(100) DEFAULT '-',
    `lokasi` VARCHAR(100) DEFAULT 'Gedung Utama',
    `ruangan` VARCHAR(100) DEFAULT 'Server Room',
    `jenis` VARCHAR(50) NOT NULL, -- Komputer, Server, Printer, Switch, Router, Access Point, CCTV
    `os` VARCHAR(100) DEFAULT 'Linux/Windows',
    `serial_number` VARCHAR(100) DEFAULT '-',
    `password` VARCHAR(255) DEFAULT '',
    `status` ENUM('Online', 'Offline', 'Warning', 'Unknown') DEFAULT 'Online',
    `ping_status` VARCHAR(20) DEFAULT 'Success',
    `response_time` INT DEFAULT 1, -- in ms
    `last_online` DATETIME NULL,
    `master_ip_id` INT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`master_ip_id`) REFERENCES `master_ips`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Table Monitoring Logs
CREATE TABLE IF NOT EXISTS `monitoring_logs` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `device_id` INT NOT NULL,
    `cpu_usage` FLOAT DEFAULT 0, -- %
    `ram_usage` FLOAT DEFAULT 0, -- %
    `storage_usage` FLOAT DEFAULT 0, -- %
    `bandwidth_rx` FLOAT DEFAULT 0, -- Mbps
    `bandwidth_tx` FLOAT DEFAULT 0, -- Mbps
    `latency` INT DEFAULT 0, -- ms
    `packet_loss` FLOAT DEFAULT 0, -- %
    `uptime` VARCHAR(100) DEFAULT '0d 0h 0m',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`device_id`) REFERENCES `devices`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Table Ping Logs
CREATE TABLE IF NOT EXISTS `ping_logs` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `target_ip` VARCHAR(45) NOT NULL,
    `packets_sent` INT DEFAULT 4,
    `packets_received` INT DEFAULT 4,
    `packet_loss` FLOAT DEFAULT 0,
    `min_rtt` INT DEFAULT 1,
    `avg_rtt` INT DEFAULT 2,
    `max_rtt` INT DEFAULT 5,
    `status` ENUM('Success', 'Failed', 'Timeout') DEFAULT 'Success',
    `scanned_by` VARCHAR(100) DEFAULT 'System Admin',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Table Activity Logs
CREATE TABLE IF NOT EXISTS `activity_logs` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `username` VARCHAR(100) NOT NULL,
    `ip_address` VARCHAR(45) DEFAULT '127.0.0.1',
    `activity` VARCHAR(255) NOT NULL,
    `module` VARCHAR(50) DEFAULT 'System',
    `status` ENUM('Success', 'Failed', 'Warning') DEFAULT 'Success',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. Table Users
CREATE TABLE IF NOT EXISTS `users` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `username` VARCHAR(50) NOT NULL UNIQUE,
    `nama` VARCHAR(100) NOT NULL,
    `email` VARCHAR(100) DEFAULT '',
    `password` VARCHAR(255) NOT NULL,
    `role` ENUM('Admin', 'Supervisor', 'Operator', 'Viewer') DEFAULT 'Operator',
    `status` ENUM('Active', 'Inactive') DEFAULT 'Active',
    `last_login` DATETIME NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- SEED DATA AWAL --
INSERT IGNORE INTO `master_ips` (`id`, `network`, `description`, `total_hosts`, `scanned_count`, `last_scanned`) VALUES
(1, '192.168.1.0/24', 'Segmen Utama Server & Office', 254, 4, NOW()),
(2, '192.168.2.0/24', 'Segmen Wi-Fi Public & Guest', 254, 2, NOW()),
(3, '192.168.10.0/24', 'Segmen IP Camera & CCTV', 254, 3, NOW());

INSERT IGNORE INTO `devices` (`id`, `nama`, `hostname`, `ip`, `mac`, `vendor`, `lokasi`, `ruangan`, `jenis`, `os`, `serial_number`, `password`, `status`, `response_time`, `last_online`, `master_ip_id`) VALUES
(1, 'Server SIMRS Utama', 'simrs-srv-01', '192.168.1.10', 'AA:BB:CC:DD:EE:01', 'Dell Inc.', 'Gedung A', 'Server Room Lt 1', 'Server', 'Ubuntu Server 22.04 LTS', 'SN-DELL-99881', 'admin_simrs_pass', 'Online', 2, NOW(), 1),
(2, 'Router Utama Mikrotik', 'mikrotik-core', '192.168.1.1', 'AA:BB:CC:DD:EE:02', 'MikroTik', 'Gedung A', 'Server Room Lt 1', 'Router', 'RouterOS v7', 'SN-MT-112233', 'router_admin_pass', 'Online', 1, NOW(), 1),
(3, 'Printer Kasir Rawat Jalan', 'printer-rj-01', '192.168.1.25', 'AA:BB:CC:DD:EE:03', 'Epson', 'Gedung B', 'Loket Kasir 1', 'Printer', 'Firmware 1.2', 'SN-EP-8877', 'printer_pass123', 'Offline', 0, NULL, 1),
(4, 'Switch Core Cisco Lt 2', 'switch-cisco-lt2', '192.168.1.15', 'AA:BB:CC:DD:EE:04', 'Cisco Systems', 'Gedung A', 'Rack Lt 2', 'Switch', 'Cisco IOS 15', 'SN-CS-5544', 'switch_core_pass', 'Warning', 45, NOW(), 1),
(5, 'Access Point Lobby Utama', 'ap-lobby-01', '192.168.2.10', 'AA:BB:CC:DD:EE:05', 'Ubiquiti UniFi', 'Gedung A', 'Lobby Utama', 'Access Point', 'UniFi OS v3', 'SN-UF-7711', 'ap_pass_123', 'Online', 5, NOW(), 2),
(6, 'CCTV Gate Masuk', 'cctv-gate-01', '192.168.10.12', 'AA:BB:CC:DD:EE:06', 'Hikvision', 'Area Parkir', 'Post Satpam', 'CCTV', 'Embedded Linux', 'SN-HK-9922', 'cctv_pass_sec', 'Online', 8, NOW(), 3);

INSERT IGNORE INTO `users` (`id`, `username`, `nama`, `email`, `password`, `role`, `status`, `last_login`) VALUES
(1, 'admin', 'Administrator System', 'admin@netman.local', 'admin123', 'Admin', 'Active', NOW()),
(2, 'supervisor', 'Budi Santoso', 'budi@netman.local', 'super123', 'Supervisor', 'Active', NOW()),
(3, 'operator', 'Ahmad Dani', 'ahmad@netman.local', 'op123456', 'Operator', 'Active', NOW()),
(4, 'viewer', 'Staf Monitor', 'staf@netman.local', 'view1234', 'Viewer', 'Active', NOW());

INSERT IGNORE INTO `activity_logs` (`username`, `ip_address`, `activity`, `module`, `status`) VALUES
('admin', '127.0.0.1', 'User admin berhasil login ke sistem', 'Auth', 'Success'),
('admin', '127.0.0.1', 'Menambahkan device Server SIMRS Utama (192.168.1.10)', 'Device', 'Success'),
('operator', '192.168.1.45', 'Menjalankan Ping Scan pada segmen 192.168.1.0/24', 'Ping', 'Success');
