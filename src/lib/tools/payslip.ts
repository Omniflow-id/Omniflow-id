export interface PayslipItem {
	id: string;
	label: string;
	amount: number;
}

export interface PayslipCalculation {
	status: "valid" | "invalid";
	totalEarnings: number;
	totalDeductions: number;
	netPay: number;
	invalidItemIds: string[];
	message?: string;
}

export function calculatePayslip(
	earnings: PayslipItem[],
	deductions: PayslipItem[]
): PayslipCalculation {
	const invalidItemIds: string[] = [];
	let totalEarnings = 0;
	let totalDeductions = 0;

	for (const item of earnings) {
		if (!Number.isFinite(item.amount) || item.amount < 0) {
			invalidItemIds.push(item.id);
		} else {
			totalEarnings += item.amount;
		}
	}

	for (const item of deductions) {
		if (!Number.isFinite(item.amount) || item.amount < 0) {
			invalidItemIds.push(item.id);
		} else {
			totalDeductions += item.amount;
		}
	}

	if (invalidItemIds.length > 0) {
		return {
			status: "invalid",
			totalEarnings: 0,
			totalDeductions: 0,
			netPay: 0,
			invalidItemIds,
			message:
				"Nominal pendapatan dan potongan harus berupa angka valid dan tidak boleh negatif.",
		};
	}

	const roundedEarnings = Math.round(totalEarnings);
	const roundedDeductions = Math.round(totalDeductions);

	return {
		status: "valid",
		totalEarnings: roundedEarnings,
		totalDeductions: roundedDeductions,
		netPay: roundedEarnings - roundedDeductions,
		invalidItemIds: [],
	};
}
