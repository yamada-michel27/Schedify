"use client";

import { useState, useTransition } from "react";
import { Button } from "@/app/components/ui/Button";
import { updateNickname } from "@/app/actions/visitors";
import { logout } from "@/app/actions/auth";

type Props = {
  nickname: string;
  email: string;
};

export function ProfileForm({ nickname, email: _email }: Props) {
  const [value, setValue] = useState(nickname);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSaved(false);
    startTransition(async () => {
      try {
        await updateNickname(value);
        setSaved(true);
      } catch (e) {
        setError(e instanceof Error ? e.message : "エラーが発生しました");
      }
    });
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label htmlFor="nickname" className="block text-sm font-medium text-gray-700 mb-1">
            ニックネーム
          </label>
          <input
            id="nickname"
            type="text"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setSaved(false);
            }}
            required
            disabled={isPending}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
              disabled:bg-gray-50"
          />
          <p className="mt-1 text-xs text-gray-400">予約時に表示される名前です</p>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}
        {saved && <p className="text-sm text-green-600">保存しました</p>}

        <Button type="submit" disabled={isPending || value.trim() === nickname}>
          {isPending ? "保存中..." : "保存する"}
        </Button>
      </form>

      <div className="border-t pt-6">
        <form action={logout}>
          <Button type="submit" variant="ghost">
            ログアウト
          </Button>
        </form>
      </div>
    </div>
  );
}
