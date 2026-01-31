import Link from "next/link";
import { LineChart, AlertCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AuthErrorPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
          <AlertCircle className="h-8 w-8 text-destructive" />
        </div>

        <h1 className="mt-6 text-2xl font-bold text-foreground">
          Authentication Error
        </h1>

        <p className="mt-4 text-muted-foreground">
          There was a problem with your authentication request. This could be
          due to an expired or invalid link.
        </p>

        <div className="mt-8 flex flex-col gap-3">
          <Button asChild>
            <Link href="/auth/login">
              Try Again
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/auth/sign-up">Create New Account</Link>
          </Button>
        </div>

        <div className="mt-12 flex items-center justify-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <LineChart className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-semibold text-foreground">FinTrack Pro</span>
        </div>
      </div>
    </div>
  );
}
