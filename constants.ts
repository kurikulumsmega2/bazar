
import { Stand } from './types';

export const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxLezfiVBr3IFvFlauLNZ21uv1hytoDfhjcKPjCjzJpedZDScJnuVe5rqcZ0eb8wzg/exec';

export const STANDS: Stand[] = [
    { id: 1, name: "AKL 1", jurusan: "Akutansi dan Keuangan Lembaga", description: "Stand kelas AKL 1", category: "AKL" },
    { id: 2, name: "AKL 2", jurusan: "Akutansi dan Keuangan Lembaga", description: "Stand kelas AKL 2", category: "AKL" },
    { id: 3, name: "AKL 3", jurusan: "Akutansi dan Keuangan Lembaga", description: "Stand kelas AKL 3", category: "AKL" },
    { id: 4, name: "MPLB 1", jurusan: "Manajemen Perkantoran dan Layanan Bisnis", description: "Stand kelas MPLB 1", category: "MPLB" },
    { id: 5, name: "MPLB 2", jurusan: "Manajemen Perkantoran dan Layanan Bisnis", description: "Stand kelas MPLB 2", category: "MPLB" },
    { id: 6, name: "MPLB 3", jurusan: "Manajemen Perkantoran dan Layanan Bisnis", description: "Stand kelas MPLB 3", category: "MPLB" },
    { id: 7, name: "PPLG 1", jurusan: "Pengembangan Perangkat Lunak dan Gim", description: "Stand kelas PPLG 1", category: "PPLG" },
    { id: 8, name: "PPLG 2", jurusan: "Pengembangan Perangkat Lunak dan Gim", description: "Stand kelas PPLG 2", category: "PPLG" },
    { id: 9, name: "TJKT 1", jurusan: "Teknik Jaringan Komputer dan Telekomunikasi", description: "Stand kelas TJKT 1", category: "TJKT" },
    { id: 10, name: "TJKT 2", jurusan: "Teknik Jaringan Komputer dan Telekomunikasi", description: "Stand TJKT 2", category: "TJKT" },
    { id: 11, name: "KLN 1", jurusan: "Kuliner", description: "Stand kelas Kuliner", category: "KLN" },
    { id: 12, name: "KDS 1", jurusan: "Kecantikan dan Spa", description: "Stand kelas Kecantikan", category: "KDS" },
    { id: 13, name: "BD 1", jurusan: "Pemasaran", description: "Stand kelas Pemasaran BD 1", category: "PM" },
    { id: 14, name: "BR 2", jurusan: "Pemasaran", description: "Stand kelas Pemasaran BR 2", category: "PM" }
];

export const RATING_CRITERIA_DEFINITIONS: { key: keyof import('./types').RatingCriteria; label: string }[] = [
    { key: 'stand', label: 'Display & Kebersihan Stand' },
    { key: 'pelayanan', label: 'Keramahan & Kecepatan Pelayanan' },
    { key: 'konten', label: 'Kreativitas & Konsep' },
    { key: 'rasa', label: 'Rasa Masakan' }
];

export const SCHOOL_LOGO_URL = "https://upload.wikimedia.org/wikipedia/id/thumb/a/a4/Logo_SMK_Negeri_1_Purbalingga.png/1024px-Logo_SMK_Negeri_1_Purbalingga.png";
