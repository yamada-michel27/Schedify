import { GoogleLoginButton } from "@/app/components/ui/GoogleLoginButton";

type Props = {
  searchParams: Promise<{ next?: string; error?: string }>;
};

export default async function AuthLoginPage({ searchParams }: Props) {
  const { next = "/", error } = await searchParams;

  return (
    <div className="flex min-h-full items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Schedify</h1>
          <p className="mt-1 text-sm text-gray-500">予約するにはログインしてください</p>
        </div>

        <div className="rounded-lg bg-white p-6 shadow space-y-4">
          {error && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
              ログインに失敗しました。もう一度お試しください。
            </p>
          )}
          <GoogleLoginButton next={next} />
        </div>
      </div>
    </div>
  );
}
