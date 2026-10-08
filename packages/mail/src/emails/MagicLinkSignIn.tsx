import {
	Body,
	Container,
	Head,
	Html,
	Link,
	Preview,
	Tailwind,
	Text,
} from "@react-email/components";

import Footer from "./components/Footer";

type MagicLinkCopy = {
	preview: string;
	title: string;
	greeting: string;
	body: string;
	cta: string;
	orLink: string;
	feedback: string;
	signoff: string;
	footer: string;
};

type MagicLinkSignInProps = {
	email: string;
	url: string;
	locale?: string;
	copy: MagicLinkCopy;
};

export function MagicLinkSignIn({
	email,
	url,
	locale = "en",
	copy,
}: MagicLinkSignInProps) {
	return (
		<Html lang={locale}>
			<Head />
			<Preview>{copy.preview}</Preview>
			<Tailwind>
				<Body className="m-auto bg-white font-sans">
					<Container className="my-10 flex max-w-125 rounded border border-solid border-gray-200 px-10 py-5">
						<Text className="text-2xl font-extrabold">
							{copy.title}
						</Text>
						<Text className="text-sm leading-6 text-black">
							{copy.greeting}
						</Text>
						<Text className="text-sm leading-6 text-black">
							{copy.body}
						</Text>
						<Link
							className="mt-4 inline-block cursor-pointer rounded bg-green-600 px-4 py-2 text-white"
							href={url}
						>
							{copy.cta}
						</Link>
						<Text className="text-sm leading-6 text-black">
							{copy.orLink}
						</Text>
						<Link
							className="mt-4 text-sm leading-6 text-black"
							href={url}
						>
							{url}
						</Link>
						<Text className="text-sm leading-6 text-black">
							{copy.feedback}
						</Text>
						<Text className="text-sm font-light leading-6 text-gray-400">
							{copy.signoff}
						</Text>
						<Footer email={email} message={copy.footer} />
					</Container>
				</Body>
			</Tailwind>
		</Html>
	);
}
