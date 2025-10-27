import { Settings, Network, Key, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import Navigation from "@/components/Navigation";

const SettingsPage = () => {
  return (
    <div className="min-h-screen">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
              <Settings className="w-8 h-8 text-primary" />
              Settings
            </h1>
            <p className="text-muted-foreground">
              Configure network, contract, and FHE settings
            </p>
          </div>

          {/* Network Settings */}
          <Card className="glass-effect mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Network className="w-5 h-5" />
                Network Configuration
              </CardTitle>
              <CardDescription>
                Configure your blockchain network settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>RPC Endpoint</Label>
                <Input 
                  defaultValue="https://sepolia.infura.io/v3/YOUR_KEY" 
                  className="font-mono text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label>Chain ID</Label>
                <div className="flex gap-2">
                  <Input 
                    defaultValue="11155111" 
                    className="font-mono"
                    disabled
                  />
                  <Badge variant="outline" className="bg-success/20 text-success border-success/50">
                    Sepolia
                  </Badge>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Contract Address</Label>
                <Input 
                  defaultValue="0x1234567890123456789012345678901234567890" 
                  className="font-mono text-sm"
                />
              </div>
              <Button className="w-full gradient-primary">Save Network Settings</Button>
            </CardContent>
          </Card>

          {/* FHE Settings */}
          <Card className="glass-effect mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="w-5 h-5" />
                FHE Configuration
              </CardTitle>
              <CardDescription>
                Manage Fully Homomorphic Encryption settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Gateway Endpoint</Label>
                <Input 
                  defaultValue="https://gateway.fhevm.dev" 
                  className="font-mono text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label>Relayer Endpoint</Label>
                <Input 
                  defaultValue="https://relayer.fhevm.dev" 
                  className="font-mono text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label>FHE Public Key</Label>
                <div className="p-3 bg-secondary rounded-lg">
                  <code className="text-xs break-all text-muted-foreground">
                    0x04a1b2c3d4e5f6789012345678901234567890123456789012345678901234567890...
                  </code>
                </div>
                <Button variant="outline" size="sm">Refresh Public Key</Button>
              </div>
              <Button className="w-full gradient-primary">Save FHE Settings</Button>
            </CardContent>
          </Card>

          {/* System Check */}
          <Card className="glass-effect">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wrench className="w-5 h-5" />
                System Diagnostics
              </CardTitle>
              <CardDescription>
                Run connectivity and permission checks
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-secondary/30">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">RPC Connection</span>
                    <Badge variant="outline" className="bg-success/20 text-success border-success/50">
                      Connected
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">Response time: 120ms</p>
                </div>
                
                <div className="p-4 rounded-lg bg-secondary/30">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Contract Status</span>
                    <Badge variant="outline" className="bg-success/20 text-success border-success/50">
                      Active
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">Latest block: 4,521,890</p>
                </div>
                
                <div className="p-4 rounded-lg bg-secondary/30">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Gateway Health</span>
                    <Badge variant="outline" className="bg-success/20 text-success border-success/50">
                      Healthy
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">Latency: 85ms</p>
                </div>
                
                <div className="p-4 rounded-lg bg-secondary/30">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Gas Estimation</span>
                    <Badge variant="outline" className="bg-success/20 text-success border-success/50">
                      Available
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">Avg cost: ~0.002 ETH</p>
                </div>
              </div>
              
              <Button variant="outline" className="w-full">Run Full Diagnostic</Button>
            </CardContent>
          </Card>

          {/* Environment Variables */}
          <Card className="glass-effect mt-6 border-accent/30">
            <CardContent className="pt-6">
              <div className="flex gap-3">
                <div className="text-2xl">⚙️</div>
                <div>
                  <h3 className="font-semibold mb-1">Environment Variables</h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    Configure via .env file: VITE_RPC_URL, VITE_CONTRACT_ADDRESS, VITE_GATEWAY_URL
                  </p>
                  <Button variant="outline" size="sm">View Documentation</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default SettingsPage;
