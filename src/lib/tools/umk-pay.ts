import { hitungLembur } from "./lembur.ts";
import {
	calculateTakeHomePay,
	resolveUmkPrefill,
	type TakeHomePayResult,
} from "./take-home-pay.ts";

export interface UmkPay {
	takeHome: TakeHomePayResult;
	upahSejam: number;
	lembur: { jam: number; total: number }[];
}

export function getUmkPay(slug: string): UmkPay | null {
	const prefill = resolveUmkPrefill(slug);
	if (!prefill) return null;
	const takeHome = calculateTakeHomePay({
		gajiPokok: prefill.gajiPokok,
		statusPtkp: "TK/0",
		jkkKelas: "sangat-rendah",
		ikutBpjsKesehatan: true,
		ikutJp: true,
	});
	const hasil = [1, 2, 3].map((jam) =>
		hitungLembur({
			sistemKerja: "5-hari",
			jenisUpah: "bulanan",
			upahPokok: prefill.gajiPokok,
			tunjanganTetap: 0,
			tunjanganTidakTetap: 0,
			upahHarian: 0,
			rataRataSatuanHasil: 0,
			upahMinimum: 0,
			baris: [{ jenisHari: "hari-kerja", jam, jumlahHari: 1 }],
		})
	);
	if (takeHome.status !== "valid") return null;
	return {
		takeHome,
		upahSejam: hasil[0].upahSejam,
		lembur: hasil.map(({ totalJam, total }) => ({
			jam: totalJam,
			total: total ?? 0,
		})),
	};
}
