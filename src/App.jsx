import React, { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { motion } from "framer-motion";
import { Briefcase, CalendarDays, CircleDollarSign, FileText, Filter, Plus, Search, Trash2, Pencil, Building2, MapPin, ExternalLink } from "lucide-react";

const STORAGE_KEY = "jobituary_applications_v1";

const defaultForm = {
  company: "",
  role: "",
  status: "Applied",
  jobBoard: "",
  location: "",
  salary: "",
  appliedDate: new Date().toISOString().slice(0, 10),
  link: "",
  contact: "",
  nextStepDate: "",
  notes: "",
};

const statusOptions = [
  "Wishlist",
  "Applied",
  "Screening",
  "Interview",
  "Assessment",
  "Offer",
  "Rejected",
  "Ghosted",
];

const badgeStyles = {
  Wishlist: "bg-slate-100 text-slate-700 border-slate-200",
  Applied: "bg-blue-100 text-blue-700 border-blue-200",
  Screening: "bg-violet-100 text-violet-700 border-violet-200",
  Interview: "bg-amber-100 text-amber-700 border-amber-200",
  Assessment: "bg-cyan-100 text-cyan-700 border-cyan-200",
  Offer: "bg-emerald-100 text-emerald-700 border-emerald-200",
  Rejected: "bg-rose-100 text-rose-700 border-rose-200",
  Ghosted: "bg-zinc-200 text-zinc-700 border-zinc-300",
};

function StatCard({ title, value, icon: Icon, subtext }) {
  return (
    <Card className="rounded-2xl shadow-sm border-0 bg-white/80 backdrop-blur">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">{title}</p>
            <p className="text-2xl font-semibold mt-1 text-slate-900">{value}</p>
            <p className="text-xs text-slate-500 mt-1">{subtext}</p>
          </div>
          <div className="rounded-2xl p-3 bg-slate-100">
            <Icon className="h-5 w-5 text-slate-700" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyState({ onAdd }) {
  return (
    <Card className="rounded-2xl border-dashed border-2 bg-white/70">
      <CardContent className="p-10 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
          <Briefcase className="h-6 w-6 text-slate-700" />
        </div>
        <h3 className="text-lg font-semibold text-slate-900">No applications yet</h3>
        <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">
          Start tracking your job hunt in one place. Add companies, roles, stages, interview dates, and notes so nothing slips through the cracks.
        </p>
        <Button onClick={onAdd} className="mt-5 rounded-xl">Add your first application</Button>
      </CardContent>
    </Card>
  );
}

export default function JobApplicationOrganizerApp() {
  const [applications, setApplications] = useState([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [form, setForm] = useState(defaultForm);
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setApplications(JSON.parse(saved));
      } catch {
        setApplications([]);
      }
    } else {
      const seed = [
        {
          id: crypto.randomUUID(),
          company: "Podium",
          role: "Product Support Specialist",
          status: "Interview",
          jobBoard: "LinkedIn",
          location: "Remote, Philippines",
          salary: "",
          appliedDate: "2026-03-24",
          link: "",
          contact: "Recruiter",
          nextStepDate: "2026-03-28",
          notes: "Prepare account access troubleshooting stories, MFA flow, and customer empathy examples.",
          createdAt: Date.now() - 10000,
        },
        {
          id: crypto.randomUUID(),
          company: "ClickUp",
          role: "Operations / Support Role",
          status: "Applied",
          jobBoard: "Company Site",
          location: "Remote",
          salary: "",
          appliedDate: "2026-03-23",
          link: "",
          contact: "",
          nextStepDate: "",
          notes: "Follow up in a week if no response.",
          createdAt: Date.now() - 20000,
        },
      ];
      setApplications(seed);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
  }, [applications]);

  const filteredApplications = useMemo(() => {
    const filtered = applications.filter((app) => {
      const matchesQuery = [app.company, app.role, app.location, app.jobBoard, app.contact, app.notes]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase());
      const matchesStatus = statusFilter === "All" ? true : app.status === statusFilter;
      return matchesQuery && matchesStatus;
    });

    return filtered.sort((a, b) => {
      if (sortBy === "newest") return (b.createdAt || 0) - (a.createdAt || 0);
      if (sortBy === "oldest") return (a.createdAt || 0) - (b.createdAt || 0);
      if (sortBy === "company") return a.company.localeCompare(b.company);
      if (sortBy === "nextStep") return (a.nextStepDate || "9999-12-31").localeCompare(b.nextStepDate || "9999-12-31");
      return 0;
    });
  }, [applications, query, statusFilter, sortBy]);

  const stats = useMemo(() => {
    const total = applications.length;
    const active = applications.filter((a) => !["Rejected", "Ghosted"].includes(a.status)).length;
    const interviews = applications.filter((a) => ["Interview", "Assessment", "Offer"].includes(a.status)).length;
    const offers = applications.filter((a) => a.status === "Offer").length;
    const progress = total ? Math.round((interviews / total) * 100) : 0;
    return { total, active, interviews, offers, progress };
  }, [applications]);

  const resetForm = () => {
    setForm(defaultForm);
    setEditingId(null);
  };

  const openCreate = () => {
    resetForm();
    setIsOpen(true);
  };

  const handleSubmit = () => {
    if (!form.company.trim() || !form.role.trim()) return;

    if (editingId) {
      setApplications((prev) =>
        prev.map((app) =>
          app.id === editingId
            ? {
              ...app,
              ...form,
            }
            : app
        )
      );
    } else {
      setApplications((prev) => [
        {
          id: crypto.randomUUID(),
          ...form,
          createdAt: Date.now(),
        },
        ...prev,
      ]);
    }

    setIsOpen(false);
    resetForm();
  };

  const handleEdit = (app) => {
    setEditingId(app.id);
    setForm({
      company: app.company || "",
      role: app.role || "",
      status: app.status || "Applied",
      jobBoard: app.jobBoard || "",
      location: app.location || "",
      salary: app.salary || "",
      appliedDate: app.appliedDate || "",
      link: app.link || "",
      contact: app.contact || "",
      nextStepDate: app.nextStepDate || "",
      notes: app.notes || "",
    });
    setIsOpen(true);
  };

  const handleDelete = (id) => {
    setApplications((prev) => prev.filter((app) => app.id !== id));
  };

  const upcoming = [...applications]
    .filter((a) => a.nextStepDate)
    .sort((a, b) => a.nextStepDate.localeCompare(b.nextStepDate))
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-sm">
                <Briefcase className="h-3.5 w-3.5" />
                Jobituary
              </div>
              <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-slate-900 mt-3">
                Job Application Organizer
              </h1>
              <p className="text-slate-500 mt-2 max-w-2xl">
                Track every role, stage, follow-up, and note in one clean dashboard so your job hunt feels less chaotic and more strategic.
              </p>
            </div>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button onClick={openCreate} className="rounded-2xl h-11 px-5 text-sm shadow-sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add application
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl rounded-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{editingId ? "Edit application" : "Add new application"}</DialogTitle>
                </DialogHeader>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-2">
                  <div className="space-y-2">
                    <Label>Company</Label>
                    <Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Acme Corp" />
                  </div>
                  <div className="space-y-2">
                    <Label>Role</Label>
                    <Input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="Customer Support Specialist" />
                  </div>
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <Select value={form.status} onValueChange={(value) => setForm({ ...form, status: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {statusOptions.map((status) => (
                          <SelectItem key={status} value={status}>{status}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Job board / source</Label>
                    <Input value={form.jobBoard} onChange={(e) => setForm({ ...form, jobBoard: e.target.value })} placeholder="LinkedIn, Indeed, Referral" />
                  </div>
                  <div className="space-y-2">
                    <Label>Location</Label>
                    <Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Remote, Cebu, Manila" />
                  </div>
                  <div className="space-y-2">
                    <Label>Salary</Label>
                    <Input value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} placeholder="$800/mo or ₱45,000" />
                  </div>
                  <div className="space-y-2">
                    <Label>Applied date</Label>
                    <Input type="date" value={form.appliedDate} onChange={(e) => setForm({ ...form, appliedDate: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>Next step date</Label>
                    <Input type="date" value={form.nextStepDate} onChange={(e) => setForm({ ...form, nextStepDate: e.target.value })} />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>Job link</Label>
                    <Input value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="https://..." />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>Contact / recruiter</Label>
                    <Input value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} placeholder="Name or email" />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>Notes</Label>
                    <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Interview prep notes, follow-up reminders, salary expectations..." className="min-h-[120px]" />
                  </div>
                </div>
                <div className="flex justify-end gap-3 mt-2">
                  <Button variant="outline" onClick={() => { setIsOpen(false); resetForm(); }} className="rounded-xl">Cancel</Button>
                  <Button onClick={handleSubmit} className="rounded-xl">{editingId ? "Save changes" : "Create application"}</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
          <StatCard title="Total applications" value={stats.total} icon={FileText} subtext="Every role you’ve tracked" />
          <StatCard title="Active pipeline" value={stats.active} icon={Briefcase} subtext="Still alive in the process" />
          <StatCard title="Interview-ready" value={stats.interviews} icon={CalendarDays} subtext="Interview, assessment, or offer" />
          <StatCard title="Offers" value={stats.offers} icon={CircleDollarSign} subtext="The good kind of stress" />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 space-y-6">
            <Card className="rounded-2xl shadow-sm border-0 bg-white/80">
              <CardContent className="p-4 md:p-5">
                <div className="flex flex-col lg:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <Input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search company, role, contact, notes..."
                      className="pl-9 rounded-xl"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3 lg:w-[320px]">
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="rounded-xl">
                        <Filter className="h-4 w-4 mr-2 text-slate-400" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="All">All statuses</SelectItem>
                        {statusOptions.map((status) => (
                          <SelectItem key={status} value={status}>{status}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select value={sortBy} onValueChange={setSortBy}>
                      <SelectTrigger className="rounded-xl">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="newest">Newest</SelectItem>
                        <SelectItem value="oldest">Oldest</SelectItem>
                        <SelectItem value="company">Company A–Z</SelectItem>
                        <SelectItem value="nextStep">Next step date</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {filteredApplications.length === 0 ? (
              <EmptyState onAdd={openCreate} />
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {filteredApplications.map((app, index) => (
                  <motion.div
                    key={app.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                  >
                    <Card className="rounded-2xl shadow-sm border-0 bg-white/85 hover:shadow-md transition-shadow">
                      <CardContent className="p-5">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                          <div className="space-y-3 flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-3">
                              <h3 className="text-lg font-semibold text-slate-900">{app.role}</h3>
                              <Badge className={`border ${badgeStyles[app.status] || "bg-slate-100 text-slate-700 border-slate-200"}`}>
                                {app.status}
                              </Badge>
                            </div>
                            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
                              <span className="inline-flex items-center gap-1.5"><Building2 className="h-4 w-4" />{app.company}</span>
                              {app.location && <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" />{app.location}</span>}
                              {app.appliedDate && <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4" />Applied: {app.appliedDate}</span>}
                            </div>
                            {(app.jobBoard || app.salary || app.contact) && (
                              <div className="flex flex-wrap gap-2 text-xs">
                                {app.jobBoard && <Badge variant="secondary" className="rounded-lg">Source: {app.jobBoard}</Badge>}
                                {app.salary && <Badge variant="secondary" className="rounded-lg">Pay: {app.salary}</Badge>}
                                {app.contact && <Badge variant="secondary" className="rounded-lg">Contact: {app.contact}</Badge>}
                              </div>
                            )}
                            {app.notes && (
                              <p className="text-sm text-slate-600 leading-relaxed">{app.notes}</p>
                            )}
                            <div className="flex flex-wrap gap-3 pt-1">
                              {app.nextStepDate && (
                                <span className="text-xs text-slate-500 rounded-lg bg-slate-100 px-2.5 py-1.5">
                                  Next step: {app.nextStepDate}
                                </span>
                              )}
                              {app.link && (
                                <a href={app.link} target="_blank" rel="noreferrer" className="text-xs inline-flex items-center gap-1 text-slate-700 hover:text-slate-900 underline underline-offset-4">
                                  Open posting <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                              )}
                            </div>
                          </div>
                          <div className="flex gap-2 shrink-0">
                            <Button variant="outline" size="icon" className="rounded-xl" onClick={() => handleEdit(app)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="icon" className="rounded-xl" onClick={() => handleDelete(app.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-6">
            <Card className="rounded-2xl shadow-sm border-0 bg-white/80">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Pipeline snapshot</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-slate-600">Interview conversion</span>
                    <span className="font-medium text-slate-900">{stats.progress}%</span>
                  </div>
                  <Progress value={stats.progress} className="h-2" />
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  {statusOptions.map((status) => (
                    <div key={status} className="rounded-xl bg-slate-50 p-3 border">
                      <div className="text-slate-500">{status}</div>
                      <div className="text-lg font-semibold text-slate-900 mt-1">
                        {applications.filter((a) => a.status === status).length}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm border-0 bg-white/80">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Upcoming follow-ups</CardTitle>
              </CardHeader>
              <CardContent>
                {upcoming.length === 0 ? (
                  <p className="text-sm text-slate-500">No follow-up dates yet. Add a next step date to keep momentum.</p>
                ) : (
                  <div className="space-y-3">
                    {upcoming.map((item) => (
                      <div key={item.id} className="rounded-xl border bg-slate-50 p-3">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="font-medium text-slate-900">{item.company}</p>
                            <p className="text-sm text-slate-500">{item.role}</p>
                          </div>
                          <Badge variant="secondary" className="rounded-lg">{item.nextStepDate}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-2xl shadow-sm border-0 bg-white/80">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Tips</CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="track">
                  <TabsList className="grid grid-cols-3 w-full rounded-xl">
                    <TabsTrigger value="track">Track</TabsTrigger>
                    <TabsTrigger value="prep">Prep</TabsTrigger>
                    <TabsTrigger value="follow">Follow-up</TabsTrigger>
                  </TabsList>
                  <TabsContent value="track" className="pt-4 text-sm text-slate-600 leading-relaxed">
                    Save the source, salary, contact person, and job link for every application so you can compare which channels are actually producing interviews.
                  </TabsContent>
                  <TabsContent value="prep" className="pt-4 text-sm text-slate-600 leading-relaxed">
                    Use notes for likely interview questions, company research, and your strongest stories so each application becomes easier to revisit fast.
                  </TabsContent>
                  <TabsContent value="follow" className="pt-4 text-sm text-slate-600 leading-relaxed">
                    Add a next step date immediately after applying or interviewing. Momentum is easier to keep when your follow-up date is already scheduled.
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
