import { Meta } from '@/types';
import { type ClassValue, clsx } from 'clsx';
import { ChangeEvent } from 'react';
import { toast } from 'sonner';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function cfl(word: string, toLower = false): string {
    if (!word) return '';

    const chars = Array.from(word);
    const [first, ...rest] = chars;
    const head = first.toUpperCase();
    const tail = toLower ? rest.join('').toLowerCase() : rest.join('');

    return head + tail;
}

export function strTitle(str: string) {
    if (!str) return '';
    return str.toLowerCase().replace(/(?:^|\s)\S/g, (match) => match.toUpperCase());
}

export function formatName(name: string): string {
    const parts = name.trim().split(/\s+/);

    if (parts.length === 1) {
        return parts[0];
    }

    return `${parts[0]} ${parts[1].charAt(0)}`;
}

export function formatCurrency(value: number, format: string = 'id-ID', currency: string = 'IDR') {
    return new Intl.NumberFormat(format, {
        style: 'currency',
        currency: currency,
    }).format(value);
}

export function removeOrigin(href: string): string {
    try {
        const url = new URL(href);
        return url.pathname;
    } catch (e: unknown) {
        console.error(e);
        return href;
    }
}

export function tableCaption(meta: Meta) {
    if (!meta || meta.total === 0) return 'Showing 0 to 0 of 0 results';

    const from = meta.from ?? 0;
    const to = meta.to ?? 0;
    const total = meta.total ?? 0;

    return `Showing ${from} to ${to} of ${total} results`;
}

export async function copyTextToClipboard(text: string) {
    try {
        await navigator.clipboard.writeText(text);
        toast.info('Copied to clipboard:', {
            description: text,
        });
    } catch (e) {
        if (e instanceof Error) {
            toast.error('Failed copied text to clipboard', {
                description: e.message,
            });
            return;
        }

        toast.error('Failed copied text to clipboard');
    }
}

export function formatDateIndonesia(date: number) {
    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    }).format(date);
}

export function formatDateString(inputDate = new Date()): string {
    const date = new Date(inputDate);
    const pad = (num: number) => String(num).padStart(2, '0');

    const yyyy = date.getFullYear();
    const mm = pad(date.getMonth() + 1);
    const dd = pad(date.getDate());
    const hh = pad(date.getHours());
    const min = pad(date.getMinutes());
    const ss = pad(date.getSeconds());

    return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
}

export default function truncateText(str: string, maxLength: number = 40) {
    if (str.length <= maxLength) {
        return str;
    }
    return str.slice(0, maxLength) + '...';
}

/**
 * Memotong nama file secara aman tanpa merusak ekstensi gambar agar muat di VARCHAR(255)
 */
export const limitFileName = (fileName: string, maxLength: number = 255): string => {
    if (fileName.length <= maxLength) return fileName;

    const lastDotIndex = fileName.lastIndexOf('.');
    if (lastDotIndex === -1) {
        return fileName.substring(0, maxLength);
    }

    const extension = fileName.substring(lastDotIndex);
    const nameWithoutExt = fileName.substring(0, lastDotIndex);
    const allowedNameLength = maxLength - extension.length;

    return nameWithoutExt.substring(0, allowedNameLength) + extension;
};

interface HandleImageUploadOptions {
    e: ChangeEvent<HTMLInputElement>;
    compressFn: (file: File) => Promise<Blob>;
    setIsCompressing: (loading: boolean) => void;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setData: (key: any, value: any) => void; // Menyesuaikan dengan Inertia useForm setData
    fieldKey?: string; // Default: 'images'
}

/**
 * Handler reusable untuk memproses upload gambar, kompresi, dan pembatasan nama file 255 karakter
 */
export const handleImageUploadHelper = async ({
    e,
    compressFn,
    setIsCompressing,
    setData,
    fieldKey = 'images',
}: HandleImageUploadOptions): Promise<void> => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsCompressing(true);

    try {
        const fileArray = Array.from(files);

        const compressionPromises = fileArray.map(async (file) => {
            // Jalankan fungsi kompresi eksternal yang di-passing
            const compressedBlob = await compressFn(file);

            // Batasi karakter nama file
            const safeName = limitFileName(file.name, 255);

            // Kembalikan ke objek File utuh dengan nama asli
            return new File([compressedBlob], safeName, {
                type: compressedBlob.type,
                lastModified: Date.now(),
            });
        });

        const compressedFiles = await Promise.all(compressionPromises);

        // Update state formulir Inertia
        setData(fieldKey, compressedFiles);
    } catch (error) {
        if (error instanceof Error) {
            console.error('Compression helper failed:', error);
        }
    } finally {
        setIsCompressing(false);
    }
};

export const formatDate = (value?: string | null): string => {
    if (!value) return 'N/A';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return 'N/A';

    return new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
};

export const getCurrentTime = () => {
    const d = new Date();
    const hours = d.getHours();
    const minutes = d.getMinutes();
    const seconds = d.getSeconds();

    const time = `${hours}:${minutes}:${seconds}`;

    return time;
};

export const getCurrentDate = (timeZone = 'Asia/Jakarta'): string => {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).formatToParts(new Date());

    const year = parts.find((p) => p.type === 'year')?.value;
    const month = parts.find((p) => p.type === 'month')?.value;
    const day = parts.find((p) => p.type === 'day')?.value;

    return `${year}-${month}-${day}`;
};

export const getCurrentDateTime = () => {
    const date = getCurrentDate();
    const time = getCurrentTime();

    const dateTime = `${date} ${time}`;

    return dateTime;
};

export function generateId(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
        const array = new Uint32Array(2);
        crypto.getRandomValues(array);

        return `${array[0].toString(36)}-${array[1].toString(36)}`;
    }

    return `${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 9)}`;
}

export function toDatetimeLocal(value: string | null | undefined): string {
    if (!value) return '';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return '';

    const offset = date.getTimezoneOffset();

    return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 16);
}
