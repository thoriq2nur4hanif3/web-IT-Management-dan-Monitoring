/**
 * Utilities Module (utils.js)
 * Helper functions for formatting, escaping, calculation, and document export.
 */

export function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

export function escapeHtml(text) {
    if (text === null || text === undefined) return '';
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

export function formatByte(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function parseSubnet(ipOrCidr) {
    if (!ipOrCidr) return '192.168.1.0/24';
    if (ipOrCidr.includes('/')) return ipOrCidr;
    const parts = ipOrCidr.split('.');
    if (parts.length === 4) {
        return `${parts[0]}.${parts[1]}.${parts[2]}.0/24`;
    }
    return '192.168.1.0/24';
}

// Export to Excel using SheetJS
export function exportToExcel(filename, data) {
    if (typeof XLSX === 'undefined') {
        alert("SheetJS library is not loaded.");
        return;
    }
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Report");
    XLSX.writeFile(wb, `${filename}_${new Date().toISOString().slice(0,10)}.xlsx`);
}

// Export to CSV
export function exportToCsv(filename, rows) {
    if (!rows || !rows.length) return;
    const separator = ',';
    const keys = Object.keys(rows[0]);
    const csvContent =
        keys.join(separator) +
        '\n' +
        rows.map(row => {
            return keys.map(k => {
                let cell = row[k] === null || row[k] === undefined ? '' : row[k];
                cell = cell instanceof Date ? cell.toLocaleString() : cell.toString();
                cell = cell.replace(/"/g, '""');
                if (cell.search(/("|,|\n)/g) >= 0) {
                    cell = `"${cell}"`;
                }
                return cell;
            }).join(separator);
        }).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `${filename}_${new Date().toISOString().slice(0,10)}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

// Export to PDF using jsPDF
export function exportToPdf(title, headers, rows) {
    if (window.jspdf) {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        doc.setFontSize(16);
        doc.text(title, 14, 20);
        doc.setFontSize(10);
        doc.text(`Generated: ${new Date().toLocaleString('id-ID')}`, 14, 28);
        
        let y = 40;
        doc.setFontSize(9);
        doc.text(headers.join(" | "), 14, y);
        y += 6;
        doc.line(14, y, 196, y);
        y += 8;

        rows.forEach((row, idx) => {
            if (y > 270) {
                doc.addPage();
                y = 20;
            }
            const lineStr = Object.values(row).join(" | ");
            doc.text(`${idx + 1}. ${lineStr.substring(0, 85)}`, 14, y);
            y += 6;
        });

        doc.save(`${title.toLowerCase().replace(/\s+/g, '_')}.pdf`);
    } else {
        window.print();
    }
}
