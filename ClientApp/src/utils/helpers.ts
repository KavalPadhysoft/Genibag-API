import dayjs from 'dayjs';

export function formatDate(date: string | null | undefined): string {
  if (!date) return '-';
  return dayjs(date).format('DD MMM YYYY');
}

export function formatDateTime(date: string | null | undefined): string {
  if (!date) return '-';
  return dayjs(date).format('DD MMM YYYY HH:mm');
}

export function truncate(str: string | null | undefined, length: number = 50): string {
  if (!str) return '-';
  return str.length > length ? str.substring(0, length) + '...' : str;
}

export function capitalizeFirst(str: string | null | undefined): string {
  if (!str) return '-';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export function getStatusColor(isActive: boolean | null | undefined): 'success' | 'error' | 'default' {
  if (isActive === null || isActive === undefined) return 'default';
  return isActive ? 'success' : 'error';
}

export function downloadBlob(data: Blob, filename: string) {
  const url = window.URL.createObjectURL(data);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
