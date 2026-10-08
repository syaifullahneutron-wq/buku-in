"use client";

import { cn } from "@repo/ui/cn";
import { Check, ChevronsUpDown } from "lucide-react";

import { useAutocomplete } from "./hooks/use-auto-complete";
import { Button } from "@repo/ui/button";
import {
	Command,
	CommandEmpty,
	CommandInput,
	CommandItem,
	CommandList,
} from "@repo/ui/command";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@repo/ui/popover";
import { Spinner } from "@repo/ui/spinner";

export type Option = { label: string; value: string };

type ComboboxProps = {
	options: Option[];
	searchPlaceholder: string;
	inputPlaceholder: string;
	selectedOption: Option;
	setSelectedOption: React.Dispatch<React.SetStateAction<Option>>;
	emptyCommandMessage: string;
	onInputChange?: (searchQuery: string) => void;
	isLoading?: boolean;
};

export function Autocomplete({
	options,
	searchPlaceholder,
	inputPlaceholder,
	selectedOption,
	setSelectedOption,
	emptyCommandMessage,
	onInputChange,
	isLoading,
}: ComboboxProps) {
	const { open, setOpen, findCorrespondingOption, handleSelect } =
		useAutocomplete({ options, selectedOption, setSelectedOption });

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<Button
					aria-expanded={open}
					className="w-full max-w-[256px] justify-between xs:max-w-[443px] md:max-w-131.75"
					disabled={isLoading}
					role="combobox"
					variant="outline"
				>
					{selectedOption.label
						? findCorrespondingOption()
						: inputPlaceholder}

					{isLoading ? (
						<Spinner className="mr-0 size-4" />
					) : (
						<ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
					)}
				</Button>
			</PopoverTrigger>
			<PopoverContent className="w-[256px] p-0 xs:w-[443px] md:w-131.75">
				<Command>
					<CommandInput
						placeholder={searchPlaceholder}
						onValueChange={(searchString: string) => {
							if (onInputChange) {
								onInputChange(searchString);
							}
						}}
					/>
					<CommandList>
						<CommandEmpty>{emptyCommandMessage}</CommandEmpty>
						{options.length > 0 &&
							options.map((option) => (
								<CommandItem
									key={option.value}
									disabled={isLoading}
									value={option.label}
									onSelect={handleSelect}
								>
									<div className="mr-2">
										<Check
											className={cn(
												"mr-2 h-4 w-4",
												selectedOption.value.toLowerCase() ===
													option.value.toLowerCase()
													? "opacity-100"
													: "opacity-0",
											)}
										/>
									</div>
									{option.label}
								</CommandItem>
							))}
					</CommandList>
				</Command>
			</PopoverContent>
		</Popover>
	);
}
