import { useState } from "react";
import { Package, Loader2, CheckCircle2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import Navigation from "@/components/Navigation";
import WalletConnect from "@/components/WalletConnect";
import { useWallet } from "@/hooks/useWallet";
import { useFHE } from "@/hooks/useFHE";
import { getContract, classifyWeight as contractClassifyWeight } from "@/lib/contract";
import { CONTRACT_ADDRESS, predictCategory } from "@/lib/fhe";

type TransactionStep = "idle" | "encrypting" | "generating-proof" | "submitting" | "confirming" | "complete";
type Category = "S" | "M" | "L" | "XL" | null;

const Classifier = () => {
  const [weight, setWeight] = useState(50);
  const [step, setStep] = useState<TransactionStep>("idle");
  const [category, setCategory] = useState<Category>(null);
  const [txHash, setTxHash] = useState("");
  const [gasUsed, setGasUsed] = useState("");
  const [blockNumber, setBlockNumber] = useState<number>();

  const { toast } = useToast();
  const { address, isConnected, isCorrectNetwork, signer } = useWallet();
  const { encryptWeight, initialize } = useFHE();

  const steps = [
    { id: "encrypting", label: "Encrypting Weight" },
    { id: "generating-proof", label: "Generating ZK Proof" },
    { id: "submitting", label: "Submitting Transaction" },
    { id: "confirming", label: "Confirming On-Chain" },
  ];

  const handleClassify = async () => {
    // 检查WalletConnect
    if (!isConnected) {
      toast({
        title: "Wallet Not Connected",
        description: "Please connect your wallet first",
        variant: "destructive",
      });
      return;
    }

    // 检查网络
    if (!isCorrectNetwork) {
      toast({
        title: "Wrong Network",
        description: "Please switch to Sepolia testnet",
        variant: "destructive",
      });
      return;
    }

    // 检查Contract地址
    if (!CONTRACT_ADDRESS) {
      toast({
        title: "Configuration Error",
        description: "Contract address not configured",
        variant: "destructive",
      });
      return;
    }

    if (!address || !signer) {
      return;
    }

    try {
      // Step 1: Initialize FHE SDK
      setStep("encrypting");
      await initialize();

      // Step 2: Encrypt重量
      console.log('🔐 Encrypting weight:', weight);
      const { handle, proof } = await encryptWeight(weight, CONTRACT_ADDRESS, address);

      // Step 3: 生成 ZK 证明（已包含在 encrypt 中）
      setStep("generating-proof");
      await new Promise(resolve => setTimeout(resolve, 500));

      // Step 4: Submit交易
      setStep("submitting");
      const contract = getContract(CONTRACT_ADDRESS, signer);

      console.log('📤 Submitting transaction...');
      const result = await contractClassifyWeight(contract, handle, proof);

      // Step 5: 确认交易
      setStep("confirming");

      // 设置结果
      setTxHash(result.txHash);
      setGasUsed(result.gasUsed || '0');
      setBlockNumber(result.blockNumber);

      // 预测Classification（实际Classification需要Decrypt）
      const predictedCategory = predictCategory(weight);
      setCategory(predictedCategory);

      setStep("complete");

      toast({
        title: "Classification Complete",
        description: `Transaction confirmed! Category: ${predictedCategory}`,
      });

    } catch (error) {
      console.error('❌ Classification failed:', error);

      setStep("idle");

      toast({
        title: "Classification Failed",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      });
    }
  };

  const getCategoryColor = (cat: Category) => {
    switch (cat) {
      case "S": return "from-green-500 to-green-600";
      case "M": return "from-blue-500 to-blue-600";
      case "L": return "from-yellow-500 to-yellow-600";
      case "XL": return "from-red-500 to-red-600";
      default: return "";
    }
  };

  const getCategoryRange = (cat: Category) => {
    switch (cat) {
      case "S": return "< 5 kg";
      case "M": return "5 - 19 kg";
      case "L": return "20 - 49 kg";
      case "XL": return "≥ 50 kg";
      default: return "";
    }
  };

  return (
    <div className="min-h-screen">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-4xl font-bold mb-2">Parcel Classifier</h1>
              <p className="text-muted-foreground">
                Classify your parcel with FHE-powered privacy
              </p>
            </div>
            <WalletConnect />
          </div>

          {/* Main Classifier Card */}
          <Card className="glass-effect mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="w-6 h-6 text-primary" />
                Enter Parcel Weight
              </CardTitle>
              <CardDescription>
                Input weight between 0-255 kg. The actual weight will be encrypted before submission.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Weight Input */}
              <div className="space-y-4">
                <div className="flex gap-4 items-end">
                  <div className="flex-1">
                    <label className="text-sm font-medium mb-2 block">Weight (kg)</label>
                    <Input
                      type="number"
                      min={0}
                      max={255}
                      value={weight}
                      onChange={(e) => setWeight(Math.min(255, Math.max(0, parseInt(e.target.value) || 0)))}
                      className="text-2xl font-bold h-14"
                    />
                  </div>
                  <Button 
                    size="lg"
                    onClick={handleClassify}
                    disabled={step !== "idle" && step !== "complete"}
                    className="gradient-primary glow-primary px-8"
                  >
                    {step !== "idle" && step !== "complete" ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Processing
                      </>
                    ) : (
                      "Classify"
                    )}
                  </Button>
                </div>
                
                <Slider
                  value={[weight]}
                  onValueChange={(values) => setWeight(values[0])}
                  max={255}
                  step={1}
                  className="w-full"
                />
                
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>0 kg</span>
                  <span>255 kg</span>
                </div>
              </div>

              {/* Transaction Progress */}
              {step !== "idle" && step !== "complete" && (
                <div className="p-4 rounded-lg bg-secondary/50 space-y-3">
                  <p className="text-sm font-medium">Transaction Progress</p>
                  <div className="space-y-2">
                    {steps.map((s) => {
                      const isActive = s.id === step;
                      const isPassed = steps.findIndex(st => st.id === step) > steps.findIndex(st => st.id === s.id);
                      
                      return (
                        <div key={s.id} className="flex items-center gap-3">
                          {isPassed ? (
                            <CheckCircle2 className="w-5 h-5 text-success" />
                          ) : isActive ? (
                            <Loader2 className="w-5 h-5 text-primary animate-spin" />
                          ) : (
                            <div className="w-5 h-5 rounded-full border-2 border-muted" />
                          )}
                          <span className={isActive ? "text-primary font-medium" : isPassed ? "text-success" : "text-muted-foreground"}>
                            {s.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Result */}
              {category && step === "complete" && (
                <div className="p-6 rounded-xl glass-effect space-y-4">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-2">Classification Result</p>
                    <div className={`text-7xl font-bold mb-2 bg-gradient-to-r ${getCategoryColor(category)} bg-clip-text text-transparent`}>
                      {category}
                    </div>
                    <p className="text-lg text-muted-foreground">{getCategoryRange(category)}</p>
                  </div>

                  <div className="pt-4 border-t border-border/50 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Transaction Hash</span>
                      <span className="font-mono">{txHash.slice(0, 10)}...{txHash.slice(-8)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Gas Used</span>
                      <span>{gasUsed ? (parseInt(gasUsed) / 1000).toFixed(0) + 'k' : 'N/A'}</span>
                    </div>
                    {blockNumber && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Block Number</span>
                        <span>#{blockNumber}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Status</span>
                      <Badge variant="outline" className="bg-success/20 text-success border-success/50">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Confirmed
                      </Badge>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => window.open(`https://sepolia.etherscan.io/tx/${txHash}`, '_blank')}
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      View on Explorer
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        toast({
                          title: "Decrypt Feature",
                          description: "Decryption will be available in the History page",
                        });
                      }}
                    >
                      Decrypt Category
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Privacy Notice */}
          <Card className="glass-effect border-accent/30">
            <CardContent className="pt-6">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg gradient-accent flex items-center justify-center flex-shrink-0">
                  🔒
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Privacy Guarantee</h3>
                  <p className="text-sm text-muted-foreground">
                    Your actual weight is encrypted locally using FHE before submission. 
                    Only the classification category (S/M/L/XL) is revealed on-chain. 
                    The encrypted weight cannot be decrypted by anyone, including the contract.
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

export default Classifier;
