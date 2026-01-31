import Link from "next/link";
import {
  TrendingUp,
  ShoppingBasket,
  BarChart3,
  Bell,
  Wallet,
  ArrowRight,
  LineChart,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <LineChart className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-semibold text-foreground">
              FinTrack Pro
            </span>
          </div>
          <nav className="hidden items-center gap-6 md:flex">
            <Link
              href="#features"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              Features
            </Link>
            <Link
              href="#individual"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              For Individuals
            </Link>
            <Link
              href="#business"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              For Business
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild>
              <Link href="/auth/login">Log In</Link>
            </Button>
            <Button asChild>
              <Link href="/auth/sign-up">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden px-6 py-24">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
        <div className="relative mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Smart Financial Analytics for Everyone
            </h1>
            <p className="mt-6 text-pretty text-lg leading-relaxed text-muted-foreground">
              AI-powered platform for individual investors tracking stocks and
              mutual funds, and small business owners monitoring commodity
              prices. Get real-time insights, volatility alerts, and intelligent
              spending analysis.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button size="lg" asChild>
                <Link href="/auth/sign-up">
                  Start Free Trial
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="#features">Learn More</Link>
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-20 grid grid-cols-2 gap-8 md:grid-cols-4">
            {[
              { value: "50K+", label: "Active Users" },
              { value: "5Y", label: "Historical Analysis" },
              { value: "Real-time", label: "Market Data" },
              { value: "AI-Powered", label: "Insights" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl font-bold text-primary">
                  {stat.value}
                </div>
                <div className="mt-1 text-sm text-muted-foreground">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="bg-card px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-foreground">
              Powerful Features for Smart Decisions
            </h2>
            <p className="mt-4 text-muted-foreground">
              Everything you need to track, analyze, and optimize your finances
            </p>
          </div>

          <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: TrendingUp,
                title: "5-Year Trend Analysis",
                description:
                  "ML-powered analysis of long-term growth patterns, helping you identify stable investment opportunities.",
              },
              {
                icon: BarChart3,
                title: "Volatility Detection",
                description:
                  "Real-time monitoring of market fluctuations with instant alerts when assets become highly volatile.",
              },
              {
                icon: Bell,
                title: "Smart Alerts",
                description:
                  "Personalized notifications for price changes, spending anomalies, and market opportunities.",
              },
              {
                icon: Wallet,
                title: "Transaction Tracking",
                description:
                  "Categorize daily expenses and income with intelligent pattern recognition for spending habits.",
              },
              {
                icon: LineChart,
                title: "Spending Analysis",
                description:
                  "AI analyzes your spending routine and warns you when you exceed normal patterns with reasoning.",
              },
              {
                icon: Shield,
                title: "Secure & Private",
                description:
                  "Bank-level encryption and privacy-first approach to protect your financial data.",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="rounded-xl border border-border bg-background p-6"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-foreground">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* For Individuals */}
      <section id="individual" className="px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <div className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                For Individual Investors
              </div>
              <h2 className="mt-4 text-3xl font-bold text-foreground">
                Track Stocks & Mutual Funds
              </h2>
              <p className="mt-4 text-muted-foreground">
                Connect to Yahoo Finance API for real-time market data. Our ML
                models analyze 5-year growth trends and monthly fluctuations to
                help you make informed investment decisions.
              </p>
              <ul className="mt-8 space-y-4">
                {[
                  "Real-time stock and mutual fund tracking",
                  "5-year and 1-month growth analysis",
                  "Volatility scoring with alerts",
                  "Personalized watchlist management",
                  "Daily transaction categorization",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-accent">
                      <svg
                        className="h-4 w-4 text-accent-foreground"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </div>
                    <span className="text-foreground">{item}</span>
                  </li>
                ))}
              </ul>
              <Button className="mt-8" asChild>
                <Link href="/auth/sign-up?type=individual">
                  Start as Individual
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
            <div className="rounded-2xl border border-border bg-card p-8">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">
                  Portfolio Performance
                </span>
                <span className="text-sm font-medium text-accent">+12.4%</span>
              </div>
              <div className="mt-4 h-48 rounded-lg bg-muted/50">
                <div className="flex h-full items-end justify-around gap-2 p-4">
                  {[40, 65, 45, 70, 55, 80, 60, 85, 75, 90, 70, 95].map(
                    (height, i) => (
                      <div
                        key={i}
                        className="w-full rounded-t bg-primary/80"
                        style={{ height: `${height}%` }}
                      />
                    )
                  )}
                </div>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-lg bg-muted/50 p-3">
                  <div className="text-xs text-muted-foreground">
                    5Y Growth
                  </div>
                  <div className="mt-1 text-lg font-semibold text-accent">
                    +67.3%
                  </div>
                </div>
                <div className="rounded-lg bg-muted/50 p-3">
                  <div className="text-xs text-muted-foreground">
                    Volatility
                  </div>
                  <div className="mt-1 text-lg font-semibold text-foreground">
                    Low
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* For Business */}
      <section id="business" className="bg-card px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="order-2 lg:order-1">
              <div className="rounded-2xl border border-border bg-background p-8">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-muted-foreground">
                    Today&apos;s Commodity Prices
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Delhi Market
                  </span>
                </div>
                <div className="mt-6 space-y-4">
                  {[
                    { name: "Tomato", price: "45.00", change: "+5.2%" },
                    { name: "Onion", price: "38.50", change: "-2.1%" },
                    { name: "Potato", price: "28.00", change: "+1.8%" },
                    { name: "Rice", price: "52.00", change: "+0.5%" },
                  ].map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between rounded-lg bg-muted/50 p-3"
                    >
                      <div className="flex items-center gap-3">
                        <ShoppingBasket className="h-5 w-5 text-muted-foreground" />
                        <span className="font-medium text-foreground">
                          {item.name}
                        </span>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-foreground">
                          Rs. {item.price}/kg
                        </div>
                        <div
                          className={`text-xs ${item.change.startsWith("+") ? "text-accent" : "text-destructive"}`}
                        >
                          {item.change}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <div className="inline-flex items-center rounded-full bg-accent/10 px-3 py-1 text-sm font-medium text-accent">
                For Small Business Owners
              </div>
              <h2 className="mt-4 text-3xl font-bold text-foreground">
                Monitor Commodity Prices
              </h2>
              <p className="mt-4 text-muted-foreground">
                Track vegetables, fruits, and grocery prices using AGMARKNET
                data. Get alerts when prices fluctuate significantly to optimize
                your purchasing decisions.
              </p>
              <ul className="mt-8 space-y-4">
                {[
                  "Real-time commodity price tracking",
                  "Multiple market price comparison",
                  "Price volatility alerts",
                  "Historical price trends",
                  "Business expense tracking",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10">
                      <svg
                        className="h-4 w-4 text-primary"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </div>
                    <span className="text-foreground">{item}</span>
                  </li>
                ))}
              </ul>
              <Button className="mt-8" asChild>
                <Link href="/auth/sign-up?type=business">
                  Start as Business
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-24">
        <div className="mx-auto max-w-4xl rounded-2xl bg-primary px-8 py-16 text-center">
          <h2 className="text-3xl font-bold text-primary-foreground">
            Ready to Take Control of Your Finances?
          </h2>
          <p className="mt-4 text-primary-foreground/80">
            Join thousands of users making smarter financial decisions with
            AI-powered insights.
          </p>
          <Button
            size="lg"
            variant="secondary"
            className="mt-8 bg-background text-foreground hover:bg-background/90"
            asChild
          >
            <Link href="/auth/sign-up">
              Get Started for Free
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card px-6 py-12">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <LineChart className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-semibold text-foreground">
                FinTrack Pro
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              2026 FinTrack Pro. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
