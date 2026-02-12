'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Loader2, Phone, Search, Save, UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

type Lead = {
    id: string
    mobile_number: string
    name: string | null
    lead_score: number
    last_summary: string | null
    source: string
    created_at: string
}

type CallHistory = {
    id: string
    status: string
    sub_status: string | null
    remarks: string | null
    created_at: string
}

export default function LeadManager({ userId }: { userId: string }) {
    const [mobile, setMobile] = useState('')
    const [loading, setLoading] = useState(false)
    const [lead, setLead] = useState<Lead | null>(null)
    const [history, setHistory] = useState<CallHistory[]>([])
    const [isNew, setIsNew] = useState(false)

    // Call Form State
    const [status, setStatus] = useState<string>('')
    const [subStatus, setSubStatus] = useState<string>('')
    const [remarks, setRemarks] = useState('')
    const [logging, setLogging] = useState(false)

    const supabase: any = createClient()
    const router = useRouter()

    const handleSearch = async () => {
        if (!mobile || mobile.length < 10) {
            toast.error('Please enter a valid mobile number')
            return
        }

        setLoading(true)
        setLead(null)
        setHistory([])
        setIsNew(false)

        try {
            const { data, error } = await supabase
                .from('leads')
                .select('*')
                .eq('mobile_number', mobile)
                .single()

            if (error && error.code !== 'PGRST116') {
                throw error
            }

            if (data) {
                setLead(data)
                // Fetch history
                const { data: hist } = await supabase
                    .from('call_logs')
                    .select('id, status, sub_status, remarks, created_at')
                    .eq('lead_id', data.id)
                    .order('created_at', { ascending: false })
                    .limit(5)
                setHistory(hist || [])
                toast.success('Lead found')
            } else {
                setIsNew(true)
                toast.info('Number not found. Ready to add new lead.')
            }
        } catch (err: any) {
            toast.error(err.message)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async () => {
        if (!status) {
            toast.error('Please select a call status')
            return
        }

        setLogging(true)
        try {
            let leadId = lead?.id

            // Create lead if new
            if (!leadId) {
                const { data: newLead, error: createError } = await supabase
                    .from('leads')
                    .insert({
                        mobile_number: mobile,
                        source: 'Manual',
                        name: 'Unknown' // Could add name input
                    })
                    .select()
                    .single()

                if (createError) throw createError
                leadId = newLead.id
            }

            // Log Call
            const { error: logError } = await supabase
                .from('call_logs')
                .insert({
                    lead_id: leadId!,
                    agent_id: userId,
                    status: status as 'Connected' | 'Not Connected',
                    sub_status: subStatus,
                    remarks: remarks
                })

            if (logError) throw logError

            toast.success('Call logged successfully')

            // Reset or Refresh
            setStatus('')
            setSubStatus('')
            setRemarks('')
            handleSearch() // Refresh data to show new score/summary
            router.refresh() // Update server components if any

        } catch (err: any) {
            console.error(err)
            toast.error('Failed to log call: ' + err.message)
        } finally {
            setLogging(false)
        }
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Lead Lookup</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex w-full max-w-sm items-center space-x-2">
                        <Input
                            placeholder="Enter Mobile Number"
                            value={mobile}
                            onChange={(e) => setMobile(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                        />
                        <Button onClick={handleSearch} disabled={loading}>
                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {(lead || isNew) && (
                <div className="grid gap-6 md:grid-cols-2">
                    {/* Lead Details / History */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center justify-between">
                                {isNew ? (
                                    <span className="flex items-center text-green-600"><UserPlus className="mr-2 h-5 w-5" /> New Lead</span>
                                ) : (
                                    <span>Lead Details</span>
                                )}
                                {lead && <Badge variant={lead.lead_score > 50 ? 'default' : 'secondary'}>Score: {lead.lead_score}</Badge>}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {lead ? (
                                <>
                                    <div className="grid grid-cols-2 gap-2 text-sm">
                                        <span className="text-muted-foreground">Mobile:</span>
                                        <span className="font-medium">{lead.mobile_number}</span>
                                        <span className="text-muted-foreground">Source:</span>
                                        <span>{lead.source}</span>
                                        <span className="text-muted-foreground">Last Summary:</span>
                                        <span className="font-medium">{lead.last_summary || '-'}</span>
                                    </div>

                                    <div className="mt-4">
                                        <h4 className="text-sm font-semibold mb-2">Recent History</h4>
                                        <div className="space-y-2 max-h-40 overflow-auto">
                                            {history.map((h) => (
                                                <div key={h.id} className="text-xs border-b pb-1 last:border-0">
                                                    <p className="font-medium">{h.status} - {h.sub_status}</p>
                                                    <p className="text-muted-foreground">{new Date(h.created_at).toLocaleDateString()}: {h.remarks}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    This number is not in the database. Logging a call will create a new lead entry automatically.
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    {/* Call Action Form */}
                    <Card className="border-blue-200 bg-blue-50/20">
                        <CardHeader>
                            <CardTitle className="flex items-center"><Phone className="mr-2 h-5 w-5" /> Log Call Interaction</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="space-y-1">
                                <Label>Call Status</Label>
                                <Select onValueChange={setStatus} value={status}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Connected">Connected</SelectItem>
                                        <SelectItem value="Not Connected">Not Connected</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {status === 'Connected' && (
                                <div className="space-y-1">
                                    <Label>Outcome</Label>
                                    <Select onValueChange={setSubStatus} value={subStatus}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select Outcome" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Callback">Asking for Callback</SelectItem>
                                            <SelectItem value="Not Interested">Not Interested</SelectItem>
                                            <SelectItem value="Converted">Converted / Interested</SelectItem>
                                            <SelectItem value="Other">Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}

                            <div className="space-y-1">
                                <Label>Remarks</Label>
                                <Textarea
                                    placeholder="Customer comments..."
                                    value={remarks}
                                    onChange={(e) => setRemarks(e.target.value)}
                                />
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button className="w-full" onClick={handleSubmit} disabled={logging}>
                                {logging && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                <Save className="mr-2 h-4 w-4" /> Save Call Log
                            </Button>
                        </CardFooter>
                    </Card>
                </div>
            )}
        </div>
    )
}
