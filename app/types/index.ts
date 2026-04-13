export type SlotStatus = "available" | "unavailable" | "booked";

/** カレンダーの1時間スロット */
export type Slot = {
  id: string;
  /** ISO date string e.g. "2026-04-13" */
  date: string;
  /** 0-23 の時刻 */
  hour: number;
  status: SlotStatus;
  /** オーナーのみ参照する予約件数 */
  bookingCount?: number;
};

/** 予約者が送信するリクエスト */
export type BookingRequest = {
  slotIds: string[];
};

/** 週ナビゲーション用の日付範囲 */
export type WeekRange = {
  /** 週の月曜日 */
  monday: Date;
  /** 週の日曜日 */
  sunday: Date;
};
