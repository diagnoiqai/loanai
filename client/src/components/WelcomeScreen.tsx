import { motion } from "framer-motion";
import { MessageSquare, Calculator, DollarSign, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";

export function WelcomeScreen({ onExampleClick }: { onExampleClick: (text: string) => void }) {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  const examples = [
    {
      icon: <Calculator className="w-6 h-6 text-blue-500" />,
      title: "Loan Calculator",
      prompt: "Can you help me calculate monthly payments for a $50,000 loan at 5% interest over 5 years?"
    },
    {
      icon: <DollarSign className="w-6 h-6 text-emerald-500" />,
      title: "Compare Rates",
      prompt: "What are the current mortgage rates for a 30-year fixed loan compared to a 15-year fixed loan?"
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-indigo-500" />,
      title: "Eligibility Check",
      prompt: "What credit score do I need to qualify for a personal loan with a low interest rate?"
    },
    {
      icon: <MessageSquare className="w-6 h-6 text-orange-500" />,
      title: "General Inquiry",
      prompt: "Explain the difference between a secured and an unsecured loan."
    }
  ];

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-12 overflow-y-auto">
      <div className="max-w-2xl w-full text-center space-y-8">
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="space-y-4"
        >
          <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-primary to-blue-600 shadow-2xl shadow-primary/30 flex items-center justify-center transform -rotate-6">
            <DollarSign className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
            Loan Marketspace AI
          </h1>
          <p className="text-lg text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
            Your intelligent financial assistant. Ask about rates, eligibility, calculations, or loan terms.
          </p>
        </motion.div>

        <motion.div 
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left"
        >
          {examples.map((ex, i) => (
            <motion.div key={i} variants={item}>
              <button 
                onClick={() => onExampleClick(ex.prompt)}
                className="w-full h-full p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 text-left group"
              >
                <div className="flex items-start gap-4">
                  <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800 group-hover:bg-white dark:group-hover:bg-slate-700 transition-colors">
                    {ex.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-slate-100 group-hover:text-primary transition-colors">
                      {ex.title}
                    </h3>
                    <p className="text-sm text-slate-500 mt-1 line-clamp-2">
                      "{ex.prompt}"
                    </p>
                  </div>
                </div>
              </button>
            </motion.div>
          ))}
        </motion.div>

      </div>
    </div>
  );
}
