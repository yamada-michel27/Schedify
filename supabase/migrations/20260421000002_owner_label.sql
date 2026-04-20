-- slots に owner_label 列を追加（オーナーが任意で付けるラベル）
ALTER TABLE public.slots ADD COLUMN owner_label TEXT;
