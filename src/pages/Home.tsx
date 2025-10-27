import { Link } from "react-router-dom";
import { Shield, Lock, Eye, Zap, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Navigation from "@/components/Navigation";

const Home = () => {
  const features = [
    {
      icon: Shield,
      title: "Fully Homomorphic Encryption",
      description: "Your data remains encrypted during computation, ensuring complete privacy",
    },
    {
      icon: Lock,
      title: "Zero-Knowledge Proofs",
      description: "Verify transactions without revealing sensitive information",
    },
    {
      icon: Eye,
      title: "Selective Disclosure",
      description: "Only classification results are public, weight data stays private",
    },
    {
      icon: Zap,
      title: "On-Chain Privacy",
      description: "Leverage blockchain security with cryptographic guarantees",
    },
  ];

  return (
    <div className="min-h-screen">
      <Navigation />
      
      <main className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-20">
          <h1 className="text-6xl font-bold mb-6 bg-clip-text text-transparent gradient-primary animate-gradient">
            Privacy-Preserving Parcel Classification
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            Classify parcels by weight using Fully Homomorphic Encryption (FHE). 
            Only the category is revealed on-chain, never the actual weight.
          </p>
          <div className="flex gap-4 justify-center">
            <Link to="/classifier">
              <Button size="lg" className="gradient-primary glow-primary text-lg px-8">
                Launch Classifier
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="text-lg px-8">
              <ExternalLink className="w-5 h-5 mr-2" />
              View Contract
            </Button>
          </div>
        </div>

        {/* How It Works */}
        <div className="mb-20">
          <h2 className="text-4xl font-bold text-center mb-12">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { step: "01", title: "Input Weight", desc: "Enter parcel weight (0-255 kg)" },
              { step: "02", title: "Encrypt Locally", desc: "FHE encryption happens in your browser" },
              { step: "03", title: "Submit On-Chain", desc: "ZK proof validates encrypted data" },
              { step: "04", title: "Get Category", desc: "Receive S/M/L/XL classification" },
            ].map((item) => (
              <Card key={item.step} className="glass-effect hover:glow-primary transition-all duration-300">
                <CardContent className="pt-6">
                  <div className="text-5xl font-bold gradient-primary bg-clip-text text-transparent mb-4">
                    {item.step}
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                  <p className="text-muted-foreground">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Features */}
        <div className="mb-20">
          <h2 className="text-4xl font-bold text-center mb-12">Key Features</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} className="glass-effect hover:glow-accent transition-all duration-300">
                  <CardContent className="pt-6 flex gap-4">
                    <div className="w-12 h-12 rounded-lg gradient-accent flex items-center justify-center flex-shrink-0">
                      <Icon className="w-6 h-6 text-accent-foreground" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                      <p className="text-muted-foreground">{feature.description}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Classification Ranges */}
        <div>
          <h2 className="text-4xl font-bold text-center mb-12">Classification Ranges</h2>
          <div className="grid md:grid-cols-4 gap-4">
            {[
              { category: "S", range: "< 5 kg", color: "from-green-500 to-green-600" },
              { category: "M", range: "5 - 19 kg", color: "from-blue-500 to-blue-600" },
              { category: "L", range: "20 - 49 kg", color: "from-yellow-500 to-yellow-600" },
              { category: "XL", range: "≥ 50 kg", color: "from-red-500 to-red-600" },
            ].map((item) => (
              <Card key={item.category} className="glass-effect">
                <CardContent className="pt-6 text-center">
                  <div className={`text-4xl font-bold mb-2 bg-gradient-to-r ${item.color} bg-clip-text text-transparent`}>
                    {item.category}
                  </div>
                  <p className="text-muted-foreground">{item.range}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Quick Start */}
        <div className="mt-20 p-8 rounded-2xl glass-effect text-center">
          <h2 className="text-3xl font-bold mb-4">Quick Start Guide</h2>
          <div className="flex flex-wrap gap-4 justify-center items-center text-sm">
            <span className="text-muted-foreground">1. Connect MetaMask</span>
            <span className="text-primary">→</span>
            <span className="text-muted-foreground">2. Switch to Sepolia</span>
            <span className="text-primary">→</span>
            <a 
              href="https://sepoliafaucet.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-accent hover:underline flex items-center gap-1"
            >
              3. Get Test ETH
              <ExternalLink className="w-3 h-3" />
            </a>
            <span className="text-primary">→</span>
            <span className="text-muted-foreground">4. Start Classifying</span>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Home;
