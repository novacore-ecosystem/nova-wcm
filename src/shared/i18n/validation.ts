import type { TranslationDictionary } from "@novacore-ecosystem/frontend-foundation";

type Row = [source: string, key: string, en: string, vi: string];

const ROWS: Row[] = [
  [
    "Add the context text this group should provide",
    "contextText",
    "Add the context text this group should provide",
    "Nhập nội dung ngữ cảnh mà nhóm này cung cấp",
  ],
  ["Author is required", "author", "Author is required", "Vui lòng nhập tác giả"],
  [
    "Content type is required",
    "contentType",
    "Content type is required",
    "Vui lòng chọn loại nội dung",
  ],
  ["Email is required", "email", "Email is required", "Vui lòng nhập email"],
  ["Email không hợp lệ", "emailInvalid", "Enter a valid email", "Email không hợp lệ"],
  ["Enter a valid email", "emailInvalid", "Enter a valid email", "Email không hợp lệ"],
  ["Enter a valid URL", "urlInvalid", "Enter a valid URL", "URL không hợp lệ"],
  ["URL không hợp lệ", "urlInvalid", "Enter a valid URL", "URL không hợp lệ"],
  ["Enter a valid image URL", "imageUrlInvalid", "Enter a valid image URL", "URL ảnh không hợp lệ"],
  ["URL ảnh không hợp lệ", "imageUrlInvalid", "Enter a valid image URL", "URL ảnh không hợp lệ"],
  [
    "Keep it under 160 characters so it doesn't get cut off in search results",
    "seoDescription",
    "Keep it under 160 characters so it doesn't get cut off in search results",
    "Giữ dưới 160 ký tự để không bị cắt trên kết quả tìm kiếm",
  ],
  [
    "Keep it under 60 characters so it doesn't get cut off in search results",
    "seoTitle",
    "Keep it under 60 characters so it doesn't get cut off in search results",
    "Giữ dưới 60 ký tự để không bị cắt trên kết quả tìm kiếm",
  ],
  [
    "Keep it under 160 characters — this shows in product lists",
    "productSummary",
    "Keep it under 160 characters — this shows in product lists",
    "Giữ dưới 160 ký tự — nội dung này hiện trong danh sách sản phẩm",
  ],
  ["Name is required", "name", "Name is required", "Vui lòng nhập tên"],
  ["Password is required", "password", "Password is required", "Vui lòng nhập mật khẩu"],
  [
    "Pick at least one skill AI is allowed to help with",
    "aiSkill",
    "Pick at least one skill AI is allowed to help with",
    "Chọn ít nhất một kỹ năng mà AI được phép hỗ trợ",
  ],
  ["Please select a category", "category", "Please select a category", "Vui lòng chọn danh mục"],
  ["Slug is required", "slug", "Slug is required", "Vui lòng nhập đường dẫn"],
  ["Vui lòng nhập đường dẫn", "slug", "Slug is required", "Vui lòng nhập đường dẫn"],
  ["Summary is required", "summary", "Summary is required", "Vui lòng nhập tóm tắt"],
  [
    "Target language is required",
    "targetLanguage",
    "Target language is required",
    "Vui lòng chọn ngôn ngữ đích",
  ],
  [
    "Tell us what this content should achieve",
    "objective",
    "Tell us what this content should achieve",
    "Cho biết nội dung này cần đạt mục tiêu gì",
  ],
  ["Title is required", "title", "Title is required", "Vui lòng nhập tiêu đề"],
  ["Topic is required", "topic", "Topic is required", "Vui lòng nhập chủ đề"],
  [
    "Use lowercase letters, numbers, and hyphens only",
    "slugFormat",
    "Use lowercase letters, numbers, and hyphens only",
    "Chỉ dùng chữ thường, số và dấu gạch ngang",
  ],
  [
    "Đường dẫn chỉ gồm chữ thường, số và dấu gạch ngang",
    "slugFormat",
    "Use lowercase letters, numbers, and hyphens only",
    "Chỉ dùng chữ thường, số và dấu gạch ngang",
  ],
  [
    "Vui lòng nhập URL ảnh chia sẻ",
    "shareImage",
    "Enter the share image URL",
    "Vui lòng nhập URL ảnh chia sẻ",
  ],
  [
    "Vui lòng nhập mô tả mặc định",
    "defaultDescription",
    "Enter the default description",
    "Vui lòng nhập mô tả mặc định",
  ],
  [
    "Vui lòng nhập nội dung trang",
    "pageContent",
    "Enter the page content",
    "Vui lòng nhập nội dung trang",
  ],
  [
    "Vui lòng nhập tiêu đề mặc định",
    "defaultTitle",
    "Enter the default title",
    "Vui lòng nhập tiêu đề mặc định",
  ],
  [
    "Vui lòng nhập tiêu đề trang",
    "pageTitle",
    "Enter the page title",
    "Vui lòng nhập tiêu đề trang",
  ],
  ["Vui lòng nhập tên mục", "itemName", "Enter the item name", "Vui lòng nhập tên mục"],
  ["Vui lòng nhập tên tệp", "fileName", "Enter the file name", "Vui lòng nhập tên tệp"],
  ["Vui lòng nhập tên website", "siteName", "Enter the website name", "Vui lòng nhập tên website"],
  [
    "Write something before saving",
    "content",
    "Write something before saving",
    "Hãy viết nội dung trước khi lưu",
  ],
];

const MAX_CHARS = /^Keep it under (\d+) characters$/;

const KEY_BY_SOURCE = new Map(ROWS.map(([source, key]) => [source, key]));

function section(pick: 2 | 3): TranslationDictionary {
  const entries = ROWS.map((row) => [row[1], row[pick]] as const);
  return Object.fromEntries(entries) as TranslationDictionary;
}

/** Validation messages by locale, layered into the app dictionary */
export const VALIDATION_DICTIONARY: Record<string, TranslationDictionary> = {
  en: {
    validation: {
      ...section(2),
      maxChars: "Keep it under {{count}} characters",
    },
  },
  vi: {
    validation: {
      ...section(3),
      maxChars: "Giữ dưới {{count}} ký tự",
    },
  },
};

type Translate = (
  key: string,
  fallback?: string,
  values?: Record<string, string | number>,
) => string;

/** Translates a schema message; unknown text passes through unchanged */
export function translateValidation(message: string, t: Translate): string {
  const key = KEY_BY_SOURCE.get(message);
  if (key) return t(`validation.${key}`, message);

  const count = MAX_CHARS.exec(message)?.[1];
  if (count) return t("validation.maxChars", message, { count });

  return message;
}
