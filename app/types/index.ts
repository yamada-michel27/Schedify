export type SlotStatus = "available" | "unavailable" | "booked";

/** 予約の媒体 */
export type Medium = "discord" | "line_call" | "visit";

export const MEDIUM_LABELS: Record<Medium, string> = {
  discord: "Discord",
  line_call: "LINE電話",
  visit: "遊びにくる",
};

/** 予約詳細（オーナーのみ参照） */
export type Booking = {
  id: string;
  name: string;
  notes: string | null;
  medium: Medium | null;
  created_at: string;
};

/** カレンダーの1時間スロット */
export type Slot = {
  id: string;
  /** ISO date string e.g. "2026-04-13" */
  date: string;
  /** 0-23 の時刻 */
  hour: number;
  status: SlotStatus;
  /** オーナーが付けたラベル（公開） */
  owner_label?: string | null;
  /** オーナーのみ参照する予約件数 */
  bookingCount?: number;
  /** オーナーのみ参照する予約詳細（status="booked"のときのみ存在） */
  booking?: Booking;
};

/** 週ナビゲーション用の日付範囲 */
export type WeekRange = {
  /** 週の月曜日 */
  monday: Date;
  /** 週の日曜日 */
  sunday: Date;
};
