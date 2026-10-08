"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { useSearchUsers as useSearchUsersQuery } from "./useSearchUsers";
import type { Option } from "@repo/ui/autocomplete";

export function useSearchUsers() {
	const [selectedOption, setSelectedOption] = useState<Option>({
		label: "",
		value: "",
	});
	const [inputValue, setInputValue] = useState<string>("");
	const [debouncedInputValue, setDebouncedInputValue] = useState<string>("");

	// Debounce input value
	useEffect(() => {
		const timer = setTimeout(() => {
			setDebouncedInputValue(inputValue);
		}, 400);

		return () => clearTimeout(timer);
	}, [inputValue]);

	const searchUsersQuery = useSearchUsersQuery(
		debouncedInputValue,
		debouncedInputValue.length > 0
	);

	const userOptions = useMemo(
		() =>
			searchUsersQuery.data?.map((user) => ({
				value: user.id,
				label: user.email,
			})) ?? [],
		[searchUsersQuery.data]
	);

	const handleInputChange = useCallback((value: string) => {
		setInputValue(value);
		if (!value) {
			setSelectedOption({ label: "", value: "" });
		}
	}, []);

	return {
		selectedOption,
		setSelectedOption,
		inputValue,
		setInputValue: handleInputChange,
		userOptions,
		searchUsersQuery,
	};
}
