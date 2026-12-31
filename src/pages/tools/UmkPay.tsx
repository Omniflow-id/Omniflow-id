import { Link } from "../../components/Link";
import { formatTerRate } from "../../lib/tools/pph21";
import { formatRupiah } from "../../lib/tools/umk";
import { getUmkPay } from "../../lib/tools/umk-pay";
import { ToolSection } from "./ToolLayout";

const rupiah = (amount: number) => formatRupiah(String(Math.round(amount)));

function Rows({ items }: { items: [string, string][] }) {
	return (
		<div className="tool-rows">
			{items.map(([label, value]) => (
				<div key={label}>
					<span>{label}</span>
					<span>{value}</span>
				</div>
			))}
		</div>
	);
}

export function UmkPay({ slug, name }: { slug: string; name: string }) {
	const pay = getUmkPay(slug);
	if (!pay) return null;
	const { karyawan, takeHomePay, terRateBasisPoints } = pay.takeHome;

	return (
		<ToolSection
			id="umk-pay-title"
			title={`Gaji bersih dan lembur dari ${name}`}
			lead="Contoh untuk karyawan lajang tanpa tanggungan (TK/0) yang digaji tepat sebesar upah minimum, tanpa tunjangan."
		>
			<div data-umk-pay className="umk-region tool-cells lg:grid-cols-2">
				<div data-umk-take-home className="tool-cell">
					<h3>Gaji bersih per bulan</h3>
					<p className="umk-figure">{rupiah(takeHomePay)}</p>
					<Rows
						items={[
							["BPJS Kesehatan 1%", rupiah(karyawan.bpjsKesehatan)],
							["Jaminan Hari Tua 2%", rupiah(karyawan.jht)],
							["Jaminan Pensiun 1%", rupiah(karyawan.jp)],
							[
								`PPh 21, TER ${formatTerRate(terRateBasisPoints)}`,
								rupiah(karyawan.pph21),
							],
						]}
					/>
					<p className="tool-detail">
						Upah minimum dikurangi empat potongan ini, dengan risiko kerja
						sangat rendah. PPh 21 Desember dihitung ulang setahun.
					</p>
					<p>
						<Link
							to={`/id/tools/kalkulator-gaji-bersih?umk=${slug}`}
							className="tool-link"
						>
							Ubah status dan tunjangan
						</Link>
					</p>
				</div>
				<div data-umk-overtime className="tool-cell">
					<h3>Upah lembur 1 jam di hari kerja</h3>
					<p className="umk-figure">{rupiah(pay.lembur[0].total)}</p>
					<Rows
						items={[
							["Upah sejam (sebulan ÷ 173)", rupiah(pay.upahSejam)],
							...pay.lembur
								.slice(1)
								.map(({ jam, total }): [string, string] => [
									`Lembur ${jam} jam`,
									rupiah(total),
								]),
						]}
					/>
					<p className="tool-detail">
						Jam pertama 1,5 kali upah sejam, jam berikutnya 2 kali.
					</p>
					<p>
						<Link to="/id/tools/kalkulator-lembur" className="tool-link">
							Hitung lembur hari libur
						</Link>
					</p>
				</div>
			</div>
		</ToolSection>
	);
}
