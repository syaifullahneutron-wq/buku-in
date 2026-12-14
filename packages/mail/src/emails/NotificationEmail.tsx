import {
	Body,
	Container,
	Head,
	Heading,
	Html,
	Preview,
	Text,
} from "@react-email/components";

type NotificationEmailProps = {
	title: string;
	message: string;
};

/** PRD 4.F: optional email copy of an in-app notification. */
export function NotificationEmail({ title, message }: NotificationEmailProps) {
	return (
		<Html lang="id">
			<Head />
			<Preview>{title}</Preview>
			<Body className="m-auto bg-white font-sans">
				<Container className="my-10 max-w-125 rounded border border-solid border-gray-200 px-10 py-5">
					<Heading className="text-xl font-bold">{title}</Heading>
					<Text className="text-sm leading-6">{message}</Text>
					<Text className="text-xs text-gray-500">
						Email ini dikirim karena notifikasi email aktif di preferensi akun
						BUKU-IN Anda.
					</Text>
				</Container>
			</Body>
		</Html>
	);
}