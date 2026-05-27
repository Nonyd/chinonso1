import { generateHTML } from "@tiptap/html";
import StarterKit        from "@tiptap/starter-kit";
import { Link }          from "@tiptap/extension-link";
import Image             from "@tiptap/extension-image";

export function renderPostContent(jsonContent: string): string {
  try {
    const parsed = JSON.parse(jsonContent);
    return generateHTML(parsed, [StarterKit, Link, Image]);
  } catch {
    return jsonContent;
  }
}
