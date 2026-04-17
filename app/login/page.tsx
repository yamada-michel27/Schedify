import { GoogleLoginButton } from "@/app/components/ui/GoogleLoginButton";

export default function LoginPage() {
  return (
    <div className="flex min-h-full items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Schedify</h1>
          <p className="mt-1 text-sm text-gray-500">オーナーとしてログイン</p>
        </div>
        <div className="rounded-lg bg-white p-6 shadow">
          <GoogleLoginButton next="/dashboard" />
        </div>
      </div>
    </div>
  );
}
