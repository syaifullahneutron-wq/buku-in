import { cn } from "@repo/ui/cn";
import Image from "next/image";

interface Avatar {
	imageUrl: string;
	profileUrl: string;
}
interface AvatarCirclesProps {
	className?: string;
	numPeople?: number;
	avatarUrls: Avatar[];
	priority?: boolean;
}

export const AvatarCircles = ({
	numPeople,
	className,
	avatarUrls,
	priority = false,
}: AvatarCirclesProps) => {
	return (
		<div
			className={cn(
				"z-10 flex -space-x-4 rtl:space-x-reverse",
				className,
			)}
		>
			{avatarUrls.map((url, index) => (
				<a
					key={index}
					href={url.profileUrl}
					target="_blank"
					rel="noopener noreferrer"
				>
					<Image
						className="h-10 w-10 rounded-full border-2 border-white dark:border-gray-800"
						src={url.imageUrl}
						width={40}
						height={40}
						alt={`Avatar ${index + 1}`}
						priority={priority && index < 3}
					/>
				</a>
			))}
			{(numPeople ?? 0) > 0 && (
				<a
					className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-black text-center text-xs font-medium text-white hover:bg-gray-600 dark:border-gray-800 dark:bg-white dark:text-black"
					href=""
				>
					+{numPeople}
				</a>
			)}
		</div>
	);
};
