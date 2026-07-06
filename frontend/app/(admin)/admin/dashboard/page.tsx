"use client";

import { useAuth } from "@/contexts/AuthContext";
import { Users, UserCheck, UserX, UserMinus, ShieldAlert, Activity } from "lucide-react";
import Link from "next/link";

export default function AdminDashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border bg-muted/20 px-6 py-4 flex justify-between items-center">
        <div className="font-bold text-xl">Admin Panel</div>
        <div className="flex gap-6 items-center text-sm">
          <Link href="/admin/dashboard" className="text-primary font-semibold">Dashboard</Link>
          <Link href="/admin/members" className="text-muted-foreground hover:text-foreground">Members</Link>
          <Link href="/admin/logs" className="text-muted-foreground hover:text-foreground">Activity Logs</Link>
          <button onClick={logout} className="text-danger font-medium px-4 py-2 bg-danger/10 rounded-md">Logout</button>
        </div>
      </nav>

      <main className="container mx-auto p-6 mt-8">
        <h1 className="text-3xl font-bold mb-8">Dashboard Admin</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCard title="Total Member" value="12" icon={Users} color="text-primary" bg="bg-primary/10" />
          <StatCard title="Pending Approval" value="4" icon={ShieldAlert} color="text-warning" bg="bg-warning/10" />
          <StatCard title="Approved Member" value="7" icon={UserCheck} color="text-success" bg="bg-success/10" />
          <StatCard title="Rejected Member" value="0" icon={UserX} color="text-danger" bg="bg-danger/10" />
          <StatCard title="Suspended Member" value="1" icon={UserMinus} color="text-muted-foreground" bg="bg-muted/10" />
          <StatCard title="Total Login Hari Ini" value="5" icon={Activity} color="text-cyan-500" bg="bg-cyan-500/10" />
        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color, bg }: any) {
  return (
    <div className="p-6 rounded-xl border border-border bg-muted/20 flex items-center gap-4">
      <div className={`p-4 rounded-lg ${bg}`}>
        <Icon className={`w-8 h-8 ${color}`} />
      </div>
      <div>
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <h3 className="text-2xl font-bold">{value}</h3>
      </div>
    </div>
  );
}
