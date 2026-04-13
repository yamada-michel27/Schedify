/** 縦軸の時間ラベル列（0:00 〜 23:00）*/
export function TimeColumn() {
  return (
    <div className="flex flex-col">
      {/* ヘッダー部分の高さをDayColumnと合わせる */}
      <div className="h-14 border-b border-r bg-white" />

      <div className="flex flex-col border-r">
        {Array.from({ length: 24 }, (_, hour) => (
          <div
            key={hour}
            className="h-10 border-b border-gray-100 flex items-center justify-end pr-2"
          >
            <span className="text-xs text-gray-400 tabular-nums">
              {String(hour).padStart(2, "0")}:00
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
