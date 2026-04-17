"use client";

import { useState, useTransition } from "react";
import { Button } from "@/app/components/ui/Button";
import { setupNickname } from "@/app/actions/visitors";

type Props = {
  next: string;
};

export function NicknameForm({ next }: Props) {
  const [nickname, setNickname] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        await setupNickname(nickname, next);
      } catch (e) {
        setError(e instanceof Error ? e.message : "エラーが発生しました");
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="nickname" className="block text-sm font-medium text-gray-700 mb-1">
          ニックネーム <span className="text-red-500">*</span>
        </label>
        <input
          id="nickname"
          type="text"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          placeholder="例: たろう"
          required
          disabled={isPending}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
            disabled:bg-gray-50"
        />
        <p className="mt-1 text-xs text-gray-400">予約時に表示される名前です</p>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? "設定中..." : "設定する"}
      </Button>
    </form>
  );
}
