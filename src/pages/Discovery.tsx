import { Activity, TrendingUp, Loader2, RefreshCw } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";
import { useDiscovery } from "@/hooks/useDiscovery";
import { useWallet } from "@/hooks/useWallet";

const Discovery = () => {
  const { isConnected } = useWallet();
  const { events, stats, loading, error, refetch } = useDiscovery();

  const total = Object.values(stats).reduce((a, b) => a + b, 0);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "S": return "bg-green-500/20 text-green-400 border-green-500/50";
      case "M": return "bg-blue-500/20 text-blue-400 border-blue-500/50";
      case "L": return "bg-yellow-500/20 text-yellow-400 border-yellow-500/50";
      case "XL": return "bg-red-500/20 text-red-400 border-red-500/50";
      default: return "";
    }
  };

  return (
    <div className="min-h-screen">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8 flex justify-between items-start">
            <div>
              <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
                <Activity className="w-8 h-8 text-primary" />
                Real-Time Discovery
              </h1>
              <p className="text-muted-foreground">
                Monitor live classification events on the network
              </p>
            </div>
            <Button
              variant="outline"
              className="gap-2"
              onClick={refetch}
              disabled={loading || !isConnected}
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>

          {/* Connection Warning */}
          {!isConnected && (
            <Card className="glass-effect border-yellow-500/30 mb-6">
              <CardContent className="pt-6">
                <div className="flex gap-3 items-center">
                  <div className="text-2xl">⚠️</div>
                  <div>
                    <h3 className="font-semibold mb-1">Wallet Not Connected</h3>
                    <p className="text-sm text-muted-foreground">
                      Please connect your wallet to view global classification events.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Error Display */}
          {error && (
            <Card className="glass-effect border-red-500/30 mb-6">
              <CardContent className="pt-6">
                <div className="flex gap-3 items-center">
                  <div className="text-2xl">❌</div>
                  <div>
                    <h3 className="font-semibold mb-1">Error Loading Events</h3>
                    <p className="text-sm text-muted-foreground">{error}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Loading State */}
          {loading && (
            <Card className="glass-effect mb-6">
              <CardContent className="pt-6">
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin text-primary mr-3" />
                  <span className="text-lg">Loading global events...</span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Stats Overview */}
          <div className="grid md:grid-cols-5 gap-4 mb-6">
            <Card className="glass-effect">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold mb-1">{total}</div>
                <div className="text-sm text-muted-foreground">Total Events</div>
              </CardContent>
            </Card>
            {Object.entries(stats).map(([cat, count]) => (
              <Card key={cat} className="glass-effect">
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold mb-1">{count}</div>
                  <div className="text-sm text-muted-foreground flex items-center gap-1">
                    Category {cat}
                    {total > 0 && (
                      <span className="text-xs text-success">
                        ({((count / total) * 100).toFixed(1)}%)
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Distribution Chart */}
          <Card className="glass-effect mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Category Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              {total === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No data available yet. Classification events will appear here.
                </div>
              ) : (
                <div className="space-y-4">
                  {Object.entries(stats).map(([cat, count]) => {
                    const percentage = (count / total) * 100;
                    return (
                      <div key={cat}>
                        <div className="flex justify-between mb-2 text-sm">
                          <span className="font-medium">Category {cat}</span>
                          <span className="text-muted-foreground">
                            {count} ({percentage.toFixed(1)}%)
                          </span>
                        </div>
                        <div className="h-3 bg-secondary rounded-full overflow-hidden">
                          <div
                            className="h-full gradient-primary"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Live Events Feed */}
          <Card className="glass-effect">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 animate-pulse text-accent" />
                Live Classification Events
              </CardTitle>
            </CardHeader>
            <CardContent>
              {events.length === 0 ? (
                <div className="text-center py-12">
                  <Activity className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
                  <h3 className="text-xl font-semibold mb-2">No Events Yet</h3>
                  <p className="text-muted-foreground">
                    Live classification events will appear here when users submit transactions.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {events.map((event) => (
                    <div
                      key={event.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <Badge variant="outline" className={getCategoryColor(event.category)}>
                          {event.category}
                        </Badge>
                        <span className="font-mono text-sm">{event.address}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">{event.timestamp}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Privacy Notice */}
          <Card className="glass-effect border-accent/30 mt-6">
            <CardContent className="pt-6">
              <div className="flex gap-3">
                <div className="text-2xl">🔒</div>
                <div>
                  <h3 className="font-semibold mb-1">Privacy Notice</h3>
                  <p className="text-sm text-muted-foreground">
                    Only classification categories are visible in this feed. 
                    Actual weight data remains encrypted and is never revealed on-chain.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Discovery;
