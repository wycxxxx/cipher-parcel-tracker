import { Wallet, Check, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useWallet } from "@/hooks/useWallet";

const WalletConnect = () => {
  const {
    address,
    isConnected,
    isConnecting,
    isCorrectNetwork,
    chainId,
    connect,
    switchToSepolia
  } = useWallet();
  const { toast } = useToast();

  const handleConnect = async () => {
    try {
      await connect();
      toast({
        title: "Wallet Connected",
        description: "Successfully connected to MetaMask",
      });
    } catch (error) {
      toast({
        title: "Connection Failed",
        description: error instanceof Error ? error.message : "Failed to connect wallet",
        variant: "destructive",
      });
    }
  };

  const handleSwitchNetwork = async () => {
    try {
      await switchToSepolia();
      toast({
        title: "Network Switched",
        description: "Successfully switched to Sepolia",
      });
    } catch (error) {
      toast({
        title: "Switch Failed",
        description: "Failed to switch network",
        variant: "destructive",
      });
    }
  };

  if (!isConnected) {
    return (
      <Button
        onClick={handleConnect}
        size="lg"
        className="gradient-primary glow-primary"
        disabled={isConnecting}
      >
        {isConnecting ? (
          <>
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            Connecting...
          </>
        ) : (
          <>
            <Wallet className="w-5 h-5 mr-2" />
            Connect Wallet
          </>
        )}
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-3 p-3 rounded-xl glass-effect">
      {isCorrectNetwork ? (
        <Badge variant="outline" className="bg-success/20 text-success border-success/50">
          <Check className="w-3 h-3 mr-1" />
          Sepolia
        </Badge>
      ) : (
        <Badge variant="outline" className="bg-destructive/20 text-destructive border-destructive/50">
          <AlertCircle className="w-3 h-3 mr-1" />
          Wrong Network
        </Badge>
      )}

      <span className="text-sm font-mono">
        {address?.slice(0, 6)}...{address?.slice(-4)}
      </span>

      {!isCorrectNetwork && (
        <Button onClick={handleSwitchNetwork} size="sm" variant="outline">
          Switch Network
        </Button>
      )}
    </div>
  );
};

export default WalletConnect;
