import React, { useEffect, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  List,
  Underline,
} from 'lucide-react';
import { sanitizeDiaryHtml } from '../../services/sanitizer';

export function RichTextEditor({
  initialHtml = '',
  entryKey,
  onChangeHtml,
  placeholder = 'Write freely... everything here is encrypted and only for you.',
}) {
  const editorRef = useRef(null);
  const [formats, setFormats] = useState({
    bold: false,
    italic: false,
    underline: false,
    list: false,
    align: 'left',
  });

  // Load initial content only when switching entryKey (e.g. new vs editing a different entry)
  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.innerHTML = sanitizeDiaryHtml(initialHtml || '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entryKey]);

  const syncFormatState = () => {
    try {
      const bold = document.queryCommandState('bold');
      const italic = document.queryCommandState('italic');
      const underline = document.queryCommandState('underline');
      const list = document.queryCommandState('insertUnorderedList');
      let align = 'left';
      if (document.queryCommandState('justifyCenter')) align = 'center';
      else if (document.queryCommandState('justifyRight')) align = 'right';
      setFormats({ bold, italic, underline, list, align });
    } catch {
      // ignore if selection outside document
    }
  };

  const applyCommand = (command) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false, null);
    syncFormatState();
    onChangeHtml(editorRef.current.innerHTML);
  };

  const handleInput = () => {
    if (!editorRef.current) return;
    onChangeHtml(editorRef.current.innerHTML);
    syncFormatState();
  };

  const handlePaste = (e) => {
    // Paste as clean plain text to preserve the notebook aesthetic and prevent messy styles
    e.preventDefault();
    const text = e.clipboardData?.getData('text/plain') || '';
    document.execCommand('insertText', false, text);
  };

  const toolbarButtons = [
    { id: 'bold', label: 'Bold', icon: Bold, active: formats.bold, cmd: 'bold' },
    { id: 'italic', label: 'Italic', icon: Italic, active: formats.italic, cmd: 'italic' },
    {
      id: 'underline',
      label: 'Underline',
      icon: Underline,
      active: formats.underline,
      cmd: 'underline',
    },
    {
      id: 'list',
      label: 'Bullet List',
      icon: List,
      active: formats.list,
      cmd: 'insertUnorderedList',
    },
    {
      id: 'left',
      label: 'Align Left',
      icon: AlignLeft,
      active: formats.align === 'left',
      cmd: 'justifyLeft',
    },
    {
      id: 'center',
      label: 'Align Center',
      icon: AlignCenter,
      active: formats.align === 'center',
      cmd: 'justifyCenter',
    },
    {
      id: 'right',
      label: 'Align Right',
      icon: AlignRight,
      active: formats.align === 'right',
      cmd: 'justifyRight',
    },
  ];

  return (
    <div className="rounded-3xl border border-[#F4B8C8]/50 bg-white overflow-hidden shadow-2xs">
      {/* Formatting toolbar */}
      <div
        className="flex flex-wrap items-center gap-1 px-4 py-2.5 bg-[#FFF9FB] border-b border-[#F4B8C8]/35"
        role="toolbar"
        aria-label="Text formatting"
      >
        {toolbarButtons.map((btn, idx) => {
          const Icon = btn.icon;
          const showDivider = idx === 3 || idx === 4;
          return (
            <React.Fragment key={btn.id}>
              {showDivider && (
                <span className="w-px h-5 bg-[#F4B8C8]/45 mx-1" aria-hidden="true" />
              )}
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  applyCommand(btn.cmd);
                }}
                aria-label={btn.label}
                aria-pressed={btn.active}
                title={btn.label}
                className={`p-2 rounded-xl transition-colors cursor-pointer ${
                  btn.active
                    ? 'bg-[#FCE4EC] text-[#A53D65]'
                    : 'text-[#7A6771] hover:bg-[#FFF1F5] hover:text-[#40333A]'
                }`}
              >
                <Icon className="w-4 h-4" />
              </button>
            </React.Fragment>
          );
        })}
      </div>

      {/* Paper writing surface */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleInput}
        onKeyUp={syncFormatState}
        onMouseUp={syncFormatState}
        onPaste={handlePaste}
        data-placeholder={placeholder}
        aria-label="Diary entry body"
        className="diary-editor-surface diary-prose journal-paper min-h-[320px] sm:min-h-[380px] px-5 sm:px-8 py-6"
      />
    </div>
  );
}
