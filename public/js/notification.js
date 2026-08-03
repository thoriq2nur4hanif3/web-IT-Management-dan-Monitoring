/**
 * Notification Module (notification.js)
 * Handles SweetAlert2 modals and Toast notifications.
 */

export function showToast(message, type = 'success') {
    if (typeof Swal !== 'undefined') {
        const Toast = Swal.mixin({
            toast: true,
            position: 'bottom-end',
            showConfirmButton: false,
            timer: 3500,
            timerProgressBar: true,
            didOpen: (toast) => {
                toast.addEventListener('mouseenter', Swal.stopTimer);
                toast.addEventListener('mouseleave', Swal.resumeTimer);
            }
        });

        Toast.fire({
            icon: type,
            title: message
        });
    } else {
        alert(message);
    }
}

export function showAlert(title, text, type = 'info') {
    if (typeof Swal !== 'undefined') {
        Swal.fire({
            title,
            text,
            icon: type,
            confirmButtonColor: '#2563eb'
        });
    } else {
        alert(`${title}: ${text}`);
    }
}

export async function showConfirm(title, text, confirmButtonText = 'Ya, Hapus!') {
    if (typeof Swal !== 'undefined') {
        const result = await Swal.fire({
            title,
            text,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#64748b',
            confirmButtonText,
            cancelButtonText: 'Batal'
        });
        return result.isConfirmed;
    }
    return confirm(`${title}\n${text}`);
}
