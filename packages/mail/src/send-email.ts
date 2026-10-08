import type { ReactElement } from "react";
import { render } from "@react-email/components";
import { env } from "@repo/env";
import nodemailer from "nodemailer";
import { resend } from "./resend";

export type SendEmailOptions = {
	from?: string;
	email: string[];
	subject: string;
	react: ReactElement;
};

function isSmtpConfigured() {
	return Boolean(env.SMTP_HOST);
}

async function sendViaSmtp(options: SendEmailOptions, html: string) {
	const transporter = nodemailer.createTransport({
		host: env.SMTP_HOST,
		port: Number(env.SMTP_PORT ?? "1025"),
		secure: false,
		auth:
			env.SMTP_USER && env.SMTP_PASS
				? {
						user: env.SMTP_USER,
						pass: env.SMTP_PASS,
					}
				: undefined,
	});

	await transporter.sendMail({
		from: options.from ?? env.RESEND_EMAIL_DOMAIN,
		to: options.email,
		subject: options.subject,
		html,
	});
}

async function sendViaResend(options: SendEmailOptions, html: string) {
	await resend.emails.send({
		from: options.from ?? env.RESEND_EMAIL_DOMAIN,
		to: options.email,
		subject: options.subject,
		html,
	});
}

export async function sendEmail(options: SendEmailOptions) {
	const html = await render(options.react);
	await sendViaResend(options, html);
	// if (isSmtpConfigured()) {
	// 	await sendViaSmtp(options, html);
	// } else {
	// 	await sendViaResend(options, html);
	// }

	return { success: true as const };
}
