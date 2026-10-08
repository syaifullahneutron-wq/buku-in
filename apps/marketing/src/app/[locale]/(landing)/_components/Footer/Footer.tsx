import { Github, Rocket, Linkedin, Mail, Twitter } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { clientEnv } from "@repo/env/client";
import { Link } from "@/i18n/navigation";
import { LogoBadge } from "../LogoBadge/LogoBadge";
import { LocaleSwitcher } from "../LocaleSwitcher/LocaleSwitcher";

export async function Footer() {
	const t = await getTranslations();
	const locale = await getLocale();
	const docsHref = `${clientEnv.NEXT_PUBLIC_DOCS_URL.replace(/\/$/, "")}/${locale}`;
	const footerLinks = {
		product: [
			{ name: t("nav.features"), href: "#features" },
			{ name: t("nav.pricing"), href: "#pricing" },
			{ name: t("nav.socialProof"), href: "#social-proof" },
			{ name: t("nav.faq"), href: "#faq" },
			{ name: t("footer.docs"), href: docsHref, external: true },
		],
		legal: [
			{ name: t("footer.privacy"), href: "/privacy-policy" },
			{ name: t("footer.terms"), href: "/terms-of-service" },
			{ name: t("footer.license"), href: "/license" },
		],
	};

	const socials = [
		{ icon: Twitter, href: "https://twitter.com", label: "Twitter" },
		{ icon: Github, href: "https://github.com", label: "GitHub" },
		{ icon: Linkedin, href: "https://linkedin.com", label: "LinkedIn" },
		{
			icon: Mail,
			href: "mailto:hello@saasboilerplate.com",
			label: "Email",
		},
	];

	return (
		<footer className="border-t border-border/60 bg-secondary/40">
			<div className="mx-auto max-w-6xl px-6 py-16 lg:px-8">
				<div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
					<div className="col-span-2">
						<Link className="flex items-center gap-2" href="/">
							<Rocket className="size-5 text-primary" />
							<span className="text-base font-semibold tracking-tight">
								{t("nav.brand")}
							</span>
						</Link>
						<p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
							{t("footer.tagline")}
						</p>
						<div className="mt-6">
							<LogoBadge />
						</div>
					</div>

					<div>
						<h4 className="text-sm font-semibold text-foreground">
							{t("footer.product")}
						</h4>
						<ul className="mt-4 space-y-3">
							{footerLinks.product.map((link) => (
								<li key={link.name}>
									{"external" in link && link.external ? (
										<a
											className="text-sm text-muted-foreground transition-colors hover:text-foreground"
											href={link.href}
										>
											{link.name}
										</a>
									) : (
										<Link
											className="text-sm text-muted-foreground transition-colors hover:text-foreground"
											href={link.href}
										>
											{link.name}
										</Link>
									)}
								</li>
							))}
						</ul>
					</div>

					<div>
						<h4 className="text-sm font-semibold text-foreground">
							{t("footer.legal")}
						</h4>
						<ul className="mt-4 space-y-3">
							{footerLinks.legal.map((link) => (
								<li key={link.name}>
									<Link
										className="text-sm text-muted-foreground transition-colors hover:text-foreground"
										href={link.href}
									>
										{link.name}
									</Link>
								</li>
							))}
						</ul>
					</div>
				</div>

				<div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border/60 pt-8 sm:flex-row">
					<p className="text-xs text-muted-foreground">
						{t("footer.copyright", {
							year: new Date().getFullYear(),
						})}{" "}
						<Link
							href="https://hilmirf.com"
							target="_blank"
							rel="noopener noreferrer"
							className="text-foreground hover:underline"
						>
							HilmiRF
						</Link>
					</p>

					<div className="flex items-center gap-4">
						<LocaleSwitcher />
						{socials.map(({ icon: Icon, href, label }) => (
							<Link
								key={label}
								className="text-muted-foreground transition-colors hover:text-foreground"
								href={href}
								aria-label={label}
							>
								<Icon className="size-4" />
							</Link>
						))}
					</div>
				</div>
			</div>
		</footer>
	);
}
