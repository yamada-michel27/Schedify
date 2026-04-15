"use client";

import { useState } from "react";

type Props = {
  url: string;
};

export function CopyUrlButton({ url }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="shrink-0 rounded-md border border-gray-300 bg-white px-3 py-1.5
        text-xs text-gray-600 hover:bg-gray-50 transition-colors"
    >
      {copied ? "コピーしました！" : "URLをコピー"}
    </button>
  );
}
