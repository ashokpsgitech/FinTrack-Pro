"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Bell, 
  AlertTriangle, 
  TrendingUp, 
  ShoppingCart,
  Check,
  Trash2,
  RefreshCw,
  Clock,
  AlertCircle,
  Info
} from "lucide-react";
import type { Alert } from "@/lib/types";
import { formatDistanceToNow } from "date-fns";

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    fetchAlerts();
  }, []);

  async function fetchAlerts() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("alerts")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (data) setAlerts(data);
    setLoading(false);
  }

  async function markAsRead(alertId: string) {
    const { error } = await supabase
      .from("alerts")
      .update({ is_read: true })
      .eq("id", alertId);

    if (!error) {
      setAlerts(alerts.map(a => a.id === alertId ? { ...a, is_read: true } : a));
    }
  }

  async function dismissAlert(alertId: string) {
    const { error } = await supabase
      .from("alerts")
      .update({ is_dismissed: true })
      .eq("id", alertId);

    if (!error) {
      setAlerts(alerts.filter(a => a.id !== alertId));
    }
  }

  async function markAllAsRead() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from("alerts")
      .update({ is_read: true })
      .eq("user_id", user.id)
      .eq("is_read", false);

    if (!error) {
      setAlerts(alerts.map(a => ({ ...a, is_read: true })));
    }
  }

  async function runSpendingAnalysis() {
    setAnalyzing(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    try {
      await fetch("/api/analysis/spending", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id })
      });
      await fetchAlerts();
    } catch (error) {
      console.error("Analysis failed:", error);
    } finally {
      setAnalyzing(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      </div>
    );
  }

  const unreadAlerts = alerts.filter(a => !a.is_read);
  const volatilityAlerts = alerts.filter(a => a.alert_type === "volatility");
  const spendingAlerts = alerts.filter(a => a.alert_type === "spending");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Alerts & Notifications</h1>
          <p className="text-muted-foreground">
            Stay informed about market volatility and spending patterns
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={runSpendingAnalysis} disabled={analyzing}>
            <RefreshCw className={`mr-2 h-4 w-4 ${analyzing ? "animate-spin" : ""}`} />
            Analyze Spending
          </Button>
          {unreadAlerts.length > 0 && (
            <Button variant="outline" onClick={markAllAsRead}>
              <Check className="mr-2 h-4 w-4" />
              Mark All Read
            </Button>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" />
              <span className="text-2xl font-bold">{alerts.length}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Unread</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-warning" />
              <span className="text-2xl font-bold text-warning">{unreadAlerts.length}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Volatility Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-destructive" />
              <span className="text-2xl font-bold">{volatilityAlerts.length}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Spending Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-accent" />
              <span className="text-2xl font-bold">{spendingAlerts.length}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">
            All Alerts
            {alerts.length > 0 && (
              <Badge variant="secondary" className="ml-2">{alerts.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="volatility">
            Volatility
            {volatilityAlerts.length > 0 && (
              <Badge variant="secondary" className="ml-2">{volatilityAlerts.length}</Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="spending">
            Spending
            {spendingAlerts.length > 0 && (
              <Badge variant="secondary" className="ml-2">{spendingAlerts.length}</Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <AlertsList 
            alerts={alerts} 
            onMarkRead={markAsRead} 
            onDismiss={dismissAlert} 
          />
        </TabsContent>

        <TabsContent value="volatility" className="space-y-4">
          <AlertsList 
            alerts={volatilityAlerts} 
            onMarkRead={markAsRead} 
            onDismiss={dismissAlert} 
          />
        </TabsContent>

        <TabsContent value="spending" className="space-y-4">
          <AlertsList 
            alerts={spendingAlerts} 
            onMarkRead={markAsRead} 
            onDismiss={dismissAlert} 
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function AlertsList({ 
  alerts, 
  onMarkRead, 
  onDismiss 
}: { 
  alerts: Alert[]; 
  onMarkRead: (id: string) => void;
  onDismiss: (id: string) => void;
}) {
  if (alerts.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center text-muted-foreground">
            <Bell className="mx-auto h-12 w-12 mb-4 opacity-50" />
            <p className="text-lg font-medium">No alerts</p>
            <p className="text-sm">You're all caught up! Check back later for new notifications.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {alerts.map((alert) => (
        <AlertCard 
          key={alert.id} 
          alert={alert} 
          onMarkRead={onMarkRead}
          onDismiss={onDismiss}
        />
      ))}
    </div>
  );
}

function AlertCard({ 
  alert, 
  onMarkRead,
  onDismiss 
}: { 
  alert: Alert;
  onMarkRead: (id: string) => void;
  onDismiss: (id: string) => void;
}) {
  const severityStyles = {
    high: "border-destructive/50 bg-destructive/5",
    medium: "border-warning/50 bg-warning/5",
    low: "border-muted"
  };

  const severityBadge = {
    high: "bg-destructive/10 text-destructive",
    medium: "bg-warning/10 text-warning",
    low: "bg-muted text-muted-foreground"
  };

  const typeIcon = {
    volatility: <AlertTriangle className="h-5 w-5" />,
    spending: <ShoppingCart className="h-5 w-5" />,
    trend: <TrendingUp className="h-5 w-5" />,
    general: <Info className="h-5 w-5" />
  };

  const typeColor = {
    volatility: "text-destructive",
    spending: "text-accent",
    trend: "text-primary",
    general: "text-muted-foreground"
  };

  return (
    <Card className={`${severityStyles[alert.severity]} ${!alert.is_read ? "ring-2 ring-primary/20" : ""}`}>
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <div className={`p-2 rounded-full bg-current/10 ${typeColor[alert.alert_type as keyof typeof typeColor] || typeColor.general}`}>
            {typeIcon[alert.alert_type as keyof typeof typeIcon] || typeIcon.general}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className={`font-semibold ${!alert.is_read ? "text-foreground" : "text-muted-foreground"}`}>
                {alert.title}
              </h3>
              {!alert.is_read && (
                <span className="w-2 h-2 rounded-full bg-primary" />
              )}
            </div>
            
            <p className="text-sm text-muted-foreground mb-2">
              {alert.message}
            </p>

            {alert.metadata && (
              <div className="flex flex-wrap gap-2 mb-2">
                {alert.metadata.percentage_over && (
                  <Badge variant="outline" className="text-xs">
                    {alert.metadata.percentage_over.toFixed(1)}% over budget
                  </Badge>
                )}
                {alert.metadata.current_spending && (
                  <Badge variant="outline" className="text-xs">
                    Current: ${alert.metadata.current_spending.toFixed(2)}
                  </Badge>
                )}
                {alert.metadata.avg_spending && (
                  <Badge variant="outline" className="text-xs">
                    Average: ${alert.metadata.avg_spending.toFixed(2)}
                  </Badge>
                )}
              </div>
            )}

            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatDistanceToNow(new Date(alert.created_at), { addSuffix: true })}
              </span>
              <Badge className={severityBadge[alert.severity]}>
                {alert.severity} priority
              </Badge>
              <Badge variant="outline" className="capitalize">
                {alert.alert_type}
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {!alert.is_read && (
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => onMarkRead(alert.id)}
                title="Mark as read"
              >
                <Check className="h-4 w-4" />
              </Button>
            )}
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => onDismiss(alert.id)}
              title="Dismiss"
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
