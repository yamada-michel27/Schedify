"use client";

import { useState, useTransition } from "react";
import { Modal } from "@/app/components/ui/Modal";
import { Button } from "@/app/components/ui/Button";
import type { Slot } from "@/app/types";
import { MEDIUM_LABELS } from "@/app/types";

type Props = {
  slot: Slot;
  onClose: () => void;
  onCancel: (bookingId: string) => void;
  onLabelSave: (slotId: string, label: string) => void;
};

function formatSlotLabel(slot: Slot): string {
  const date = new Date(slot.date);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${month}/${day}（${["日", "月", "火", "水", "木", "金", "土"][date.getDay()]}）${String(slot.hour).padStart(2, "0")}:00〜${String(slot.hour + 1).padStart(2, "0")}:00`;
}

export function BookingDetailModal({ slot, onClose, onCancel, onLabelSave }: Props) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [label, setLabel] = useState(slot.owner_label ?? "");
  const [labelSaved, setLabelSaved] = useState(false);
  const booking = slot.booking!;

  const handleCancel = () => {
    setError(null);
    startTransition(async () => {
      try {
        onCancel(booking.id);
      } catch (e) {
        setError(e instanceof Error ? e.message : "取り消しに失敗しました");
      }
    });
  };

  const handleLabelSave = () => {
    setError(null);
    setLabelSaved(false);
    startTransition(async () => {
      try {
        onLabelSave(slot.id, label);
        setLabelSaved(true);
      } catch (e) {
        setError(e instanceof Error ? e.message : "保存に失敗しました");
      }
    });
  };

  return (
    <Modal isOpen title="予約の詳細" onClose={onClose}>
      <div className="space-y-4">
        {/* 日時 */}
        <div className="rounded-md bg-blue-50 px-4 py-3">
          <p className="text-sm font-medium text-blue-800">{formatSlotLabel(slot)}</p>
        </div>

        {/* 予約者情報 */}
        <dl className="space-y-3">
          <div>
            <dt className="text-xs text-gray-500">名前</dt>
            <dd className="mt-0.5 text-sm text-gray-900">{booking.name}</dd>
          </div>

          {booking.medium && (
            <div>
              <dt className="text-xs text-gray-500">参加方法</dt>
              <dd className="mt-0.5">
                <span className="inline-block rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-700">
                  {MEDIUM_LABELS[booking.medium]}
                </span>
              </dd>
            </div>
          )}

          {booking.notes && (
            <div>
              <dt className="text-xs text-gray-500">内容</dt>
              <dd className="mt-0.5 text-sm text-gray-900 whitespace-pre-wrap">{booking.notes}</dd>
            </div>
          )}

          <div>
            <dt className="text-xs text-gray-500">予約日時</dt>
            <dd className="mt-0.5 text-xs text-gray-500">
              {new Date(booking.created_at).toLocaleString("ja-JP")}
            </dd>
          </div>
        </dl>

        {/* ラベル編集 */}
        <div className="border-t pt-3">
          <label className="block text-xs text-gray-500 mb-1">ラベル（公開・任意）</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={label}
              onChange={(e) => { setLabel(e.target.value); setLabelSaved(false); }}
              placeholder="例：打ち合わせ"
              maxLength={30}
              className="flex-1 rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              disabled={isPending}
            />
            <Button onClick={handleLabelSave} disabled={isPending}>
              保存
            </Button>
          </div>
          {labelSaved && <p className="text-xs text-green-600 mt-1">保存しました</p>}
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-between gap-2 pt-2">
          <Button variant="danger" onClick={handleCancel} disabled={isPending}>
            {isPending ? "処理中..." : "予約を取り消す"}
          </Button>
          <Button variant="secondary" onClick={onClose} disabled={isPending}>
            閉じる
          </Button>
        </div>
      </div>
    </Modal>
  );
}
