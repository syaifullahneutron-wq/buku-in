import { ArrowLeft } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

const CONTACT_EMAIL = "hello@hilmirf.com";

type LegalDocumentProps = {
	namespace: "privacy" | "terms" | "license";
};

type LegalBlock =
	| { type: "p"; text: string }
	| { type: "lead"; lead: string; text: string }
	| { type: "ul"; items: string[] }
	| { type: "ol"; items: string[] }
	| { type: "h4"; text: string }
	| { type: "h5"; text: string }
	| { type: "contact" }
	| { type: "siteLink"; before: string; after?: string }
	| {
			type: "internalLink";
			before: string;
			href: "/privacy-policy" | "/terms-of-service" | "/license";
			linkText: string;
			after?: string;
	  };

type LegalSection = {
	title: string;
	blocks: LegalBlock[];
};

type StructuredLegalDoc = {
	title: string;
	intro: string[];
	effectiveDate?: string;
	lastUpdatedDate: string;
	contactName?: string;
	sections: LegalSection[];
};

export async function LegalDocument({ namespace }: LegalDocumentProps) {
	const t = await getTranslations(`legal.${namespace}`);
	const common = await getTranslations("legal");

	if (namespace === "license") {
		return <LicenseDocument t={t} common={common} />;
	}

	const doc = {
		title: t("title"),
		intro: t.raw("intro") as string[],
		effectiveDate: t.has("effectiveDate") ? t("effectiveDate") : undefined,
		lastUpdatedDate: t("lastUpdatedDate"),
		contactName: t.has("contactName") ? t("contactName") : undefined,
		sections: t.raw("sections") as LegalSection[],
	} satisfies StructuredLegalDoc;

	return (
		<div className="min-h-screen bg-background">
			<div className="container mx-auto max-w-4xl px-6 py-12">
				<BackHome label={common("backHome")} />
				<div className="prose prose-slate mt-6 dark:prose-invert container max-w-3xl py-12">
					<h1 className="mb-8 text-4xl font-bold">{doc.title}</h1>
					<div className="mb-8 rounded-lg bg-muted/30 p-6">
						{doc.effectiveDate ? (
							<p className="mb-2 text-sm text-muted-foreground">
								<strong>{common("effectiveDate")}</strong>{" "}
								{doc.effectiveDate}
							</p>
						) : null}
						<p className="mb-0 text-sm text-muted-foreground">
							<strong>{common("lastUpdated")}</strong>{" "}
							{doc.lastUpdatedDate}
						</p>
					</div>
					{doc.intro.map((paragraph) => (
						<p key={paragraph} className="mb-4 leading-relaxed">
							{paragraph}
						</p>
					))}
					{doc.sections.map((section) => (
						<section key={section.title}>
							<h3 className="mt-12 mb-4 text-2xl font-semibold">
								{section.title}
							</h3>
							<LegalBlocks
								blocks={section.blocks}
								contactName={doc.contactName}
							/>
						</section>
					))}
				</div>
			</div>
		</div>
	);
}

async function LicenseDocument({
	t,
	common,
}: {
	t: Awaited<ReturnType<typeof getTranslations>>;
	common: Awaited<ReturnType<typeof getTranslations>>;
}) {
	const keys = ["s1", "s2", "s3", "s4", "s5", "s6"] as const;

	return (
		<div className="min-h-screen bg-background">
			<div className="container mx-auto max-w-4xl px-6 py-12">
				<BackHome label={common("backHome")} />
				<div className="prose prose-slate max-w-none dark:prose-invert">
					<h1 className="mb-8 text-4xl font-bold">{t("title")}</h1>
					<div className="mb-8 rounded-lg bg-muted/30 p-6">
						<p className="mb-0 text-sm text-muted-foreground">
							<strong>{common("lastUpdated")}</strong>{" "}
							{t("lastUpdatedDate")}
						</p>
					</div>
					<p className="mb-8 text-lg leading-relaxed">{t("intro")}</p>
					{keys.map((key) => (
						<div key={key}>
							<h2 className="mt-12 mb-6 text-2xl font-semibold">
								{t(`${key}Title`)}
							</h2>
							<p>
								{t(`${key}Body`)}
								{key === "s6" ? (
									<>
										{" "}
										<a
											href={`mailto:${CONTACT_EMAIL}`}
											className="text-primary hover:underline"
										>
											{CONTACT_EMAIL}
										</a>
										.
									</>
								) : null}
							</p>
						</div>
					))}
				</div>
			</div>
		</div>
	);
}

function BackHome({ label }: { label: string }) {
	return (
		<Link
			href="/"
			className="mb-8 inline-flex items-center text-sm text-muted-foreground transition-colors hover:text-foreground"
		>
			<ArrowLeft className="mr-2 h-4 w-4" />
			{label}
		</Link>
	);
}

function LegalBlocks({
	blocks,
	contactName,
}: {
	blocks: LegalBlock[];
	contactName?: string;
}) {
	const siteUrl = process.env.NEXT_PUBLIC_MARKETING_URL?.trim() || "#";

	return (
		<>
			{blocks.map((block, index) => {
				const key = `${block.type}-${index}`;

				switch (block.type) {
					case "p":
						return (
							<p key={key} className="mb-4">
								{block.text}
							</p>
						);
					case "lead":
						return (
							<p key={key} className="mb-4">
								<strong>{block.lead}</strong> {block.text}
							</p>
						);
					case "h4":
						return (
							<h4
								key={key}
								className="mt-8 mb-3 text-xl font-medium"
							>
								{block.text}
							</h4>
						);
					case "h5":
						return (
							<h5
								key={key}
								className="mt-6 mb-2 text-lg font-medium"
							>
								{block.text}
							</h5>
						);
					case "ul":
						return (
							<ul
								key={key}
								className="mb-6 list-disc space-y-2 pl-6"
							>
								{block.items.map((item) => (
									<li key={item}>{item}</li>
								))}
							</ul>
						);
					case "ol":
						return (
							<ol
								key={key}
								className="mb-6 list-decimal space-y-2 pl-6"
							>
								{block.items.map((item) => (
									<li key={item}>{item}</li>
								))}
							</ol>
						);
					case "contact":
						return (
							<p key={key} className="mb-4">
								{contactName ? (
									<>
										{contactName}
										<br />
									</>
								) : null}
								<a
									href={`mailto:${CONTACT_EMAIL}`}
									className="text-primary hover:underline"
								>
									{CONTACT_EMAIL}
								</a>
							</p>
						);
					case "siteLink":
						return (
							<p key={key} className="mb-4">
								{block.before}{" "}
								<a
									href={siteUrl}
									className="text-primary hover:underline"
									rel="noopener noreferrer"
								>
									{siteUrl}
								</a>
								{block.after ? ` ${block.after}` : null}
							</p>
						);
					case "internalLink":
						return (
							<p key={key} className="mb-4">
								{block.before}{" "}
								<Link
									href={block.href}
									className="text-primary hover:underline"
								>
									{block.linkText}
								</Link>
								{block.after ? ` ${block.after}` : null}
							</p>
						);
					default:
						return null;
				}
			})}
		</>
	);
}
