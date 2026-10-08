import {
	Body,
	Container,
	Head,
	Html,
	Preview,
	Tailwind,
	Text,
} from "@react-email/components";

import Footer from "./components/Footer";

type EmailOtpCopy = {
	preview: string;
	title: string;
	greeting: string;
	body: string;
	expires: string;
	feedback: string;
	signoff: string;
	footer: string;
	subject: string;
};

type EmailOtpSignInProps = {
	email: string;
	otp: string;
	locale?: string;
	copy: EmailOtpCopy;
};

export function EmailOtpSignIn({
	email,
	otp,
	locale = "en",
	copy,
}: EmailOtpSignInProps) {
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
						<Text className="my-6 text-center text-3xl font-bold tracking-[0.35em] text-black">
							{otp}
						</Text>
						<Text className="text-sm leading-6 text-black">
							{copy.expires}
						</Text>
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
