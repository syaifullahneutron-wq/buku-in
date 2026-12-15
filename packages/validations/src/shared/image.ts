import { z } from "zod";

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

const DATA_URL = /^data:image\/(png|jpe?g);base64,([A-Za-z0-9+/]+={0,2})$/;
// First bytes of a real PNG / JPEG file, so a renamed script or SVG that only
// claims an image MIME is refused on the server.
const MAGIC = {
	png: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
	jpeg: [0xff, 0xd8, 0xff],
};

/** PNG/JPEG data URL, at most 2 MB decoded, verified by its magic bytes. */
export const imageDataUrl = z.string().superRefine((value, ctx) => {
	const bad = (message: string) => ctx.addIssue({ code: "custom", message });
	// Cheap length cut-off first so a huge string never reaches the regex.
	if (value.length > Math.ceil((MAX_IMAGE_BYTES * 4) / 3) + 64) {
		return bad("Ukuran gambar maksimal 2MB");
	}
	const match = DATA_URL.exec(value);
	if (!match) return bad("Lampiran harus berupa gambar JPG, JPEG, atau PNG");
	const [, kind, base64] = match;
	const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
	if ((base64.length * 3) / 4 - padding > MAX_IMAGE_BYTES) {
		return bad("Ukuran gambar maksimal 2MB");
	}
	let head: string;
	try {
		head = atob(base64.slice(0, 12));
	} catch {
		return bad("Data gambar tidak valid");
	}
	const signature = kind === "png" ? MAGIC.png : MAGIC.jpeg;
	if (!signature.every((byte, index) => head.charCodeAt(index) === byte)) {
		return bad("Isi file bukan gambar JPG atau PNG yang valid");
	}
});
