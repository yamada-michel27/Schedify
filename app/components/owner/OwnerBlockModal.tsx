"use client";

import { useState, useTransition } from "react";
import { Modal } from "@/app/components/ui/Modal";
import { Button } from "@/app/components/ui/Button";
import type { Slot } from "@/app/types";

type Props = {
  slot: Slot;
  onClose: () => void;
  onBlock: (slotId: string, label: string) => void;
  onUnblock: (slotId: string) => void;
};

function formatSlotLabel(slot: Slot): string {
  const date = new Date(slot.date);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${month}/${day}（${["日", "月", "火", "水", "木", "金", "土"][date.getDay()]}）${String(slot.hour).padStart(2, "0")}:00〜${String(slot.hour + 1).padStart(2, "0")}:00`;
}

const isAlreadyBlocked = (slot: Slot) =>
  slot.status === "booked" && !slot.booking;

export function OwnerBlockModal({ slot, onClose, onBlock, onUnblock }: Props) {
  const [label, setLabel] = useState(slot.owner_label ?? "");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const editing = isAlreadyBlocked(slot);

  const handleBlock = () => {
    setError(null);
    startTransition(async () => {
      try {
        onBlock(slot.id, label);
      } catch (e) {
        setError(e instanceof Error ? e.message : "失敗しました");
      }
    });
  };

  const handleUnblock = () => {
    setError(null);
    startTransition(async () => {
      try {
        onUnblock(slot.id);
      } catch (e) {
        setError(e instanceof Error ? e.message : "失敗しました");
      }
    });
  };

  return (
    <Modal
      isOpen
      title={editing ? "ブロック中のスロット" : "スロットをブロック"}
      onClose={onClose}
    >
      <div className="space-y-4">
        <div className="rounded-md bg-red-50 px-4 py-3">
          <p className="text-sm font-medium text-red-800">{formatSlotLabel(slot)}</p>
        </div>

        <div>
          <label className="block text-xs text-gray-500 mb-1">
            ラベル（公開・任意）
          </label>
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="例：打ち合わせ"
            maxLength={30}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
            disabled={isPending}
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-between gap-2 pt-2">
          {editing ? (
            <>
              <Button variant="danger" onClick={handleUnblock} disabled={isPending}>
                {isPending ? "処理中..." : "ブロックを解除"}
              </Button>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={onClose} disabled={isPending}>
                  閉じる
                </Button>
                <Button onClick={handleBlock} disabled={isPending}>
                  {isPending ? "処理中..." : "保存"}
                </Button>
              </div>
            </>
          ) : (
            <>
              <Button variant="secondary" onClick={onClose} disabled={isPending}>
                キャンセル
              </Button>
              <Button variant="danger" onClick={handleBlock} disabled={isPending}>
                {isPending ? "処理中..." : "ブロック"}
              </Button>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
}
