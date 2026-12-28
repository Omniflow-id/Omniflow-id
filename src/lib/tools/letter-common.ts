import { formatTanggalIndonesia } from "./employment-letter.ts";

const DAY_MS = 86_400_000;

/** Nomor hari UTC, atau null untuk tanggal yang tidak ada. */
export function dayNumber(iso: string): number | null {
	return formatTanggalIndonesia(iso) ? Date.parse(iso.trim()) / DAY_MS : null;
}

export function requireText<T>(
	input: T,
	fields: ReadonlyArray<{ key: keyof T; label: string }>
): string[] {
	return fields
		.filter(({ key }) => {
			const value = input[key];
			return typeof value !== "string" || value.trim() === "";
		})
		.map(({ label }) => `${label} wajib diisi.`);
}

export function invalidDate(value: string | undefined, label: string) {
	return value?.trim() && dayNumber(value) === null
		? [`${label} tidak valid.`]
		: [];
}

/** Senin sampai Jumat di antara dua tanggal; tanggal akhir tidak dihitung. Libur nasional tidak dikurangi. */
export function hariKerjaSebelum(mulai: string, akhir: string): number {
	const start = dayNumber(mulai);
	const end = dayNumber(akhir);
	if (start === null || end === null) return 0;
	let count = 0;
	for (let day = start; day < end; day += 1) {
		const weekday = new Date(day * DAY_MS).getUTCDay();
		if (weekday !== 0 && weekday !== 6) count += 1;
	}
	return count;
}
