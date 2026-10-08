import { Hr, Tailwind, Text } from "@react-email/components";

export default function Footer({
	email,
	marketing,
	message,
}: {
	email: string;
	marketing?: boolean;
	message?: string;
}) {
	if (marketing) {
		return null;
	}

	const parts = (message ?? "").split("{email}");

	return (
		<Tailwind>
			<Hr className="mx-0 my-6 w-full border border-gray-200" />
			<Text className="text-[12px] leading-6 text-gray-500">
				{parts.length > 1 ? (
					<>
						{parts[0]}
						<span className="text-black">{email}</span>
						{parts.slice(1).join(email)}
					</>
				) : (
					message
				)}
			</Text>
		</Tailwind>
	);
}
