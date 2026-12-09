import type { ReactNode } from "react";
import { useEffect } from "react";
import Underline from "@tiptap/extension-underline";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  List,
  ListOrdered,
  Redo2,
  UnderlineIcon,
  Undo2
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface RichTextEditorProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function RichTextEditor({ value = "", onChange, placeholder, className }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [StarterKit, Underline],
    content: value,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "min-h-32 px-3 py-2 text-sm outline-none [&_p]:my-1 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5"
      }
    },
    onUpdate: ({ editor }) => onChange?.(editor.getHTML())
  });

  useEffect(() => {
    if (!editor || editor.getHTML() === value) return;
    editor.commands.setContent(value || "", { emitUpdate: false });
  }, [editor, value]);

  if (!editor) return null;

  const toolbarButton = (label: string, active: boolean, onClick: () => void, icon: ReactNode) => (
    <Button type="button" size="icon-xs" variant={active ? "secondary" : "ghost"} aria-label={label} onClick={onClick}>
      {icon}
    </Button>
  );

  return (
    <div className={`overflow-hidden rounded-md border ${className ?? ""}`}>
      <div className="flex flex-wrap items-center gap-1 border-b p-1">
        {toolbarButton(
          "Paragraph",
          editor.isActive("paragraph"),
          () => editor.chain().focus().setParagraph().run(),
          <span className="text-xs font-medium">P</span>
        )}
        {toolbarButton(
          "Heading 1",
          editor.isActive("heading", { level: 1 }),
          () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
          <Heading1 className="size-4" />
        )}
        {toolbarButton(
          "Heading 2",
          editor.isActive("heading", { level: 2 }),
          () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
          <Heading2 className="size-4" />
        )}
        {toolbarButton(
          "Heading 3",
          editor.isActive("heading", { level: 3 }),
          () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
          <Heading3 className="size-4" />
        )}
        {toolbarButton(
          "Bold",
          editor.isActive("bold"),
          () => editor.chain().focus().toggleBold().run(),
          <Bold className="size-4" />
        )}
        {toolbarButton(
          "Italic",
          editor.isActive("italic"),
          () => editor.chain().focus().toggleItalic().run(),
          <Italic className="size-4" />
        )}
        {toolbarButton(
          "Underline",
          editor.isActive("underline"),
          () => editor.chain().focus().toggleUnderline().run(),
          <UnderlineIcon className="size-4" />
        )}
        {toolbarButton(
          "Bullet list",
          editor.isActive("bulletList"),
          () => editor.chain().focus().toggleBulletList().run(),
          <List className="size-4" />
        )}
        {toolbarButton(
          "Numbered list",
          editor.isActive("orderedList"),
          () => editor.chain().focus().toggleOrderedList().run(),
          <ListOrdered className="size-4" />
        )}
        <span className="ml-auto flex gap-1">
          {toolbarButton("Undo", false, () => editor.chain().focus().undo().run(), <Undo2 className="size-4" />)}
          {toolbarButton("Redo", false, () => editor.chain().focus().redo().run(), <Redo2 className="size-4" />)}
        </span>
      </div>
      <EditorContent editor={editor} />
      {!value && <span className="sr-only">{placeholder}</span>}
    </div>
  );
}
