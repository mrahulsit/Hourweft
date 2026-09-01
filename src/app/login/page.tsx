"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { googleAuthUrl } from "@/lib/api";

function LoginContent() {
  const params = useSearchParams();
  const error = params.get("error");

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600">
            <Clock className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">WorkLog</h1>
          <p className="text-sm text-gray-500">
            Sign in with Google to track your work hours
          </p>
        </div>

        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <Button asChild className="w-full py-6 text-base">
          <a href={googleAuthUrl}>Continue with Google</a>
        </Button>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginContent />
    </Suspense>
  );
}
