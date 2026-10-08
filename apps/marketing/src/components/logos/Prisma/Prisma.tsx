import Image from "next/image";

export const Prisma = () => {
	return (
		<Image
			src="/prisma.svg"
			alt="Prisma Logo"
			className="dark:invert"
			width={100}
			height={100}
		/>
	);
};
