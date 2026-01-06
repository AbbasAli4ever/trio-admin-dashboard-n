"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import { useEffect, useCallback, useState, useMemo } from "react";
import DOMPurify from "dompurify";
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Link as LinkIcon,
  Unlink,
  AlertTriangle,
} from "lucide-react";

// ============================================
// SANITIZATION CONFIGURATION
// ============================================

/**
 * Allowed HTML tags for rich text content
 * Only safe formatting tags - no scripts, iframes, forms, etc.
 */
const ALLOWED_TAGS = [
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "ul",
  "ol",
  "li",
  "a",
  "span",
];

/**
 * Allowed attributes per tag
 * Strictly limited to prevent XSS through attributes
 */
const ALLOWED_ATTR = ["href", "target", "rel", "class"];

/**
 * DOMPurify configuration for sanitization
 */
const PURIFY_OPTIONS = {
  ALLOWED_TAGS,
  ALLOWED_ATTR,
  ALLOW_DATA_ATTR: false,
  KEEP_CONTENT: true,
};

/**
 * Sanitize HTML content to prevent XSS attacks
 * @param html - Raw HTML string to sanitize
 * @returns Sanitized HTML string
 */
export function sanitizeHTML(html: string): string {
  if (!html || typeof html !== "string") {
    return "";
  }
  
  // Use DOMPurify to sanitize HTML
  const clean = DOMPurify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOW_DATA_ATTR: false,
    KEEP_CONTENT: true,
  });
  
  // Additional cleanup: remove any remaining inline styles via regex
  return clean.replace(/\s*style\s*=\s*["'][^"']*["']/gi, "");
}

/**
 * Validate HTML content length (in bytes)
 * @param html - HTML string to validate
 * @param maxBytes - Maximum allowed bytes (default 5KB)
 * @returns Object with validation result and details
 */
export function validateHTMLLength(
  html: string,
  maxBytes: number = 5 * 1024
): { isValid: boolean; currentBytes: number; maxBytes: number; message?: string } {
  const currentBytes = new Blob([html]).size;
  const isValid = currentBytes <= maxBytes;
  
  return {
    isValid,
    currentBytes,
    maxBytes,
    message: isValid
      ? undefined
      : `Description exceeds maximum size (${formatBytes(currentBytes)} / ${formatBytes(maxBytes)})`,
  };
}

/**
 * Format bytes to human-readable string
 */
function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

// ============================================
// RICH TEXT EDITOR COMPONENT
// ============================================

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  disabled?: boolean;
  maxLength?: number; // Character limit for text content
  maxBytes?: number; // Byte limit for HTML (default 5KB)
  className?: string;
  showValidation?: boolean; // Show validation warnings
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Enter description...",
  disabled = false,
  maxLength = 5000,
  maxBytes = 5 * 1024, // 5KB default
  className = "",
  showValidation = true,
}: RichTextEditorProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Sanitize incoming value
  const sanitizedInitialValue = useMemo(() => sanitizeHTML(value), [value]);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        // Disable features we don't want - prevents unsupported tags
        heading: false,
        codeBlock: false,
        code: false,
        blockquote: false,
        horizontalRule: false,
        dropcursor: false,
        gapcursor: false,
        strike: false, // Disable strikethrough
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
        validate: (href) => /^https?:\/\//.test(href), // Only allow http/https links
        HTMLAttributes: {
          class: "text-blue-600 underline hover:text-blue-800",
          rel: "noopener noreferrer",
          target: "_blank",
        },
      }),
    ],
    content: sanitizedInitialValue,
    editable: !disabled,
    immediatelyRender: false, // Fix SSR hydration mismatch
    onUpdate: ({ editor }) => {
      const rawHTML = editor.getHTML();
      
      // Sanitize output before passing to parent
      const sanitizedHTML = sanitizeHTML(rawHTML);
      
      // Validate byte length
      if (showValidation) {
        const validation = validateHTMLLength(sanitizedHTML, maxBytes);
        setValidationError(validation.message || null);
      }
      
      // Don't trigger onChange if content is just empty paragraph
      if (sanitizedHTML === "<p></p>" || sanitizedHTML === "") {
        onChange("");
      } else {
        onChange(sanitizedHTML);
      }
    },
    onFocus: () => setIsFocused(true),
    onBlur: () => setIsFocused(false),
    editorProps: {
      attributes: {
        class:
          "prose prose-sm max-w-none focus:outline-none min-h-[100px] px-3 py-2",
      },
      // Prevent paste of styled content - strip to plain text formatting
      handlePaste: (view, event) => {
        const html = event.clipboardData?.getData("text/html");
        if (html) {
          // Sanitize pasted HTML
          const sanitized = sanitizeHTML(html);
          // Let TipTap handle the sanitized content
          if (sanitized !== html) {
            event.preventDefault();
            const { state, dispatch } = view;
            const tr = state.tr.insertText(
              event.clipboardData?.getData("text/plain") || ""
            );
            dispatch(tr);
            return true;
          }
        }
        return false;
      },
    },
  });

  // Sync external value changes (e.g., when loading existing data)
  useEffect(() => {
    if (editor) {
      const currentHTML = editor.getHTML();
      // Sanitize the incoming value
      const sanitizedValue = sanitizeHTML(value || "");
      const normalizedValue = sanitizedValue || "";
      const normalizedCurrent = currentHTML === "<p></p>" ? "" : currentHTML;
      
      // Update content if value changed
      if (normalizedValue !== normalizedCurrent) {
        // Use setTimeout to ensure editor is ready after SSR hydration
        setTimeout(() => {
          editor.commands.setContent(sanitizedValue || "", { emitUpdate: false });
        }, 0);
      }
    }
  }, [value, editor]);

  // Update editable state when disabled prop changes
  useEffect(() => {
    if (editor) {
      editor.setEditable(!disabled);
    }
  }, [disabled, editor]);

  const setLink = useCallback(() => {
    if (!editor) return;

    const previousUrl = editor.getAttributes("link").href;
    const url = window.prompt("Enter URL:", previousUrl || "https://");

    if (url === null) return;

    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }

    // Ensure URL has a protocol
    let finalUrl = url.trim();
    if (!/^https?:\/\//i.test(finalUrl)) {
      finalUrl = "https://" + finalUrl;
    }

    editor.chain().focus().extendMarkRange("link").setLink({ href: finalUrl }).run();
  }, [editor]);

  if (!editor) {
    return (
      <div className="border border-gray-300 rounded-md bg-gray-50 min-h-[150px] animate-pulse" />
    );
  }

  const charCount = editor.getText().length;
  const isOverLimit = charCount > maxLength;

  return (
    <div
      className={`border rounded-md transition-colors ${
        isFocused ? "border-blue-500 ring-2 ring-blue-500" : "border-gray-300"
      } ${disabled ? "bg-gray-100 cursor-not-allowed" : "bg-white"} ${className}`}
    >
      {/* Toolbar */}
      <div className="flex items-center gap-1 px-2 py-1.5 border-b border-gray-200 bg-gray-50 rounded-t-md">
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          isActive={editor.isActive("bold")}
          disabled={disabled}
          title="Bold"
        >
          <Bold className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          isActive={editor.isActive("italic")}
          disabled={disabled}
          title="Italic"
        >
          <Italic className="w-4 h-4" />
        </ToolbarButton>

        <div className="w-px h-5 bg-gray-300 mx-1" />

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          isActive={editor.isActive("bulletList")}
          disabled={disabled}
          title="Bullet List"
        >
          <List className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          isActive={editor.isActive("orderedList")}
          disabled={disabled}
          title="Numbered List"
        >
          <ListOrdered className="w-4 h-4" />
        </ToolbarButton>

        <div className="w-px h-5 bg-gray-300 mx-1" />

        <ToolbarButton
          onClick={setLink}
          isActive={editor.isActive("link")}
          disabled={disabled}
          title="Add Link"
        >
          <LinkIcon className="w-4 h-4" />
        </ToolbarButton>

        {editor.isActive("link") && (
          <ToolbarButton
            onClick={() => editor.chain().focus().unsetLink().run()}
            disabled={disabled}
            title="Remove Link"
          >
            <Unlink className="w-4 h-4" />
          </ToolbarButton>
        )}

        <div className="ml-auto text-xs text-gray-500">
          <span className={isOverLimit ? "text-red-500 font-medium" : ""}>
            {charCount}
          </span>
          /{maxLength}
        </div>
      </div>

      {/* Editor Content */}
      <EditorContent
        editor={editor}
        className={disabled ? "opacity-60" : ""}
      />

      {/* Placeholder when empty */}
      {editor.isEmpty && !isFocused && (
        <div className="absolute top-[52px] left-3 text-gray-400 pointer-events-none text-sm">
          {placeholder}
        </div>
      )}

      {/* Validation Error */}
      {showValidation && validationError && (
        <div className="flex items-center gap-1.5 px-3 py-2 text-xs text-amber-700 bg-amber-50 border-t border-amber-200">
          <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
          <span>{validationError}</span>
        </div>
      )}
    </div>
  );
}

interface ToolbarButtonProps {
  onClick: () => void;
  isActive?: boolean;
  disabled?: boolean;
  title: string;
  children: React.ReactNode;
}

function ToolbarButton({
  onClick,
  isActive,
  disabled,
  title,
  children,
}: ToolbarButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`p-1.5 rounded transition-colors ${
        isActive
          ? "bg-blue-100 text-blue-700"
          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
      } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      {children}
    </button>
  );
}

/**
 * Component to safely render HTML content with proper styling
 * Use this in view/preview modes
 * ALWAYS sanitizes HTML before rendering to prevent XSS
 */
interface HTMLContentProps {
  html: string;
  className?: string;
}

export function HTMLContent({ html, className = "" }: HTMLContentProps) {
  if (!html || html === "<p></p>") {
    return <p className="text-gray-500 italic">No description provided.</p>;
  }

  // IMPORTANT: Always sanitize HTML before rendering
  const sanitizedHtml = sanitizeHTML(html);

  return (
    <div
      className={`prose prose-sm max-w-none ${className}`}
      dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
    />
  );
}

/**
 * Utility to check if a string contains potentially unsafe HTML
 * @param html - HTML string to check
 * @returns true if the HTML appears safe, false if it contains suspicious content
 */
export function isHTMLSafe(html: string): boolean {
  if (!html) return true;
  
  // Check for dangerous patterns
  const dangerousPatterns = [
    /<script/i,
    /<iframe/i,
    /<object/i,
    /<embed/i,
    /<form/i,
    /javascript:/i,
    /vbscript:/i,
    /on\w+\s*=/i, // onclick, onerror, etc.
    /style\s*=/i,
    /<svg/i,
    /<math/i,
  ];
  
  return !dangerousPatterns.some((pattern) => pattern.test(html));
}
