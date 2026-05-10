import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertTriangle, CheckCircle2, Clock, Search, Eye, Building2, FileText, Landmark } from "lucide-react";

type Status = "Blocked" | "At Risk" | "On Track" | "Complete";

interface CPRecord {
  id: string;
  cp: string;
  contractor: string;
  milestone: string;
  dueDate: string;
  belfiusCondition: string;
  missingDoc: string;
  status: Status;
  drawdownDate: string;
  owner: string;
  notes: string;
}

const RECORDS: CPRecord[] = [
  { id: "1", cp: "CP-01", contractor: "Arco Construct NV", milestone: "Foundation Complete", dueDate: "2024-03-15", belfiusCondition: "BC-11 – Structural certificate", missingDoc: "Structural Engineer Sign-off", status: "Blocked", drawdownDate: "2024-03-31", owner: "Marc Dubois", notes: "Awaiting surveyor report since Feb 28." },
  { id: "2", cp: "CP-02", contractor: "BouwGroep Leuven", milestone: "Shell & Core", dueDate: "2024-04-10", belfiusCondition: "BC-14 – Insurance certificate", missingDoc: "CAR Insurance Endorsement", status: "At Risk", drawdownDate: "2024-04-30", owner: "Sophie Claes", notes: "Broker confirmed 2-week delay." },
  { id: "3", cp: "CP-03", contractor: "Heijmans Belgium", milestone: "MEP Rough-in", dueDate: "2024-05-01", belfiusCondition: "BC-17 – Progress valuation", missingDoc: "QS Interim Certificate", status: "On Track", drawdownDate: "2024-05-20", owner: "Lena Vermeersch", notes: "QS inspection booked Apr 22." },
  { id: "4", cp: "CP-04", contractor: "Arco Construct NV", milestone: "Façade Handover", dueDate: "2024-06-15", belfiusCondition: "BC-20 – Planning compliance", missingDoc: "None", status: "Complete", drawdownDate: "2024-06-30", owner: "Marc Dubois", notes: "All docs submitted and approved." },
  { id: "5", cp: "CP-05", contractor: "VMA Groep", milestone: "Fit-out Level 1", dueDate: "2024-07-01", belfiusCondition: "BC-22 – Fire safety cert", missingDoc: "Fire Brigade Inspection Report", status: "At Risk", drawdownDate: "2024-07-15", owner: "Jonas Peeters", notes: "Fire brigade slot only available Jul 3." },
  { id: "6", cp: "CP-06", contractor: "BouwGroep Leuven", milestone: "Roofing Complete", dueDate: "2024-07-20", belfiusCondition: "BC-23 – Waterproofing guarantee", missingDoc: "Manufacturer Warranty Letter", status: "Blocked", drawdownDate: "2024-07-31", owner: "Sophie Claes", notes: "Supplier backorder on membrane system." },
  { id: "7", cp: "CP-07", contractor: "Heijmans Belgium", milestone: "Practical Completion", dueDate: "2024-09-01", belfiusCondition: "BC-30 – Defects list signed", missingDoc: "None", status: "On Track", drawdownDate: "2024-09-15", owner: "Lena Vermeersch", notes: "Snagging list under review." },
];

const STATUS_META: Record<Status, { color: string; icon: React.ReactNode }> = {
  Blocked: { color: "bg-red-100 text-red-700 border-red-200", icon: <AlertTriangle className="w-3 h-3" /> },
  "At Risk": { color: "bg-amber-100 text-amber-700 border-amber-200", icon: <Clock className="w-3 h-3" /> },
  "On Track": { color: "bg-blue-100 text-blue-700 border-blue-200", icon: <Clock className="w-3 h-3" /> },
  Complete: { color: "bg-green-100 text-green-700 border-green-200", icon: <CheckCircle2 className="w-3 h-3" /> },
};

function StatusBadge({ status }: { status: Status }) {
  const m = STATUS_META[status];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${m.color}`}>
      {m.icon}{status}
    </span>
  );
}

export default function CpTracker() {
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");
  const [selected, setSelected] = useState<CPRecord | null>(null);

  const filtered = useMemo(() => {
    return RECORDS.filter((r) => {
      const matchTab = tab === "all" || r.status.toLowerCase().replace(" ", "-") === tab;
      const q = search.toLowerCase();
      const matchSearch = !q || r.cp.toLowerCase().includes(q) || r.contractor.toLowerCase().includes(q) || r.milestone.toLowerCase().includes(q) || r.owner.toLowerCase().includes(q);
      return matchTab && matchSearch;
    });
  }, [search, tab]);

  const counts = useMemo(() => ({
    blocked: RECORDS.filter((r) => r.status === "Blocked").length,
    atRisk: RECORDS.filter((r) => r.status === "At Risk").length,
    onTrack: RECORDS.filter((r) => r.status === "On Track").length,
    complete: RECORDS.filter((r) => r.status === "Complete").length,
  }), []);

  return (
    <div className="p-6 space-y-6 bg-background min-h-screen">
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2"><Building2 className="w-6 h-6 text-primary" />Construction Package Tracker</h1>
        <p className="text-muted-foreground mt-1 text-sm">Single source of truth for CP milestones, Belfius drawdown conditions, and contractor deliverables.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-card border-border">
          <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1"><AlertTriangle className="w-3.5 h-3.5 text-red-500" />Blocked</CardTitle></CardHeader>
          <CardContent className="px-4 pb-4"><p className="text-3xl font-bold text-red-600">{counts.blocked}</p><p className="text-xs text-muted-foreground">CPs need urgent action</p></CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-amber-500" />At Risk</CardTitle></CardHeader>
          <CardContent className="px-4 pb-4"><p className="text-3xl font-bold text-amber-600">{counts.atRisk}</p><p className="text-xs text-muted-foreground">Deadlines under pressure</p></CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-blue-500" />On Track</CardTitle></CardHeader>
          <CardContent className="px-4 pb-4"><p className="text-3xl font-bold text-blue-600">{counts.onTrack}</p><p className="text-xs text-muted-foreground">Progressing normally</p></CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-green-500" />Complete</CardTitle></CardHeader>
          <CardContent className="px-4 pb-4"><p className="text-3xl font-bold text-green-600">{counts.complete}</p><p className="text-xs text-muted-foreground">Drawdown conditions met</p></CardContent>
        </Card>
      </div>

      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle className="text-base font-semibold text-foreground flex items-center gap-2"><FileText className="w-4 h-4 text-primary" />Package Overview</CardTitle>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search CP, contractor, owner…" className="pl-8 h-9 text-sm" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <Tabs value={tab} onValueChange={setTab}>
            <div className="px-6 border-b border-border">
              <TabsList className="bg-transparent p-0 h-auto gap-1">
                {(["all", "blocked", "at-risk", "on-track", "complete"] as const).map((t) => (
                  <TabsTrigger key={t} value={t} className="text-xs pb-2 px-3 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent capitalize">{t.replace("-", " ")}</TabsTrigger>
                ))}
              </TabsList>
            </div>
            <TabsContent value={tab} className="mt-0">
              <Table>
                <TableHeader>
                  <TableRow className="border-border">
                    <TableHead className="text-xs">CP</TableHead>
                    <TableHead className="text-xs">Contractor</TableHead>
                    <TableHead className="text-xs hidden md:table-cell">Milestone</TableHead>
                    <TableHead className="text-xs hidden lg:table-cell">Due Date</TableHead>
                    <TableHead className="text-xs hidden lg:table-cell">Drawdown</TableHead>
                    <TableHead className="text-xs hidden md:table-cell">Missing Doc</TableHead>
                    <TableHead className="text-xs">Status</TableHead>
                    <TableHead className="text-xs">Owner</TableHead>
                    <TableHead className="text-xs w-8"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 && (
                    <TableRow><TableCell colSpan={9} className="text-center text-muted-foreground text-sm py-10">No packages match your filters.</TableCell></TableRow>
                  )}
                  {filtered.map((r) => (
                    <TableRow key={r.id} className="border-border hover:bg-muted/30 cursor-pointer" onClick={() => setSelected(r)}>
                      <TableCell className="font-mono text-xs font-semibold text-primary">{r.cp}</TableCell>
                      <TableCell className="text-sm">{r.contractor}</TableCell>
                      <TableCell className="text-sm hidden md:table-cell">{r.milestone}</TableCell>
                      <TableCell className="text-sm hidden lg:table-cell text-muted-foreground">{r.dueDate}</TableCell>
                      <TableCell className="text-sm hidden lg:table-cell text-muted-foreground">{r.drawdownDate}</TableCell>
                      <TableCell className="text-sm hidden md:table-cell">{r.missingDoc === "None" ? <span className="text-muted-foreground">—</span> : <span className="text-red-600 text-xs">{r.missingDoc}</span>}</TableCell>
                      <TableCell><StatusBadge status={r.status} /></TableCell>
                      <TableCell className="text-sm text-muted-foreground">{r.owner}</TableCell>
                      <TableCell><Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); setSelected(r); }}><Eye className="w-3.5 h-3.5" /></Button></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-lg bg-card border-border">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-foreground">
              <Landmark className="w-4 h-4 text-primary" />
              {selected?.cp} — {selected?.milestone}
            </DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div><p className="text-xs text-muted-foreground mb-0.5">Contractor</p><p className="font-medium text-foreground">{selected.contractor}</p></div>
                <div><p className="text-xs text-muted-foreground mb-0.5">Owner</p><p className="font-medium text-foreground">{selected.owner}</p></div>
                <div><p className="text-xs text-muted-foreground mb-0.5">Milestone Due</p><p className="font-medium text-foreground">{selected.dueDate}</p></div>
                <div><p className="text-xs text-muted-foreground mb-0.5">Drawdown Date</p><p className="font-medium text-foreground">{selected.drawdownDate}</p></div>
              </div>
              <div className="rounded-lg bg-background border border-border p-3 space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Belfius Condition</p>
                <p className="text-foreground">{selected.belfiusCondition}</p>
              </div>
              <div className="rounded-lg bg-background border border-border p-3 space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Missing Document</p>
                {selected.missingDoc === "None" ? <p className="text-green-600 font-medium">✓ All documents received</p> : <p className="text-red-600 font-medium">{selected.missingDoc}</p>}
              </div>
              <div className="rounded-lg bg-background border border-border p-3 space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</p>
                <StatusBadge status={selected.status} />
              </div>
              <div className="rounded-lg bg-background border border-border p-3 space-y-2">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Notes</p>
                <p className="text-foreground">{selected.notes}</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelected(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
