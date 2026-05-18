import React from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Shield, Play, CheckCircle2, Scan, Database, GitBranch, FileText, LayoutList, CheckCircle, ShieldCheck, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#06080F] text-[#F0F4FF] selection:bg-[#3B82F6] selection:text-white flex flex-col font-sans">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#06080F]/80 backdrop-blur-md border-b border-[#243044]">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded bg-[#3B82F6] flex items-center justify-center group-hover:scale-105 transition-transform">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">PrivacyAI</span>
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-[#8FA3BF]">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#compliance" className="hover:text-white transition-colors">Compliance</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <a href="#testimonials" className="hover:text-white transition-colors">Reviews</a>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-sm font-medium text-[#8FA3BF] hover:text-white transition-colors hidden sm:block">
              Sign in
            </Link>
            <Link href="/dashboard">
              <Button className="bg-[#3B82F6] hover:bg-[#2563EB] text-white">
                Start free trial
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="flex-1 pt-16">
        {/* Hero Section */}
        <section className="relative pt-32 pb-20 overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#243044_1px,transparent_1px),linear-gradient(to_bottom,#243044_1px,transparent_1px)] bg-[size:60px_60px] opacity-25 [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,#000_70%,transparent_100%)]"></div>
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#3B82F6] opacity-20 blur-[120px] rounded-full pointer-events-none"></div>

          <div className="container mx-auto px-6 relative z-10">
            <motion.div 
              className="max-w-4xl mx-auto text-center"
              initial="hidden"
              animate="visible"
              variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
            >
              <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A2235] border border-[#2E3F58] mb-8">
                <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse"></span>
                <span className="text-sm font-medium text-[#8FA3BF]">India's #1 AI-Powered Data Privacy Platform · DPDP Act 2023 Ready</span>
              </motion.div>
              
              <motion.h1 variants={fadeUp} className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-tight">
                Data Privacy Made <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#60A5FA] via-[#A78BFA] to-[#34D399]">Effortless</span>
              </motion.h1>
              
              <motion.p variants={fadeUp} className="text-lg md:text-xl text-[#8FA3BF] mb-10 max-w-2xl mx-auto leading-relaxed">
                PII scanning, data discovery, data mapping, DSAR management, and compliance reporting — all automated by AI. Built for Indian companies under the DPDP Act 2023.
              </motion.p>
              
              <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
                <Link href="/dashboard">
                  <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-base font-semibold bg-[#3B82F6] hover:bg-[#2563EB] text-white gap-2 border-none">
                    ✨ Try Free — No Card Needed
                  </Button>
                </Link>
                <Button size="lg" variant="outline" className="w-full sm:w-auto h-14 px-8 text-base font-semibold border-[#2E3F58] text-white hover:bg-[#1A2235] gap-2">
                  <Play className="w-4 h-4 fill-current" /> Watch demo
                </Button>
              </motion.div>
              
              <motion.div variants={fadeUp} className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-8 border-t border-[#243044]">
                <div className="flex flex-col items-center">
                  <span className="text-3xl font-bold text-white mb-1">2,400+</span>
                  <span className="text-sm text-[#8FA3BF]">Companies protected</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-3xl font-bold text-white mb-1">₹0</span>
                  <span className="text-sm text-[#8FA3BF]">Compliance fines paid</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-3xl font-bold text-white mb-1">8 tools</span>
                  <span className="text-sm text-[#8FA3BF]">In one platform</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-3xl font-bold text-white mb-1">30 min</span>
                  <span className="text-sm text-[#8FA3BF]">Time to compliance</span>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Trust Bar */}
        <section className="py-8 bg-[#0D1117] border-y border-[#243044]">
          <div className="container mx-auto px-6">
            <div className="flex flex-col md:flex-row items-center justify-center gap-6 text-sm text-[#8FA3BF] font-medium">
              <span>Trusted by companies complying with</span>
              <div className="flex flex-wrap justify-center gap-6">
                {['India DPDP Act 2023', 'GDPR (EU)', 'ISO 27701', 'CCPA (USA)', 'RBI Guidelines', 'HIPAA'].map((cert) => (
                  <span key={cert} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                    {cert}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="py-24">
          <div className="container mx-auto px-6">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <span className="text-[#3B82F6] font-semibold text-sm tracking-wider uppercase mb-3 block">Platform Features</span>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything your business needs for data privacy</h2>
              <p className="text-[#8FA3BF] text-lg">One AI-powered platform replaces 5 separate tools.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-[1px] bg-[#243044] border border-[#243044] rounded-xl overflow-hidden">
              <FeatureCard 
                icon={<Scan className="w-6 h-6 text-[#EF4444]" />}
                title="PII Scanner"
                description="Instantly detect Aadhaar, PAN, phone numbers, emails, bank details, and 30+ PII types in any text or document."
                tag="Most used"
                tagColor="text-[#EF4444] bg-[#EF4444]/10 border border-[#EF4444]/20"
              />
              <FeatureCard 
                icon={<Database className="w-6 h-6 text-[#3B82F6]" />}
                title="Data Discovery"
                description="Automatically discover where personal data lives across all your systems"
                tag="NEW"
                tagColor="text-[#3B82F6] bg-[#3B82F6]/10 border border-[#3B82F6]/20"
              />
              <FeatureCard 
                icon={<GitBranch className="w-6 h-6 text-[#8B5CF6]" />}
                title="Data Flow Mapping"
                description="Visualise exactly how personal data moves through your organisation"
                tag="NEW"
                tagColor="text-[#8B5CF6] bg-[#8B5CF6]/10 border border-[#8B5CF6]/20"
              />
              <FeatureCard 
                icon={<FileText className="w-6 h-6 text-[#10B981]" />}
                title="RoPA Generator"
                description="Automatically generate Records of Processing Activities"
              />
              <FeatureCard 
                icon={<LayoutList className="w-6 h-6 text-[#F59E0B]" />}
                title="DSAR Management"
                description="Log, track, and manage Data Subject Access Requests end-to-end"
              />
              <FeatureCard 
                icon={<CheckCircle className="w-6 h-6 text-[#6366F1]" />}
                title="DSAR Response Generator"
                description="Generate legally compliant response letters"
              />
              <FeatureCard 
                icon={<ShieldCheck className="w-6 h-6 text-[#10B981]" />}
                title="Privacy Policy Generator"
                description="Create tailored, jurisdiction-specific privacy policies in minutes"
              />
              <FeatureCard 
                icon={<Scan className="w-6 h-6 text-[#F43F5E]" />}
                title="Privacy Audit Reports"
                description="Get scored compliance audits across all major frameworks"
              />
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-24 bg-[#0D1117] border-y border-[#243044]">
          <div className="container mx-auto px-6">
            <div className="text-center mb-16">
              <span className="text-[#3B82F6] font-semibold text-sm tracking-wider uppercase mb-3 block">How it works</span>
              <h2 className="text-3xl md:text-4xl font-bold">Compliance in 4 simple steps</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {[
                { step: '01', title: 'Describe your systems' },
                { step: '02', title: 'AI discovers & maps data' },
                { step: '03', title: 'Generate documents' },
                { step: '04', title: 'Stay compliant always' }
              ].map((s) => (
                <div key={s.step} className="relative">
                  <div className="font-mono text-[#8FA3BF] text-sm mb-4 flex items-center">
                    {s.step} <div className="h-px bg-[#2E3F58] flex-1 ml-4 hidden md:block"></div>
                  </div>
                  <h3 className="text-lg font-bold text-white">{s.title}</h3>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Compliance */}
        <section id="compliance" className="py-24 text-center">
          <div className="container mx-auto px-6">
            <span className="text-[#3B82F6] font-semibold text-sm tracking-wider uppercase mb-3 block">Compliance Coverage</span>
            <h2 className="text-3xl md:text-4xl font-bold mb-12">Built for every major privacy regulation</h2>
            
            <div className="flex flex-wrap justify-center gap-4 max-w-4xl mx-auto">
              {['India DPDP Act 2023', 'GDPR (EU)', 'CCPA (California)', 'ISO 27701', 'RBI Data Guidelines', 'HIPAA', 'SEBI Cybersecurity', 'IT Act 2000 (India)'].map(reg => (
                <div key={reg} className="bg-[#1A2235] border border-[#2E3F58] rounded-full px-6 py-3 flex items-center gap-3 shadow-lg">
                  <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
                  <span className="font-semibold text-[#F0F4FF]">{reg}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="py-24 bg-[#0D1117] border-y border-[#243044]">
          <div className="container mx-auto px-6">
            <div className="text-center mb-16">
              <span className="text-[#3B82F6] font-semibold text-sm tracking-wider uppercase mb-3 block">Simple Pricing</span>
              <h2 className="text-3xl md:text-4xl font-bold">Plans built for Indian businesses</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              <PricingCard 
                name="Starter"
                price="₹999"
                desc="freelancers & startups"
                features={['PII Scanning (1k req/mo)', 'Basic Privacy Policy', '1 User']}
                buttonText="Start free trial"
                buttonVariant="outline"
              />
              <PricingCard 
                name="Growth"
                price="₹2,999"
                desc="POPULAR"
                features={['PII Scanning (10k req/mo)', 'Data Discovery & Mapping', 'DSAR Management', 'Custom Policies', '5 Users']}
                buttonText="Start 14-day free trial"
                buttonVariant="primary"
                isPopular
              />
              <PricingCard 
                name="Enterprise"
                price="₹9,999"
                desc="large companies"
                features={['Unlimited PII Scanning', 'Audit Reports & RoPA', 'Dedicated Support', 'SSO/SAML', 'Unlimited Users']}
                buttonText="Contact sales"
                buttonVariant="outline"
              />
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section id="testimonials" className="py-24">
          <div className="container mx-auto px-6">
            <div className="text-center mb-16">
              <span className="text-[#3B82F6] font-semibold text-sm tracking-wider uppercase mb-3 block">Customer Reviews</span>
              <h2 className="text-3xl md:text-4xl font-bold">Loved by Indian businesses</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {[
                {
                  quote: "We went from having zero privacy documentation to being fully DPDP-compliant in one afternoon. The AI mapped our entire database automatically.",
                  name: "Rahul Kapoor",
                  role: "CTO, FinTech Startup, Bangalore",
                  gradient: "from-[#3B82F6] to-[#60A5FA]"
                },
                {
                  quote: "Our legal team used to take 2 weeks to respond to DSARs. With PrivacyAI, we generate compliant responses in 5 minutes. An absolute game-changer.",
                  name: "Priya Sharma",
                  role: "DPO, HealthTech, Mumbai",
                  gradient: "from-[#8B5CF6] to-[#A78BFA]"
                },
                {
                  quote: "The data flow mapping is exactly what we needed before our ISO 27701 audit. The visual graphs made it incredibly easy to explain to the auditors.",
                  name: "Amit Verma",
                  role: "Founder, EdTech, Delhi",
                  gradient: "from-[#10B981] to-[#34D399]"
                }
              ].map((t, i) => (
                <div key={i} className="bg-[#0D1117] border border-[#243044] rounded-xl p-8 relative flex flex-col">
                  <div className="absolute top-8 right-8 text-[#243044] text-6xl font-serif leading-none rotate-180">"</div>
                  <div className="flex gap-1 mb-6 relative z-10">
                    {[1, 2, 3, 4, 5].map(star => (
                      <Star key={star} className="w-5 h-5 fill-[#F59E0B] text-[#F59E0B]" />
                    ))}
                  </div>
                  <p className="text-[#F0F4FF] mb-8 flex-1 leading-relaxed relative z-10">"{t.quote}"</p>
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full bg-gradient-to-tr ${t.gradient}`}></div>
                    <div>
                      <div className="font-bold text-[#F0F4FF]">{t.name}</div>
                      <div className="text-sm text-[#8FA3BF]">{t.role}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        
        {/* CTA Banner */}
        <section className="py-20 bg-[#0D1117] border-t border-[#243044]">
          <div className="container mx-auto px-6">
            <div className="bg-[#0D1117] border border-[#243044] rounded-2xl p-12 text-center relative overflow-hidden">
              <div className="absolute top-0 left-0 w-64 h-64 bg-[#3B82F6] opacity-10 blur-[100px] rounded-full"></div>
              <div className="absolute bottom-0 right-0 w-64 h-64 bg-[#8B5CF6] opacity-10 blur-[100px] rounded-full"></div>
              
              <div className="relative z-10 max-w-2xl mx-auto">
                <h2 className="text-3xl md:text-4xl font-bold mb-6">Start protecting your customers' data today — for free</h2>
                <p className="text-[#8FA3BF] text-lg mb-10">Join 2,400+ Indian companies already using PrivacyAI. No credit card. No setup fees.</p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Link href="/dashboard">
                    <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-base font-semibold bg-[#3B82F6] hover:bg-[#2563EB] text-white border-none">
                      🚀 Launch the platform
                    </Button>
                  </Link>
                  <Button size="lg" variant="outline" className="w-full sm:w-auto h-14 px-8 text-base font-semibold border-[#2E3F58] text-white hover:bg-[#1A2235]">
                    ✉ Talk to our team
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#06080F] border-t border-[#243044] pt-16 pb-8">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 rounded bg-[#3B82F6] flex items-center justify-center">
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <span className="font-bold text-lg tracking-tight">PrivacyAI</span>
              </div>
              <p className="text-[#8FA3BF] text-sm leading-relaxed">India's #1 AI-powered data privacy and compliance platform — built for the DPDP Act 2023.</p>
            </div>
            <div>
              <h4 className="font-semibold mb-6">Product</h4>
              <ul className="space-y-4 text-sm text-[#8FA3BF]">
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#pricing" className="hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-white transition-colors">API</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-6">Compliance</h4>
              <ul className="space-y-4 text-sm text-[#8FA3BF]">
                <li><a href="#" className="hover:text-white transition-colors">DPDP Act 2023</a></li>
                <li><a href="#" className="hover:text-white transition-colors">GDPR</a></li>
                <li><a href="#" className="hover:text-white transition-colors">CCPA</a></li>
                <li><a href="#" className="hover:text-white transition-colors">ISO 27701</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-6">Company</h4>
              <ul className="space-y-4 text-sm text-[#8FA3BF]">
                <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
          </div>
          
          <div className="pt-8 border-t border-[#243044] flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#5A7090]">
            <p>© 2024 PrivacyAI Technologies Pvt. Ltd. · Made in India 🇮🇳 · CIN: U72900DL2024PTC123456</p>
            <div className="flex gap-4">
              <span>DPDP Compliant</span>
              <span>GDPR Ready</span>
              <span>ISO 27701</span>
              <span>SSL Secured</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description, tag, tagColor }: { icon: React.ReactNode, title: string, description: string, tag?: string, tagColor?: string }) {
  return (
    <div className="bg-[#0D1117] p-8 flex flex-col items-start hover:bg-[#131A24] transition-colors h-full">
      <div className="w-12 h-12 rounded-lg bg-[#1A2235] border border-[#2E3F58] flex items-center justify-center mb-6">
        {icon}
      </div>
      <div className="flex items-center gap-3 mb-3">
        <h3 className="font-bold text-lg">{title}</h3>
        {tag && (
          <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full ${tagColor}`}>
            {tag}
          </span>
        )}
      </div>
      <p className="text-[#8FA3BF] text-sm leading-relaxed">{description}</p>
    </div>
  );
}

function PricingCard({ name, price, desc, features, buttonText, buttonVariant, isPopular }: any) {
  return (
    <div className={`bg-[#06080F] border rounded-xl p-8 relative flex flex-col ${isPopular ? 'border-[#3B82F6]' : 'border-[#243044]'}`}>
      {isPopular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#3B82F6] text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
          ⚡ Most popular
        </div>
      )}
      <h3 className="text-xl font-bold mb-2">{name}</h3>
      <div className="mb-1 text-sm text-[#8FA3BF] h-5">{desc}</div>
      <div className="text-4xl font-extrabold mb-8">{price}<span className="text-sm font-normal text-[#5A7090]">/month</span></div>
      
      <ul className="space-y-4 mb-8 flex-1">
        {features.map((f: string) => (
          <li key={f} className="flex items-center gap-3 text-sm text-[#F0F4FF]">
            <CheckCircle2 className="w-4 h-4 text-[#10B981] flex-shrink-0" />
            {f}
          </li>
        ))}
      </ul>
      
      <Link href="/dashboard" className="mt-auto">
        <Button className={`w-full ${buttonVariant === 'primary' ? 'bg-[#3B82F6] hover:bg-[#2563EB] text-white border-none' : 'bg-transparent border-[#2E3F58] text-white hover:bg-[#1A2235]'}`} variant={buttonVariant === 'primary' ? 'default' : 'outline'}>
          {buttonText}
        </Button>
      </Link>
    </div>
  );
}
