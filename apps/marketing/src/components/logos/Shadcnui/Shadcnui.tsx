import Image from "next/image";

export const Shadcnui = () => {
	return (
		<Image
			src="/shadcn-ui.svg"
			alt="Shadcnui Logo"
			className="dark:invert"
			width={100}
			height={100}
		/>
	);
};