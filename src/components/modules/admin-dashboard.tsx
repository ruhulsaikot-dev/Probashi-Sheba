'use client';

import { useAppStore, ROLE_LABELS, countryFlagsMap, STATUS_LABELS, STATUS_COLORS } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users, Briefcase, FileCheck, BarChart3, Shield, Globe, TrendingUp, Activity } from 'lucide-react';

export default function AdminDashboard() {
  const { users, jobs, applications, returnees, notifications } = useAppStore();

  const totalCandidates = users.filter(u => u.role === 'candidate').length;
  const activeJobs = jobs.filter(j => j.status === 'active').length;
  const totalApps = applications.length;
  const completedApps = applications.filter(a => a.status === 'completed').length;
  const successRate = totalApps > 0 ? Math.round((completedApps / totalApps) * 100) : 0;

  const overviewStats = [
    { label: 'Total Users', value: users.length, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Active Jobs', value: activeJobs, icon: Briefcase, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Applications', value: totalApps, icon: FileCheck, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Success Rate', value: `${successRate}%`, icon: TrendingUp, color: 'text-amber-600', bg: 'bg-amber-50' },
  ];

  // Role distribution
  const roleDistribution = users.reduce((acc, u) => {
    acc[u.role] = (acc[u.role] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Pipeline stats
  const pipelineStats = [
    { stage: 'Applied', count: applications.filter(a => a.status === 'applied').length, color: 'bg-blue-500' },
    { stage: 'Screening', count: applications.filter(a => a.status === 'screening').length, color: 'bg-yellow-500' },
    { stage: 'Training', count: applications.filter(a => ['training_required', 'training_assigned', 'training_completed'].includes(a.status)).length, color: 'bg-purple-500' },
    { stage: 'Visa', count: applications.filter(a => ['visa_assigned', 'visa_completed'].includes(a.status)).length, color: 'bg-indigo-500' },
    { stage: 'Ticketing', count: applications.filter(a => ['ticket_assigned', 'ticket_completed'].includes(a.status)).length, color: 'bg-cyan-500' },
    { stage: 'Completed', count: completedApps, color: 'bg-emerald-500' },
  ];

  const maxPipelineCount = Math.max(...pipelineStats.map(p => p.count), 1);

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-2xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-1">System Administration</h2>
        <p className="text-gray-300">Monitor platform performance and manage all stakeholders.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {overviewStats.map((s, i) => (
          <Card key={i} className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className={`w-10 h-10 rounded-lg ${s.bg} flex items-center justify-center mb-3`}>
                <s.icon className={`h-5 w-5 ${s.color}`} />
              </div>
              <div className="text-2xl font-bold">{s.value}</div>
              <div className="text-sm text-gray-500">{s.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="pipeline" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="jobs">Jobs</TabsTrigger>
          <TabsTrigger value="returnees">Returnees</TabsTrigger>
        </TabsList>

        <TabsContent value="pipeline">
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-0 shadow-sm">
              <CardHeader><CardTitle className="text-base flex items-center gap-2"><Activity className="h-4 w-4 text-emerald-500" /> Recruitment Pipeline</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pipelineStats.map(p => (
                    <div key={p.stage}>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-700">{p.stage}</span>
                        <span className="font-medium">{p.count}</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-3">
                        <div className={`${p.color} h-3 rounded-full transition-all`} style={{ width: `${(p.count / maxPipelineCount) * 100}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm">
              <CardHeader><CardTitle className="text-base flex items-center gap-2"><Shield className="h-4 w-4 text-blue-500" /> User Roles</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(roleDistribution).map(([role, count]) => (
                    <div key={role} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">{(ROLE_LABELS as any)[role] || role}</Badge>
                      </div>
                      <span className="font-semibold">{count}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="users">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left p-3 font-medium text-gray-600">Name</th>
                      <th className="text-left p-3 font-medium text-gray-600">Email</th>
                      <th className="text-left p-3 font-medium text-gray-600">Role</th>
                      <th className="text-left p-3 font-medium text-gray-600">Agency</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {users.map(u => (
                      <tr key={u.id} className="hover:bg-gray-50">
                        <td className="p-3 font-medium">{u.name}</td>
                        <td className="p-3 text-gray-500">{u.email}</td>
                        <td className="p-3"><Badge variant="secondary" className="text-xs">{(ROLE_LABELS as any)[u.role] || u.role}</Badge></td>
                        <td className="p-3 text-gray-500">{u.agency || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="jobs">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left p-3 font-medium text-gray-600">Title</th>
                      <th className="text-left p-3 font-medium text-gray-600">Country</th>
                      <th className="text-left p-3 font-medium text-gray-600">Category</th>
                      <th className="text-left p-3 font-medium text-gray-600">Vacancies</th>
                      <th className="text-left p-3 font-medium text-gray-600">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {jobs.map(j => (
                      <tr key={j.id} className="hover:bg-gray-50">
                        <td className="p-3 font-medium">{j.title}</td>
                        <td className="p-3">{countryFlagsMap[j.country]} {j.country}</td>
                        <td className="p-3"><Badge variant="outline" className="text-xs">{j.category}</Badge></td>
                        <td className="p-3">{j.filledCount}/{j.requiredCount}</td>
                        <td className="p-3"><Badge className={j.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-700'}>{j.status}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="returnees">
          <Card className="border-0 shadow-sm">
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><Globe className="h-4 w-4 text-emerald-500" /> Returnee Migrant Registry ({returnees.length})</CardTitle></CardHeader>
            <CardContent>
              {returnees.length === 0 ? (
                <div className="text-center py-8 text-gray-500">No returnee migrants registered</div>
              ) : (
                <div className="space-y-3">
                  {returnees.map(r => (
                    <div key={r.id} className="border rounded-xl p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-semibold">{r.user?.name || 'Unknown'}</h4>
                          <p className="text-sm text-gray-500">{r.previousJobRole} in {countryFlagsMap[r.previousCountry]} {r.previousCountry}</p>
                        </div>
                        <Badge className={r.available ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-700'}>
                          {r.available ? 'Available' : 'Unavailable'}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{r.experienceDetails}</p>
                      <div className="flex flex-wrap gap-1">
                        {r.skills?.map(s => (
                          <Badge key={s} variant="outline" className="text-xs">{s}</Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
