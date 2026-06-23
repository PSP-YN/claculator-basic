import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  History, 
  Search, 
  Bookmark, 
  Trash2, 
  Download,
  Share2,
  X,
  Calendar,
  Calculator
} from 'lucide-react';
import { useCalculatorStore } from '../stores/calculatorStore';
import { Button } from '../components/ui/button';
import { cn, formatDate, downloadFile, copyToClipboard } from '../lib/utils';
import { jsPDF } from 'jspdf';
import { toast } from 'sonner';

export default function HistoryPage() {
  const { history, clearHistory, deleteHistoryItem, bookmarkCalculation } = useCalculatorStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'bookmarked'>('all');

  const filteredHistory = history.filter(item => {
    const matchesSearch = item.expression.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.result.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filter === 'all' || (filter === 'bookmarked' && item.bookmarked);
    return matchesSearch && matchesFilter;
  });

  const handleExport = (format: 'txt' | 'pdf') => {
    if (history.length === 0) {
      toast.error('No calculations to export');
      return;
    }

    if (format === 'txt') {
      const content = history.map(item => 
        `${formatDate(item.timestamp)}\n${item.expression} = ${item.result}\n${item.bookmarked ? '★ Bookmarked' : ''}\n`
      ).join('\n---\n\n');
      
      downloadFile(content, 'calculator-history.txt');
      toast.success('History exported as text file');
    } else {
      const doc = new jsPDF();
      doc.setFontSize(20);
      doc.text('Calculator History', 20, 20);
      
      let y = 40;
      history.forEach((item) => {
        if (y > 270) {
          doc.addPage();
          y = 20;
        }
        doc.setFontSize(10);
        doc.text(formatDate(item.timestamp), 20, y);
        doc.setFontSize(12);
        doc.text(`${item.expression} = ${item.result}`, 20, y + 10);
        y += 25;
      });
      
      doc.save('calculator-history.pdf');
      toast.success('History exported as PDF');
    }
  };

  const handleShare = async (item: typeof history[0]) => {
    const text = `${item.expression} = ${item.result}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Calculation Result',
          text: text,
        });
      } catch (err) {
        // User cancelled
      }
    } else {
      const success = await copyToClipboard(text);
      if (success) {
        toast.success('Copied to clipboard');
      } else {
        toast.error('Failed to copy');
      }
    }
  };


  return (
    <div className="h-full flex flex-col max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <History className="w-6 h-6 text-primary" />
            History
          </h2>
          <p className="text-muted-foreground text-sm">{history.length} calculations saved</p>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => handleExport('txt')}>
            <Download className="w-4 h-4 mr-1" />
            TXT
          </Button>
          <Button variant="ghost" size="sm" onClick={() => handleExport('pdf')}>
            <Download className="w-4 h-4 mr-1" />
            PDF
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search calculations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 h-10 rounded-xl bg-secondary border-0 focus:ring-2 focus:ring-primary/20"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          )}
        </div>
        <div className="flex gap-2">
          <Button
            variant={filter === 'all' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setFilter('all')}
          >
            All
          </Button>
          <Button
            variant={filter === 'bookmarked' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setFilter('bookmarked')}
          >
            <Bookmark className="w-4 h-4 mr-1" />
            Saved
          </Button>
        </div>
      </div>

      {/* History List */}
      <div className="flex-1 overflow-auto -mx-4 px-4">
        {filteredHistory.length === 0 ? (
          <div className="text-center py-12">
            <Calculator className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground">
              {searchQuery ? 'No matching calculations found' : 'No calculations yet'}
            </p>
            <p className="text-sm text-muted-foreground/60 mt-1">
              Start using the calculator to see your history here
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <AnimatePresence>
              {filteredHistory.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  layout
                  className="group bg-card hover:bg-accent/50 rounded-xl p-4 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDate(item.timestamp)}
                        </span>
                        {item.bookmarked && (
                          <Bookmark className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                        )}
                      </div>
                      <div className="font-mono text-lg">
                        <span className="text-muted-foreground">{item.expression}</span>
                        <span className="mx-2">=</span>
                        <span className="font-bold">{item.result}</span>
                      </div>
                    </div>
                    
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => bookmarkCalculation(item.id)}
                      >
                        <Bookmark className={cn(
                          "w-4 h-4",
                          item.bookmarked ? "text-yellow-500 fill-yellow-500" : "text-muted-foreground"
                        )} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleShare(item)}
                      >
                        <Share2 className="w-4 h-4 text-muted-foreground" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => deleteHistoryItem(item.id)}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Clear All Button */}
      {history.length > 0 && (
        <div className="mt-4 pt-4 border-t border-border">
          <Button
            variant="ghost"
            className="w-full text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={() => {
              if (confirm('Are you sure you want to clear all history?')) {
                clearHistory();
              }
            }}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Clear All History
          </Button>
        </div>
      )}
    </div>
  );
}
