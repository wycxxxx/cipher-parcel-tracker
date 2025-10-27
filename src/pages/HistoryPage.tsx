import { useState } from "react";
import { History, Download, Filter, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Navigation from "@/components/Navigation";
import { useHistory } from "@/hooks/useHistory";
import { useWallet } from "@/hooks/useWallet";

const HistoryPage = () => {
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const { isConnected } = useWallet();
  const { history, loading, error, refetch } = useHistory();

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "S": return "bg-green-500/20 text-green-400 border-green-500/50";
      case "M": return "bg-blue-500/20 text-blue-400 border-blue-500/50";
      case "L": return "bg-yellow-500/20 text-yellow-400 border-yellow-500/50";
      case "XL": return "bg-red-500/20 text-red-400 border-red-500/50";
      default: return "";
    }
  };

  const filteredHistory = filterCategory === "all"
    ? history
    : history.filter(record => record.category === filterCategory);

  return (
    <div className="min-h-screen">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
                <History className="w-8 h-8 text-primary" />
                Classification History
              </h1>
              <p className="text-muted-foreground">
                View and manage your past classifications
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="gap-2"
                onClick={refetch}
                disabled={loading || !isConnected}
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button variant="outline" className="gap-2" disabled={history.length === 0}>
                <Download className="w-4 h-4" />
                Export CSV
              </Button>
            </div>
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
                      Please connect your wallet to view your classification history.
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
                    <h3 className="font-semibold mb-1">Error Loading History</h3>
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
                  <span className="text-lg">Loading classification history...</span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Stats Cards */}
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <Card className="glass-effect">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold mb-1">{history.length}</div>
                <div className="text-sm text-muted-foreground">Total Classifications</div>
              </CardContent>
            </Card>
            {["S", "M", "L", "XL"].map((cat) => (
              <Card key={cat} className="glass-effect">
                <CardContent className="pt-6">
                  <div className="text-3xl font-bold mb-1">
                    {history.filter(r => r.category === cat).length}
                  </div>
                  <div className="text-sm text-muted-foreground">Category {cat}</div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Filter */}
          <Card className="glass-effect mb-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Filter className="w-5 h-5" />
                  Filter Results
                </CardTitle>
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="S">Category S</SelectItem>
                    <SelectItem value="M">Category M</SelectItem>
                    <SelectItem value="L">Category L</SelectItem>
                    <SelectItem value="XL">Category XL</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
          </Card>

          {/* History Table */}
          <Card className="glass-effect">
            <CardContent className="pt-6">
              {filteredHistory.length === 0 ? (
                <div className="text-center py-12">
                  <History className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
                  <h3 className="text-xl font-semibold mb-2">No Classification History</h3>
                  <p className="text-muted-foreground mb-6">
                    You haven't performed any classifications yet.
                  </p>
                  <Button variant="default" onClick={() => window.location.href = '/classifier'}>
                    Start Classifying
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Timestamp</TableHead>
                      <TableHead>Weight (kg)</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Transaction Hash</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredHistory.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell className="font-mono text-sm">
                          {record.timestamp}
                        </TableCell>
                        <TableCell className="font-bold">
                          <span className="text-muted-foreground">Encrypted</span>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={getCategoryColor(record.category)}>
                            {record.category}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          <a
                            href={`https://sepolia.etherscan.io/tx/${record.txHash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline"
                          >
                            {record.txHash.slice(0, 10)}...{record.txHash.slice(-8)}
                          </a>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-success/20 text-success border-success/50">
                            {record.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => window.open(`https://sepolia.etherscan.io/tx/${record.txHash}`, '_blank')}
                          >
                            View on Etherscan
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default HistoryPage;
