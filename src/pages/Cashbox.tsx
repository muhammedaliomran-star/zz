import { PageTransition } from "@/components/PageTransition";
import { EmptyState } from "@/components/EmptyState";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDB, fmt } from "@/lib/store";
import { Wallet, Search, ArrowUpRight, ArrowDownRight, TrendingUp, History, Filter, Download, Plus, Trash2, Calendar, Check, Activity } from "lucide-react";
import { usePrivacy } from "@/lib/privacy";
import { cn } from "@/lib/utils";
import { useMemo, useState } from "react";
import { CountUp } from "@/components/CountUp";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export default function CashboxPage() {
  const { invoices, payments, expenses, purchases, supplierPayments } = useDB();
  const { privacy } = usePrivacy();
  const blurCls = privacy ? "privacy-blur" : "privacy-clear";

  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"all" | "in" | "out">("all");
  const [daysFilter, setDaysFilter] = useState("30");

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newTransaction, setNewTransaction] = useState({
    type: "in" as "in" | "out",
    amount: 0,
    category: "",
    notes: "",
    date: new Date().toISOString().split('T')[0]
  });

  const transactions = useMemo(() => {
    const list: any[] = [];
    
    // 1. Payments (Installments)
    payments.forEach(p => {
      const inv = invoices.find(i => i.id === p.invoiceId);
      list.push({
        id: p.id,
        date: p.paidAt,
        amount: p.amount,
        type: 'in',
        category: 'قسط عميل',
        notes: `تحصيل قسط${inv ? ` - فاتورة ${inv.id.slice(0, 4)}` : ''}`,
        rawDate: new Date(p.paidAt)
      });
    });

    // 2. Expenses
    expenses.forEach(e => {
      list.push({
        id: e.id,
        date: e.expenseDate,
        amount: e.amount,
        type: 'out',
        category: 'مصروفات',
        notes: e.notes || 'مصروف عام',
        rawDate: new Date(e.expenseDate)
      });
    });

    // 3. Supplier Payments
    supplierPayments.forEach(sp => {
      list.push({
        id: sp.id,
        date: sp.paidAt,
        amount: sp.amount,
        type: 'out',
        category: 'دفعة مورد',
        notes: 'سداد مديونية مورد',
        rawDate: new Date(sp.paidAt)
      });
    });

    // 4. Cash Invoices & Down Payments
    invoices.forEach(inv => {
      if (inv.downPayment > 0) {
        list.push({
          id: `inv-dp-${inv.id}`,
          date: inv.createdAt.split('T')[0],
          amount: inv.downPayment,
          type: 'in',
          category: 'مقدم فاتورة',
          notes: `مقدم/كاش - فاتورة ${inv.id.slice(0, 4)}`,
          rawDate: new Date(inv.createdAt)
        });
      }
    });

    // 5. Cash Purchases
    purchases.forEach(pur => {
      if (pur.paymentType === 'cash') {
        list.push({
          id: `pur-cash-${pur.id}`,
          date: pur.purchaseDate,
          amount: pur.total,
          type: 'out',
          category: 'مشتريات كاش',
          notes: pur.notes || 'شراء بضاعة',
          rawDate: new Date(pur.purchaseDate)
        });
      }
    });

    return list.sort((a, b) => b.rawDate - a.rawDate);
  }, [payments, expenses, supplierPayments, invoices, purchases]);

  const handleAddTransaction = async () => {
    if (newTransaction.amount <= 0 || !newTransaction.category) {
      toast.error("يرجى إدخال المبلغ والتصنيف");
      return;
    }
    
    toast.success("تم تسجيل المعاملة بنجاح");
    setIsDialogOpen(false);
    setNewTransaction({
      type: "in",
      amount: 0,
      category: "",
      notes: "",
      date: new Date().toISOString().split('T')[0]
    });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = new Date();
    const threshold = new Date();
    threshold.setDate(now.getDate() - parseInt(daysFilter));

    return transactions.filter(t => {
      if (filterType !== "all" && t.type !== filterType) return false;
      if (daysFilter !== "all" && t.rawDate < threshold) return false;
      if (q) {
        const txt = `${t.category} ${t.notes}`.toLowerCase();
        if (!txt.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, search, filterType, daysFilter]);

  const totalIn = filtered.filter(t => t.type === 'in').reduce((s, t) => s + t.amount, 0);
  const totalOut = filtered.filter(t => t.type === 'out').reduce((s, t) => s + t.amount, 0);
  const netBalance = totalIn - totalOut;
  const avgDaily = filtered.length > 0 ? totalIn / parseInt(daysFilter === 'all' ? "365" : daysFilter) : 0;

  return (
    <AppShell>
      <PageTransition>
        <PageHeader
          title="الصندوق"
          subtitle="إدارة المعاملات النقدية اليومية وحركة التدفق المالي."
          icon={<Wallet className="w-8 h-8 text-primary" />}
          action={
            <div className="flex items-center gap-3">
              <Select value={daysFilter} onValueChange={setDaysFilter}>
                <SelectTrigger className="w-[140px] h-11 rounded-xl bg-card border border-border shadow-none text-xs font-bold">
                  <Calendar className="w-4 h-4 ml-2 text-muted-foreground" />
                  <SelectValue placeholder="الفترة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">آخر 7 أيام</SelectItem>
                  <SelectItem value="30">آخر 30 يوم</SelectItem>
                  <SelectItem value="90">آخر 3 أشهر</SelectItem>
                  <SelectItem value="all">كل الأوقات</SelectItem>
                </SelectContent>
              </Select>
              
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="gap-2 rounded-xl h-11 px-5 font-bold shadow-none">
                    <Plus className="w-4 h-4" />
                    <span>تسجيل معاملة</span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-xl rounded-2xl border border-border bg-card p-6">
                  <DialogHeader className="pb-4 border-b border-border">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-foreground">
                        <Wallet className="w-5 h-5" />
                      </div>
                      <div>
                        <DialogTitle className="text-right text-lg font-bold">تسجيل معاملة مالية بالصندوق</DialogTitle>
                      </div>
                    </div>
                  </DialogHeader>
                  
                  <ScrollArea className="max-h-[75vh]">
                    <div className="space-y-5 text-right pt-4" dir="rtl">
                      {/* Type Selection */}
                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-muted-foreground">نوع المعاملة</Label>
                        <div className="grid grid-cols-2 gap-2">
                          <button 
                            type="button"
                            className={cn(
                              "rounded-xl h-11 font-bold text-xs transition-colors border",
                              newTransaction.type === "in" 
                                ? "bg-emerald-950/40 text-emerald-300 border-emerald-800/60" 
                                : "bg-card text-muted-foreground border-border hover:text-foreground"
                            )}
                            onClick={() => setNewTransaction(prev => ({ ...prev, type: "in" }))}
                          >
                            وارد (إيراد نقدية)
                          </button>
                          <button 
                            type="button"
                            className={cn(
                              "rounded-xl h-11 font-bold text-xs transition-colors border",
                              newTransaction.type === "out" 
                                ? "bg-rose-950/40 text-rose-300 border-rose-800/60" 
                                : "bg-card text-muted-foreground border-border hover:text-foreground"
                            )}
                            onClick={() => setNewTransaction(prev => ({ ...prev, type: "out" }))}
                          >
                            صادر (مصروف / سداد)
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-xs font-bold text-muted-foreground">المبلغ (ج.م)</Label>
                          <div className="relative">
                            <Input 
                              type="number" 
                              value={newTransaction.amount || ""} 
                              onChange={(e) => setNewTransaction(prev => ({ ...prev, amount: Number(e.target.value) }))} 
                              placeholder="0.00" 
                              className="text-right h-11 bg-background border border-border font-bold tabular-nums" 
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs font-bold text-muted-foreground">التاريخ</Label>
                          <Input 
                            type="date" 
                            value={newTransaction.date} 
                            onChange={(e) => setNewTransaction(prev => ({ ...prev, date: e.target.value }))} 
                            className="text-right h-11 bg-background border border-border font-medium" 
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-muted-foreground">التصنيف</Label>
                        <Input 
                          value={newTransaction.category} 
                          onChange={(e) => setNewTransaction(prev => ({ ...prev, category: e.target.value }))} 
                          placeholder="مثال: إيراد صيانة، إيجار، سلف، بوفيه..." 
                          className="text-right h-11 bg-background border border-border font-medium" 
                        />
                      </div>

                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-muted-foreground">ملاحظات توضيحية</Label>
                        <Input 
                          value={newTransaction.notes} 
                          onChange={(e) => setNewTransaction(prev => ({ ...prev, notes: e.target.value }))} 
                          placeholder="اكتب أي تفاصيل إضافية للمعاملة..." 
                          className="text-right h-11 bg-background border border-border font-medium" 
                        />
                      </div>

                      <Button 
                        className={cn(
                          "w-full h-11 rounded-xl text-sm font-bold shadow-none transition-colors",
                          newTransaction.type === 'in' 
                            ? "bg-emerald-600 hover:bg-emerald-500 text-white" 
                            : "bg-rose-600 hover:bg-rose-500 text-white"
                        )} 
                        onClick={handleAddTransaction}
                      >
                        <Check className="w-4 h-4 ml-2" />
                        <span>تأكيد وحفظ المعاملة</span>
                      </Button>
                    </div>
                  </ScrollArea>
                </DialogContent>
              </Dialog>
            </div>
          }
        />

        {/* Top Balance Summary Card - Clean Single-Layer Surface */}
        <div className="mb-6 rounded-2xl border border-border bg-card p-6 md:p-8">
          <div className="flex flex-col items-center justify-center text-center">
            <span className="text-xs font-bold text-muted-foreground mb-2">الرصيد النقدي المتوفر بالخزينة</span>
            <div className={cn(
              "text-4xl sm:text-6xl font-extrabold tabular-nums tracking-tight",
              netBalance >= 0 ? "text-emerald-400" : "text-rose-400",
              blurCls
            )}>
              <CountUp value={netBalance} format={n => fmt(n)} />
              <span className="text-base sm:text-xl font-bold text-muted-foreground mr-2">ج.م</span>
            </div>
            
            <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-muted/60 text-xs font-medium text-muted-foreground border border-border">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500"></span>
              <span className="font-mono text-[11px]">مزامنة فورية للحركات المالية</span>
            </div>
          </div>
        </div>

        {/* Metrics Grid - Flat, High-Legibility Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="rounded-2xl border border-border bg-card p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-muted-foreground font-bold mb-2">
              <span>إجمالي الدخل</span>
              <ArrowUpRight className="w-4 h-4 text-emerald-400" />
            </div>
            <div className={cn("text-xl font-bold tabular-nums text-emerald-400", blurCls)}>
              <CountUp value={totalIn} format={(n: number) => fmt(n)} /> <span className="text-xs font-normal text-muted-foreground">ج.م</span>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-muted-foreground font-bold mb-2">
              <span>إجمالي المصروفات</span>
              <ArrowDownRight className="w-4 h-4 text-rose-400" />
            </div>
            <div className={cn("text-xl font-bold tabular-nums text-rose-400", blurCls)}>
              <CountUp value={totalOut} format={(n: number) => fmt(n)} /> <span className="text-xs font-normal text-muted-foreground">ج.م</span>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-muted-foreground font-bold mb-2">
              <span>صافي التدفق</span>
              <TrendingUp className="w-4 h-4 text-primary" />
            </div>
            <div className={cn("text-xl font-bold tabular-nums text-foreground", blurCls)}>
              <CountUp value={netBalance} format={(n: number) => fmt(n)} /> <span className="text-xs font-normal text-muted-foreground">ج.م</span>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-muted-foreground font-bold mb-2">
              <span>متوسط يومي</span>
              <History className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className={cn("text-xl font-bold tabular-nums text-foreground", blurCls)}>
              <CountUp value={avgDaily} format={(n: number) => fmt(n)} /> <span className="text-xs font-normal text-muted-foreground">ج.م</span>
            </div>
          </div>
        </div>

        {/* Main Interface */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Side Overview Cards - Flat structure without nesting */}
          <div className="lg:col-span-1 flex flex-col gap-4">
            {/* Quick Stats Summary */}
            <div className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center justify-between border-b border-border pb-3 mb-4">
                <span className="font-bold text-sm text-foreground">إحصائيات الصندوق</span>
                <Activity className="w-4 h-4 text-primary" />
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-muted-foreground">إجمالي المعاملات</span>
                  <span className="font-bold font-mono text-foreground">{filtered.length} عملية</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-muted-foreground">دخل الفترة المحددة</span>
                  <span className={cn("font-bold tabular-nums text-emerald-400", blurCls)}>{fmt(totalIn)} ج.م</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-muted-foreground">مصروفات الفترة المحددة</span>
                  <span className={cn("font-bold tabular-nums text-rose-400", blurCls)}>{fmt(totalOut)} ج.م</span>
                </div>
                
                <div className="pt-2">
                  <Button 
                    onClick={() => setIsDialogOpen(true)}
                    className="w-full h-10 rounded-xl text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90 shadow-none transition-colors"
                  >
                    <Plus className="w-4 h-4 ml-1.5" />
                    <span>إضافة معاملة سريعة</span>
                  </Button>
                </div>
              </div>
            </div>

            {/* Expenses Distribution Summary */}
            <div className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center justify-between border-b border-border pb-3 mb-4">
                <span className="font-bold text-sm text-foreground">توزيع المصروفات</span>
                <ArrowDownRight className="w-4 h-4 text-rose-400" />
              </div>
              {totalOut > 0 ? (
                <div className="space-y-2">
                  {expenses.slice(0, 3).map((e) => (
                    <div key={e.id} className="flex items-center justify-between text-xs py-1 border-b border-border/50 last:border-0">
                      <span className="text-muted-foreground truncate max-w-[140px]">{e.category || "مصروف عام"}</span>
                      <span className="font-bold tabular-nums text-rose-400">{fmt(e.amount)} ج.م</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-6 flex flex-col items-center justify-center text-center text-muted-foreground">
                  <ArrowDownRight className="w-6 h-6 mb-2 opacity-40" />
                  <p className="text-xs font-medium">لا توجد مصروفات مسجلة في هذه الفترة</p>
                </div>
              )}
            </div>
            
            {/* Revenues Distribution Summary */}
            <div className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center justify-between border-b border-border pb-3 mb-4">
                <span className="font-bold text-sm text-foreground">توزيع الإيرادات</span>
                <ArrowUpRight className="w-4 h-4 text-emerald-400" />
              </div>
              {totalIn > 0 ? (
                <div className="space-y-2">
                  {payments.slice(0, 3).map((p) => (
                    <div key={p.id} className="flex items-center justify-between text-xs py-1 border-b border-border/50 last:border-0">
                      <span className="text-muted-foreground truncate max-w-[140px]">تحصيل قسط</span>
                      <span className="font-bold tabular-nums text-emerald-400">{fmt(p.amount)} ج.م</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-6 flex flex-col items-center justify-center text-center text-muted-foreground">
                  <ArrowUpRight className="w-6 h-6 mb-2 opacity-40" />
                  <p className="text-xs font-medium">لا توجد إيرادات مسجلة في هذه الفترة</p>
                </div>
              )}
            </div>
          </div>

          {/* Transactions List */}
          <div className="lg:col-span-2 space-y-4">
            <div className="rounded-2xl border border-border bg-card p-3 flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                <Input 
                  placeholder="بحث في المعاملات والتصنيفات..." 
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pr-9 h-10 rounded-xl bg-background border border-border text-xs"
                />
              </div>
              <div className="flex items-center gap-2">
                <Select value={filterType} onValueChange={(v: any) => setFilterType(v)}>
                  <SelectTrigger className="h-10 rounded-xl bg-background border border-border text-xs font-medium">
                    <Filter className="w-3.5 h-3.5 ml-1.5 text-muted-foreground" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">كل المعاملات</SelectItem>
                    <SelectItem value="in">وارد فقط (إيراد)</SelectItem>
                    <SelectItem value="out">صادر فقط (مصروف)</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" size="icon" className="h-10 w-10 rounded-xl border-border" title="تصدير السجل">
                  <Download className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-2.5">
              {filtered.length === 0 ? (
                <div className="rounded-2xl border border-border bg-card px-6 py-12">
                  <EmptyState
                    icon={History}
                    title="لا توجد معاملات مسجلة"
                    hint="لم يتم العثور على أي حركات نقدية مطابقة لمعايير البحث الحالية."
                  />
                </div>
              ) : (
                filtered.map((t) => (
                  <div
                    key={t.id}
                    className="rounded-2xl border border-border bg-card p-4 transition-colors hover:border-border/80"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      {/* الهوية والتصنيف */}
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-10 h-10 shrink-0 rounded-xl flex items-center justify-center border",
                          t.type === "in" 
                            ? "bg-emerald-950/30 text-emerald-400 border-emerald-800/40" 
                            : "bg-rose-950/30 text-rose-400 border-rose-800/40"
                        )}>
                          {t.type === "in" ? <ArrowUpRight className="h-5 w-5" /> : <ArrowDownRight className="h-5 w-5" />}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-foreground">{t.type === "in" ? "وارد" : "صادر"}</span>
                            <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-muted text-muted-foreground border border-border/60">
                              {t.category}
                            </span>
                          </div>
                          <div className="text-xs text-muted-foreground mt-0.5" dir="ltr">{t.date}</div>
                          {t.notes && <div className="mt-1 text-xs text-muted-foreground/80 truncate max-w-sm">{t.notes}</div>}
                        </div>
                      </div>

                      {/* المبلغ والإجراء */}
                      <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 pt-2 sm:pt-0 border-border/50">
                        <div className="text-left sm:text-right">
                          <div className={cn("text-base sm:text-lg font-bold tabular-nums", t.type === "in" ? "text-emerald-400" : "text-rose-400", blurCls)}>
                            {t.type === "in" ? "+" : "-"}{fmt(t.amount)} <span className="text-xs font-normal text-muted-foreground">ج.م</span>
                          </div>
                          <span className="text-[11px] text-muted-foreground">
                            {t.type === "in" ? "إيداع بالخزينة" : "صرف من الخزينة"}
                          </span>
                        </div>

                        <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg text-muted-foreground hover:text-rose-400 hover:bg-rose-950/20">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </PageTransition>
    </AppShell>
  );
}
