import {
	ArrowDownLeft,
	ArrowUpRight,
	Banknote,
	BarChart3,
	Bell,
	CalendarCheck,
	ClipboardList,
	DatabaseBackup,
	LayoutDashboard,
	ScrollText,
	Settings,
	ShieldCheck,
	Tags,
	TrendingDown,
	Users,
	Wallet,
	type LucideIcon,
} from "lucide-react";

export type NavItem = {
	title: string;
	url: string;
	icon: LucideIcon;
	ownerOnly?: boolean;
};

export const financeItems: NavItem[] = [
	{ title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
	{ title: "Pemasukan", url: "/pemasukan", icon: ArrowDownLeft },
	{ title: "Pengeluaran", url: "/pengeluaran", icon: ArrowUpRight },
	{ title: "Pesanan", url: "/pesanan", icon: ClipboardList },
	{ title: "Rugi", url: "/rugi", icon: TrendingDown },
	{ title: "Laporan", url: "/laporan", icon: BarChart3 },
	{ title: "Mutasi Saldo", url: "/mutasi", icon: Wallet },
	{ title: "Notifikasi", url: "/notifikasi", icon: Bell },
];

export const ownerItems: NavItem[] = [
	{ title: "Karyawan", url: "/karyawan", icon: Users, ownerOnly: true },
	{ title: "Absensi", url: "/absensi", icon: CalendarCheck, ownerOnly: true },
	{ title: "Penggajian", url: "/penggajian", icon: Banknote, ownerOnly: true },
	{ title: "Kategori", url: "/kategori", icon: Tags, ownerOnly: true },
];

export const settingItems: NavItem[] = [
	{ title: "Audit Log", url: "/audit-log", icon: ScrollText, ownerOnly: true },
	{
		title: "Backup & Restore",
		url: "/backup",
		icon: DatabaseBackup,
		ownerOnly: true,
	},
	{ title: "Pengaturan", url: "/pengaturan", icon: Settings, ownerOnly: true },
	{
		title: "Manajemen Admin",
		url: "/manajemen-admin",
		icon: ShieldCheck,
		ownerOnly: true,
	},
];
