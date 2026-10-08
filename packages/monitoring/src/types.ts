import { BREADCRUMB_CATEGORY } from "./constants";

export type BreadcrumbCategory =
	(typeof BREADCRUMB_CATEGORY)[keyof typeof BREADCRUMB_CATEGORY];

export type ExtraContext = {
	[key: string]: unknown;
};
