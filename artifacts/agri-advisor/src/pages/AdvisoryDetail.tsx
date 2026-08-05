import React, { useState } from 'react';
import { useRoute, Link, useLocation } from 'wouter';
import { 
  Sprout, 
  ArrowLeft, 
  Map, 
  ThermometerSun, 
  Calendar,
  AlertTriangle,
  Info,
  CheckCircle,
  Share2,
  Send,
  MessageSquare,
  Lock,
  Globe,
  Loader2
} from 'lucide-react';
import { 
  useGetAdvisory, 
  useListFollowups, 
  useCreateFollowup,
  useShareAdvisory,
  useUnshareAdvisory,
  getGetAdvisoryQueryKey
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';

export default function AdvisoryDetail() {
  const [, params] = useRoute('/advisory/:id');
  const id = parseInt(params?.id || '0');
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const { data: advisory, isLoading } = useGetAdvisory(id, { query: { enabled: !!id, queryKey: getGetAdvisoryQueryKey(id) } });
  const { data: followups } = useListFollowups(id, { query: { enabled: !!id } });
  
  const createFollowup = useCreateFollowup();
  const shareMutation = useShareAdvisory();
  const unshareMutation = useUnshareAdvisory();
  
  const [question, setQuestion] = useState('');

  if (isLoading) {
    return <div className="p-8 flex justify-center"><Sprout className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!advisory) {
    return <div className="p-8 text-center text-muted-foreground">Advisory not found</div>;
  }

  // Parse advisory output if it's a string, else use as is
  let report: any = advisory.advisoryOutput || {};
  if (typeof report === 'string') {
    try { report = JSON.parse(report); } catch(e) {}
  }

  const getSeverityBadge = () => {
    switch (advisory.severityRating) {
      case 1: return <div className="bg-emerald-100 border border-emerald-300 text-emerald-800 p-4 rounded-xl flex items-start gap-3"><CheckCircle className="w-6 h-6 mt-0.5 shrink-0"/><div className="font-medium text-lg">Low Severity — Monitor</div></div>;
      case 2: return <div className="bg-yellow-100 border border-yellow-300 text-yellow-800 p-4 rounded-xl flex items-start gap-3"><Info className="w-6 h-6 mt-0.5 shrink-0"/><div className="font-medium text-lg">Moderate Severity — Act within 7 days</div></div>;
      case 3: return <div className="bg-orange-100 border border-orange-300 text-orange-800 p-4 rounded-xl flex items-start gap-3"><AlertTriangle className="w-6 h-6 mt-0.5 shrink-0"/><div className="font-medium text-lg">High Severity — Act within 48 hours</div></div>;
      case 4: return <div className="bg-red-100 border border-red-300 text-red-800 p-4 rounded-xl flex items-start gap-3"><AlertTriangle className="w-6 h-6 mt-0.5 shrink-0"/><div className="font-medium text-lg">Critical Severity — Immediate Action Required</div></div>;
      default: return null;
    }
  };

  const handleShare = async () => {
    try {
      if (advisory.isShared) {
        await unshareMutation.mutateAsync({ id });
        toast({ title: "Advisory unshared", description: "Link is no longer active." });
      } else {
        const res = await shareMutation.mutateAsync({ id });
        navigator.clipboard.writeText(res.shareUrl);
        toast({ title: "Advisory shared", description: "Public link copied to clipboard!" });
      }
      queryClient.setQueryData(getGetAdvisoryQueryKey(id), (old: any) => 
        old ? { ...old, isShared: !old.isShared, shareToken: advisory.isShared ? null : 'generated' } : old
      );
    } catch (e) {
      toast({ variant: 'destructive', title: "Action failed" });
    }
  };

  const handleAskQuestion = async () => {
    if (!question.trim()) return;
    try {
      await createFollowup.mutateAsync({ data: { question, advisoryId: id } });
      setQuestion('');
      toast({ title: "Question sent", description: "AI is analyzing your follow-up." });
      // Invalidate to fetch new followup
      queryClient.invalidateQueries({ queryKey: [`/api/followups`, id] as any });
    } catch (e) {
      toast({ variant: 'destructive', title: "Failed to submit question" });
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 w-full space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/dashboard">
            <Button variant="outline" size="icon" className="shrink-0"><ArrowLeft className="w-4 h-4" /></Button>
          </Link>
          <div>
            <h1 className="font-serif text-2xl font-bold">{advisory.cropType} {advisory.cropVariety ? `(${advisory.cropVariety})` : ''}</h1>
            <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
              <Map className="w-3 h-3" /> {advisory.country} &bull; <Calendar className="w-3 h-3" /> {new Date(advisory.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
        <Button variant={advisory.isShared ? "secondary" : "outline"} onClick={handleShare}>
          {advisory.isShared ? <Globe className="w-4 h-4 mr-2" /> : <Lock className="w-4 h-4 mr-2" />}
          {advisory.isShared ? 'Unshare' : 'Share'}
        </Button>
      </div>

      {/* Report Content */}
      {advisory.status === 'generated' || advisory.status === 'reviewed' ? (
        <div className="space-y-6">
          
          {/* Severity Banner */}
          {getSeverityBadge()}

          {/* Diagnosis Card */}
          <Card className="border-primary/20 shadow-sm overflow-hidden">
            <div className="bg-primary/5 p-6 border-b border-primary/10">
              <h2 className="text-sm font-bold tracking-widest text-primary uppercase mb-2">Primary Diagnosis</h2>
              <p className="text-2xl font-serif text-foreground font-bold">{report.diagnosis?.primary || advisory.diagnosisSummary || 'Analysis Complete'}</p>
            </div>
            <CardContent className="p-6">
              <div className="prose prose-sm max-w-none text-muted-foreground">
                <p>{report.diagnosis?.reasoning || 'Based on the provided symptoms and environmental data.'}</p>
              </div>
              {report.diagnosis?.secondaryPossibilities?.length > 0 && (
                <div className="mt-4 pt-4 border-t">
                  <span className="text-xs font-semibold text-muted-foreground uppercase">Other possibilities considered:</span>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {report.diagnosis.secondaryPossibilities.map((s: string) => (
                      <Badge key={s} variant="secondary">{s}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Action Plans */}
          <div className="grid gap-6 md:grid-cols-3">
            {report.treatmentPlan?.immediateActions?.length > 0 && (
              <Card className="border-red-200 shadow-sm">
                <CardHeader className="bg-red-50/50 pb-4">
                  <CardTitle className="text-red-800 text-base">Immediate Actions</CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <ul className="space-y-3">
                    {report.treatmentPlan.immediateActions.map((action: any, i: number) => (
                      <li key={i} className="text-sm">
                        <span className="font-semibold text-foreground block">{action.action}</span>
                        <span className="text-muted-foreground">{action.method}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
            
            {report.treatmentPlan?.shortTermActions?.length > 0 && (
              <Card className="border-amber-200 shadow-sm">
                <CardHeader className="bg-amber-50/50 pb-4">
                  <CardTitle className="text-amber-800 text-base">Short-term (Next 7 days)</CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <ul className="space-y-3">
                    {report.treatmentPlan.shortTermActions.map((action: any, i: number) => (
                      <li key={i} className="text-sm">
                        <span className="font-semibold text-foreground block">{action.action}</span>
                        <span className="text-muted-foreground">{action.method}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
            
            {report.treatmentPlan?.longTermActions?.length > 0 && (
              <Card className="border-blue-200 shadow-sm">
                <CardHeader className="bg-blue-50/50 pb-4">
                  <CardTitle className="text-blue-800 text-base">Long-term Prevention</CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <ul className="space-y-3">
                    {report.treatmentPlan.longTermActions.map((action: any, i: number) => (
                      <li key={i} className="text-sm">
                        <span className="font-semibold text-foreground block">{action.action}</span>
                        <span className="text-muted-foreground">{action.method}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Products & Recommendations */}
          {report.recommendations?.products?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-serif">Recommended Products</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2">
                  {report.recommendations.products.map((prod: any, i: number) => (
                    <div key={i} className="p-4 border rounded-xl bg-card">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold">{prod.name}</h4>
                        <Badge variant="outline">{prod.type}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">Rate: <span className="font-medium text-foreground">{prod.applicationRate}</span></p>
                      {prod.safetyPrecautions && (
                        <div className="bg-muted p-2 rounded text-xs text-muted-foreground flex gap-2">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <span>{prod.safetyPrecautions}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Follow-up Q&A Section */}
          <div className="mt-12 pt-8 border-t border-border">
            <h3 className="font-serif text-2xl font-bold mb-6 flex items-center gap-2">
              <MessageSquare className="w-6 h-6 text-primary" /> Follow-up Questions
            </h3>
            
            <div className="space-y-6 mb-8">
              {followups?.map((f) => (
                <div key={f.id} className="space-y-3">
                  <div className="flex gap-4 p-4 bg-muted/30 rounded-xl ml-8">
                    <div className="flex-1">
                      <p className="text-sm font-medium mb-1 text-muted-foreground">You asked:</p>
                      <p className="text-foreground">{f.question}</p>
                    </div>
                  </div>
                  {f.status === 'answered' && f.answer ? (
                    <div className="flex gap-4 p-4 border border-primary/20 bg-primary/5 rounded-xl mr-8">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                        <Sprout className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium mb-1 text-primary">AgriAdvisor AI:</p>
                        <p className="text-foreground whitespace-pre-wrap text-sm leading-relaxed">{f.answer}</p>
                      </div>
                    </div>
                  ) : f.status === 'generating' ? (
                    <div className="flex gap-4 p-4 rounded-xl mr-8 items-center text-muted-foreground">
                      <Loader2 className="w-5 h-5 animate-spin" /> AI is thinking...
                    </div>
                  ) : null}
                </div>
              ))}
            </div>

            <Card className="bg-card shadow-sm border-muted">
              <CardContent className="p-4 flex gap-4">
                <Textarea 
                  placeholder="Ask a follow-up question about this advisory..." 
                  className="min-h-[80px] resize-none"
                  value={question}
                  onChange={e => setQuestion(e.target.value)}
                />
                <Button className="h-auto shrink-0" onClick={handleAskQuestion} disabled={createFollowup.isPending || !question.trim()}>
                  {createFollowup.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </Button>
              </CardContent>
            </Card>
          </div>
          
        </div>
      ) : (
        <div className="py-20 text-center text-muted-foreground">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
          <p>Advisory is currently being generated...</p>
        </div>
      )}
    </div>
  );
}
