import Link from "next/link";
import { LineChart, Mail, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SignUpSuccessPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <Mail className="h-8 w-8 text-primary" />
        </div>

        <h1 className="mt-6 text-2xl font-bold text-foreground">
          Check your email
        </h1>

        <p className="mt-4 text-muted-foreground">
          We&apos;ve sent you a confirmation email. Please click the link in the
          email to verify your account and get started.
        </p>

        <div className="mt-8 rounded-lg border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">
            Didn&apos;t receive the email? Check your spam folder or request a
            new confirmation email.
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-3">
          <Button asChild>
            <Link href="/auth/login">
              Go to Login
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/">Return to Home</Link>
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
