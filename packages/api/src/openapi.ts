import { Hono } from "hono";
import { apiReference } from "@scalar/hono-api-reference";

const errorResponse = {
	description: "Error response",
	content: {
		"application/json": {
			schema: {
				type: "object",
				properties: {
					message: { type: "string" },
				},
				required: ["message"],
			},
		},
	},
} as const;

export const openApiDocument = {
	openapi: "3.1.0",
	info: {
		title: "TurboJet API",
		version: "1.0.0",
		description:
			"Typed Hono API for the SaaS app. Interactive requests flow through TanStack Query on the frontend.",
	},
	servers: [
		{ url: "/api", description: "Current environment" },
		{ url: "http://localhost:3000/api", description: "Local development" },
	],
	tags: [
		{ name: "Me", description: "Session and account endpoints" },
		{ name: "Billing", description: "Subscription and billing actions" },
		{ name: "Onboarding", description: "First-run onboarding flow" },
		{ name: "Feedback", description: "Product feedback submissions" },
	],
	paths: {
		"/feedback": {
			post: {
				tags: ["Feedback"],
				summary: "Submit product feedback",
				description:
					"Authenticated users can omit email. Guests must provide an email address.",
				requestBody: {
					required: true,
					content: {
						"application/json": {
							schema: {
								type: "object",
								properties: {
									message: {
										type: "string",
										minLength: 10,
										maxLength: 1000,
									},
									type: {
										type: "string",
										enum: ["bug", "feature", "general"],
									},
									email: {
										type: "string",
										format: "email",
									},
								},
								required: ["message", "type"],
							},
						},
					},
				},
				responses: {
					"200": {
						description: "Feedback accepted",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										success: { type: "boolean" },
										feedback: {
											type: "object",
											properties: {
												id: { type: "string" },
												type: {
													type: "string",
													enum: [
														"bug",
														"feature",
														"general",
													],
												},
												createdAt: {
													type: "string",
													format: "date-time",
												},
											},
											required: [
												"id",
												"type",
												"createdAt",
											],
										},
									},
									required: ["success", "feedback"],
								},
							},
						},
					},
					"400": errorResponse,
					"429": errorResponse,
				},
			},
		},
		"/me": {
			get: {
				tags: ["Me"],
				summary: "Get current session",
				responses: {
					"200": {
						description: "Current session or null",
						content: {
							"application/json": {
								schema: {
									anyOf: [
										{
											type: "object",
											properties: {
												expiresAt: {
													type: "string",
													format: "date-time",
												},
												user: {
													type: "object",
													properties: {
														id: { type: "string" },
														name: {
															type: [
																"string",
																"null",
															],
														},
														email: {
															type: [
																"string",
																"null",
															],
															format: "email",
														},
														role: {
															type: "string",
														},
													},
													required: ["id", "role"],
												},
											},
											required: ["expiresAt", "user"],
										},
										{ type: "null" },
									],
								},
							},
						},
					},
				},
			},
			delete: {
				tags: ["Me"],
				summary: "Delete current account",
				requestBody: {
					required: true,
					content: {
						"application/json": {
							schema: {
								type: "object",
								properties: {
									email: {
										type: "string",
										format: "email",
									},
								},
								required: ["email"],
							},
						},
					},
				},
				responses: {
					"200": {
						description: "Account deleted",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										success: { type: "boolean" },
									},
									required: ["success"],
								},
							},
						},
					},
					"401": errorResponse,
				},
			},
		},
		"/me/sign-out": {
			post: {
				tags: ["Me"],
				summary: "Sign out current session",
				responses: {
					"200": {
						description: "Sign-out result",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										success: { type: "boolean" },
									},
									required: ["success"],
								},
							},
						},
					},
				},
			},
		},
		"/me/name": {
			patch: {
				tags: ["Me"],
				summary: "Update current user name",
				requestBody: {
					required: true,
					content: {
						"application/json": {
							schema: {
								type: "object",
								properties: {
									name: {
										type: "string",
										minLength: 1,
										maxLength: 30,
									},
								},
								required: ["name"],
							},
						},
					},
				},
				responses: {
					"200": {
						description: "Updated user",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										id: { type: "string" },
										name: { type: "string" },
									},
									required: ["id", "name"],
								},
							},
						},
					},
					"400": errorResponse,
					"401": errorResponse,
				},
			},
		},
		"/billing/checkout": {
			post: {
				tags: ["Billing"],
				summary: "Create a subscription checkout",
				requestBody: {
					required: true,
					content: {
						"application/json": {
							schema: {
								type: "object",
								properties: {
									name: { type: "string", maxLength: 30 },
									mobile: {
										type: "string",
										minLength: 8,
										maxLength: 20,
									},
									plan: {
										type: "string",
										enum: ["STARTER"],
									},
									interval: {
										type: "string",
										enum: ["monthly", "yearly"],
									},
								},
								required: ["mobile", "plan", "interval"],
							},
						},
					},
				},
				responses: {
					"200": {
						description: "Created checkout session",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										success: { type: "boolean" },
										checkoutUrl: {
											type: "string",
											format: "uri",
										},
									},
									required: ["success", "checkoutUrl"],
								},
							},
						},
					},
					"400": errorResponse,
					"401": errorResponse,
				},
			},
		},
		"/billing/portal": {
			post: {
				tags: ["Billing"],
				summary: "Open the billing portal for the active provider",
				responses: {
					"200": {
						description: "Portal link or provider message",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										success: { type: "boolean" },
										message: { type: "string" },
									},
									required: ["success", "message"],
								},
							},
						},
					},
					"401": errorResponse,
					"404": errorResponse,
				},
			},
		},
		"/billing/cancel": {
			post: {
				tags: ["Billing"],
				summary: "Cancel the active subscription",
				responses: {
					"200": {
						description: "Cancellation result",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										success: { type: "boolean" },
									},
									required: ["success"],
								},
							},
						},
					},
					"401": errorResponse,
					"404": errorResponse,
				},
			},
		},
		"/billing/subscription": {
			get: {
				tags: ["Billing"],
				summary: "Get subscription details for the current user",
				responses: {
					"200": {
						description: "Subscription details",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										hasSubscription: { type: "boolean" },
										subscription: {
											type: "object",
											nullable: true,
											properties: {
												id: { type: "string" },
												productId: { type: "string" },
												status: { type: "string" },
												amount: { type: "number" },
												currency: { type: "string" },
												recurringInterval: {
													type: "string",
												},
												currentPeriodStart: {
													type: "string",
													format: "date-time",
												},
												currentPeriodEnd: {
													type: "string",
													format: "date-time",
												},
											},
										},
										error: { type: "string" },
										errorType: { type: "string" },
									},
									required: ["hasSubscription"],
								},
							},
						},
					},
				},
			},
		},
		"/onboarding": {
			post: {
				tags: ["Onboarding"],
				summary: "Finish onboarding and create billing checkout",
				requestBody: {
					required: true,
					content: {
						"application/json": {
							schema: {
								type: "object",
								properties: {
									name: {
										type: "string",
										minLength: 1,
										maxLength: 30,
									},
									mobile: {
										type: "string",
										minLength: 8,
										maxLength: 20,
									},
									plan: {
										type: "string",
										enum: ["STARTER"],
									},
									interval: {
										type: "string",
										enum: ["monthly", "yearly"],
									},
								},
								required: [
									"name",
									"mobile",
									"plan",
									"interval",
								],
							},
						},
					},
				},
				responses: {
					"200": {
						description: "Onboarding result",
						content: {
							"application/json": {
								schema: {
									type: "object",
									properties: {
										success: { type: "boolean" },
										checkoutUrl: {
											type: "string",
											format: "uri",
										},
									},
									required: ["success", "checkoutUrl"],
								},
							},
						},
					},
					"400": errorResponse,
					"401": errorResponse,
				},
			},
		},
	},
} as const;

export const openApiRouter = new Hono()
	.get("/openapi.json", (c) => c.json(openApiDocument))
	.get(
		"/reference",
		apiReference({
			theme: "saturn",
			pageTitle: "TurboJet API Reference",
			url: "/api/openapi.json",
		}),
	);
