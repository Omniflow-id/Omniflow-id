import type { ModuleId } from "./moduleCatalog";
import type { WebsiteLocale } from "./website";

interface ModuleOverviewLocaleContent {
	badge: string;
	title: string;
	subtitle: string;
	description: string;
	capabilitiesTitle: string;
	capabilities: string[];
	useCasesTitle: string;
	useCases: string[];
}

type ModuleOverviewContentMap = Partial<
	Record<ModuleId, Record<WebsiteLocale, ModuleOverviewLocaleContent>>
>;

export const moduleOverviewContent: ModuleOverviewContentMap = {
	vecta: {
		en: {
			badge: "AI Bot CRM",
			title: "Customer conversations with Omniflow Vecta",
			subtitle:
				"Vecta brings chat history and CRM records together. Agents can review AI suggestions before replying to a customer.",
			description:
				"Choose how Vecta assists your team based on the type of request.",
			capabilitiesTitle: "How Vecta helps agents",
			capabilities: [
				"Keep customer conversations and follow-ups in one place.",
				"Choose the AI model, instructions and response flow for each type of request.",
				"Review previous messages and CRM records before you reply.",
			],
			useCasesTitle: "Who uses Vecta",
			useCases: [
				"Support teams handling similar requests across several agents.",
				"Sales teams following up on earlier conversations with prospects.",
				"Businesses using a chat assistant to answer common questions.",
			],
		},
		id: {
			badge: "AI Bot CRM",
			title: "Percakapan pelanggan di Omniflow Vecta",
			subtitle:
				"Vecta menyatukan riwayat chat dan data CRM. Agen bisa meninjau saran jawaban dari AI sebelum membalas pelanggan.",
			description:
				"Atur cara Vecta membantu agen sesuai jenis pertanyaan yang masuk.",
			capabilitiesTitle: "Cara kerja Vecta",
			capabilities: [
				"Simpan percakapan pelanggan dan catatan tindak lanjut di satu tempat.",
				"Pilih model AI, instruksi, dan alur respons untuk tiap jenis permintaan.",
				"Tinjau pesan sebelumnya dan catatan CRM sebelum membalas.",
			],
			useCasesTitle: "Siapa yang memakai Vecta?",
			useCases: [
				"Tim layanan pelanggan yang membagi pertanyaan serupa ke beberapa agen.",
				"Tim penjualan yang perlu menindaklanjuti percakapan dengan calon pelanggan.",
				"Bisnis yang memakai asisten chat untuk menjawab pertanyaan rutin.",
			],
		},
		zh: {
			badge: "AI Bot CRM",
			title: "使用 Omniflow Vecta 管理客户对话",
			subtitle:
				"Vecta 将聊天记录与 CRM 资料整合在一起。客服人员可在回复客户前审核 AI 的建议。",
			description: "根据客户的咨询类型，设置 Vecta 协助客服人员的方式。",
			capabilitiesTitle: "Vecta 如何协助客服",
			capabilities: [
				"集中管理客户对话和跟进记录。",
				"为每类请求选择 AI 模型、提示词和回复流程。",
				"回复前查看历史消息和 CRM 记录。",
			],
			useCasesTitle: "适用团队",
			useCases: [
				"由多名客服人员处理同类咨询的服务团队。",
				"需要跟进潜在客户对话的销售团队。",
				"使用聊天助手回答常见问题的企业。",
			],
		},
	},
};

export function getModuleOverviewContent(
	moduleId: ModuleId,
	locale: WebsiteLocale
) {
	const contentByLocale = moduleOverviewContent[moduleId];

	if (!contentByLocale) {
		return undefined;
	}

	return contentByLocale[locale] || contentByLocale.en;
}
