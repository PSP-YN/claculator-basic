import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  Send,
  Bot,
  User,
  Lightbulb,
  Copy,
  Trash2
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { cn, copyToClipboard } from '../lib/utils';
import { toast } from 'sonner';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

const EXAMPLE_QUESTIONS = [
  'How do I solve quadratic equations?',
  'Explain the Pythagorean theorem',
  'What is the formula for compound interest?',
  'How to calculate area of a circle?',
  'Help me understand factorial',
];

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateResponse = async (userMessage: string) => {
    // Simulated AI response based on the query
    const lowerQuery = userMessage.toLowerCase();
    
    if (lowerQuery.includes('quadratic')) {
      return `To solve a quadratic equation in the form ax² + bx + c = 0:

1. **Quadratic Formula**: x = (-b ± √(b² - 4ac)) / 2a
2. **Steps**:
   - Identify a, b, and c
   - Calculate the discriminant: D = b² - 4ac
   - If D > 0: Two real solutions
   - If D = 0: One real solution
   - If D < 0: No real solutions

3. **Example**: x² - 5x + 6 = 0
   - a=1, b=-5, c=6
   - D = 25 - 24 = 1
   - x = (5 ± 1)/2
   - Solutions: x = 3 or x = 2`;
    }
    
    if (lowerQuery.includes('pythagorean')) {
      return `The **Pythagorean Theorem** states that in a right triangle:

a² + b² = c²

Where:
- a and b are the legs (sides forming the right angle)
- c is the hypotenuse (longest side, opposite the right angle)

**Example**: If a = 3 and b = 4:
3² + 4² = c²
9 + 16 = c²
c² = 25
c = 5`;
    }
    
    if (lowerQuery.includes('compound interest')) {
      return `**Compound Interest Formula**:

A = P(1 + r/n)^(nt)

Where:
- A = Final amount
- P = Principal (initial investment)
- r = Annual interest rate (decimal)
- n = Number of times interest is compounded per year
- t = Time in years

**Example**: $1000 at 5% annual interest, compounded monthly for 10 years:
A = 1000(1 + 0.05/12)^(12×10)
A = 1000(1.004167)^120
A ≈ $1,647.01`;
    }
    
    if (lowerQuery.includes('area') && lowerQuery.includes('circle')) {
      return `**Area of a Circle**:

Formula: A = πr²

Where:
- A = Area
- π ≈ 3.14159
- r = Radius of the circle

**Example**: Circle with radius 5 units
A = π × 5²
A = π × 25
A ≈ 78.54 square units

**Note**: If you have the diameter, divide by 2 to get the radius first.`;
    }
    
    if (lowerQuery.includes('factorial')) {
      return `**Factorial (n!)** is the product of all positive integers from 1 to n.

Formula: n! = n × (n-1) × (n-2) × ... × 2 × 1

**Examples**:
- 5! = 5 × 4 × 3 × 2 × 1 = 120
- 3! = 3 × 2 × 1 = 6
- 0! = 1 (by definition)

**Properties**:
- Recursive: n! = n × (n-1)!
- Grows very fast (10! = 3,628,800)
- Used in permutations, combinations, and probability`;
    }
    
    return `I'd be happy to help with that! However, I'm a demo AI assistant with limited knowledge. In a full version, I would:

1. **Analyze your math problem**
2. **Show step-by-step solutions**
3. **Suggest relevant formulas**
4. **Provide practice examples**

For now, try asking about:
- Quadratic equations
- Pythagorean theorem
- Compound interest
- Circle area
- Factorials

Or describe a specific calculation you'd like help with!`;
  };

  const handleSubmit = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    // Simulate API delay
    setTimeout(async () => {
      const response = await generateResponse(userMessage.content);
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: Date.now(),
      };

      setMessages(prev => [...prev, assistantMessage]);
      setIsLoading(false);
    }, 1000);
  };

  const clearChat = () => {
    setMessages([]);
    toast.success('Chat cleared');
  };

  const copyMessage = async (content: string) => {
    const success = await copyToClipboard(content);
    if (success) {
      toast.success('Copied to clipboard');
    }
  };

  return (
    <div className="h-full flex flex-col max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-primary" />
            AI Assistant
          </h2>
          <p className="text-muted-foreground text-sm">Get help with calculations and math concepts</p>
        </div>
        {messages.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearChat}>
            <Trash2 className="w-4 h-4 mr-1" />
            Clear
          </Button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-auto -mx-4 px-4 space-y-4 mb-4">
        {messages.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Bot className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">How can I help you?</h3>
            <p className="text-muted-foreground text-sm mb-6 max-w-md mx-auto">
              Ask me about math concepts, formulas, or get step-by-step explanations for calculations.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-lg mx-auto">
              {EXAMPLE_QUESTIONS.map((question, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setInput(question);
                  }}
                  className="text-left p-3 rounded-xl bg-card hover:bg-accent/50 transition-colors text-sm"
                >
                  <Lightbulb className="w-4 h-4 inline mr-2 text-yellow-500" />
                  {question}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <AnimatePresence>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "flex gap-3",
                  message.role === 'user' ? "justify-end" : "justify-start"
                )}
              >
                {message.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-4 h-4 text-primary" />
                  </div>
                )}
                
                <div className={cn(
                  "max-w-[80%] rounded-2xl p-4",
                  message.role === 'user' 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-card border border-border"
                )}>
                  <div className="whitespace-pre-wrap text-sm">{message.content}</div>
                  
                  {message.role === 'assistant' && (
                    <div className="flex gap-2 mt-3 pt-3 border-t border-border/50">
                      <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => copyMessage(message.content)}>
                        <Copy className="w-3 h-3 mr-1" />
                        Copy
                      </Button>
                    </div>
                  )}
                </div>
                
                {message.role === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        )}
        
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-3"
          >
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <Bot className="w-4 h-4 text-primary" />
            </div>
            <div className="bg-card border border-border rounded-2xl p-4">
              <div className="flex gap-1">
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 1 }}
                  className="w-2 h-2 bg-primary rounded-full"
                />
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 1, delay: 0.2 }}
                  className="w-2 h-2 bg-primary rounded-full"
                />
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 1, delay: 0.4 }}
                  className="w-2 h-2 bg-primary rounded-full"
                />
              </div>
            </div>
          </motion.div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-border pt-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            placeholder="Ask about math, formulas, or calculations..."
            className="flex-1 h-12 rounded-xl bg-secondary px-4 border-0 focus:ring-2 focus:ring-primary/20"
          />
          <Button 
            size="icon" 
            className="h-12 w-12"
            onClick={handleSubmit}
            disabled={!input.trim() || isLoading}
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground text-center mt-2">
          AI Assistant is in demo mode with limited responses
        </p>
      </div>
    </div>
  );
}
