'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Loader2, UserPlus, Search, Phone, Save, ArrowLeft, CheckCircle } from 'lucide-react'
import { toast } from 'sonner'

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

export default function AgentDashboard() {
    const [mode, setMode] = useState<'home' | 'add' | 'check'>('home')
    const [mobile, setMobile] = useState('')
    const [name, setName] = useState('')
    const [source, setSource] = useState('Manual')
    const [loading, setLoading] = useState(false)

    // Check mode
    const [lead, setLead] = useState<Lead | null>(null)
    const [history, setHistory] = useState<CallHistory[]>([])
    const [notFound, setNotFound] = useState(false)

    // Call log
    const [status, setStatus] = useState('')
    const [subStatus, setSubStatus] = useState('')
    const [remarks, setRemarks] = useState('')
    const [logging, setLogging] = useState(false)
    const [success, setSuccess] = useState(false)

    const supabase: any = createClient()

    const resetAll = () => {
        setMode('home')
        setMobile('')
        setName('')
        setSource('Manual')
        setLead(null)
        setHistory([])
        setNotFound(false)
        setStatus('')
        setSubStatus('')
        setRemarks('')
        setSuccess(false)
    }

    // ADD NUMBER
    const handleAddNumber = async () => {
        if (!mobile || mobile.length < 10) {
            toast.error('Enter a valid 10-digit mobile number')
            return
        }
        setLoading(true)
        try {
            // Check if already exists
            const { data: existing } = await supabase
                .from('leads')
                .select('*')
                .eq('mobile_number', mobile)
                .single()

            if (existing) {
                toast.success('Number already exists. Loading details...')
                setLead(existing)
                setMode('check')
                setLoading(false)
                return
            }

            const { data: newLead, error } = await supabase
                .from('leads')
                .insert({
                    mobile_number: mobile,
                    name: name || 'Unknown',
                    source: source as 'Meta' | 'IVR' | 'Manual',
                })
                .select()
                .single()

            if (error) throw error

            // Immediate flow: Switch to check mode to log call
            setLead(newLead)
            setMode('check')
            toast.success('Lead added! details loaded.')

        } catch (err: any) {
            toast.error(err.message)
        } finally {
            setLoading(false)
        }
    }

    // CHECK NUMBER
    const handleCheckNumber = async () => {
        if (!mobile || mobile.length < 10) {
            toast.error('Enter a valid 10-digit mobile number')
            return
        }
        setLoading(true)
        setLead(null)
        setNotFound(false)
        setHistory([])

        try {
            const { data, error } = await supabase
                .from('leads')
                .select('*')
                .eq('mobile_number', mobile)
                .single()

            if (error && error.code === 'PGRST116') {
                setNotFound(true)
                toast.info('Number not found in database')
                setLoading(false)
                return
            }
            if (error) throw error

            setLead(data)

            // Fetch call history
            const { data: hist } = await supabase
                .from('call_logs')
                .select('id, status, sub_status, remarks, created_at')
                .eq('lead_id', data.id)
                .order('created_at', { ascending: false })
                .limit(10)

            setHistory(hist || [])
            toast.success('Lead found!')
        } catch (err: any) {
            toast.error(err.message)
        } finally {
            setLoading(false)
        }
    }

    // LOG CALL
    const handleLogCall = async () => {
        if (!status) {
            toast.error('Select a call status')
            return
        }
        if (!lead) return

        setLogging(true)
        try {
            const { data: { user } } = await supabase.auth.getUser()

            const { error } = await supabase
                .from('call_logs')
                .insert({
                    lead_id: lead.id,
                    agent_id: user!.id,
                    status: status as 'Connected' | 'Not Connected',
                    sub_status: subStatus || null,
                    remarks: remarks || null,
                })

            if (error) throw error
            toast.success('Call logged!')

            // Refresh
            setStatus('')
            setSubStatus('')
            setRemarks('')
            handleCheckNumber()
        } catch (err: any) {
            toast.error(err.message)
        } finally {
            setLogging(false)
        }
    }

    // HOME SCREEN — 2 options
    if (mode === 'home') {
        return (
            <div className="space-y-4 pt-8">
                <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-gray-900">What would you like to do?</h2>
                    <p className="text-gray-500 text-sm mt-1">Select an option below</p>
                </div>

                <button
                    onClick={() => setMode('add')}
                    className="w-full bg-white border-2 border-gray-200 rounded-2xl p-6 text-left hover:border-blue-400 hover:shadow-lg transition-all group"
                >
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                            <UserPlus className="h-7 w-7 text-blue-600" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Add Number</h3>
                            <p className="text-sm text-gray-500">Add a new lead to the system</p>
                        </div>
                    </div>
                </button>

                <button
                    onClick={() => setMode('check')}
                    className="w-full bg-white border-2 border-gray-200 rounded-2xl p-6 text-left hover:border-green-400 hover:shadow-lg transition-all group"
                >
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center group-hover:bg-green-200 transition-colors">
                            <Search className="h-7 w-7 text-green-600" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Check Number</h3>
                            <p className="text-sm text-gray-500">Search an existing number & log calls</p>
                        </div>
                    </div>
                </button>
            </div>
        )
    }

    // ADD NUMBER SCREEN
    if (mode === 'add') {
        return (
            <div className="space-y-4">
                <button onClick={resetAll} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900">
                    <ArrowLeft className="h-4 w-4" /> Back
                </button>

                {success ? (
                    <Card className="border-green-200 bg-green-50">
                        <CardContent className="pt-8 text-center space-y-4">
                            <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
                            <h3 className="text-xl font-bold text-green-800">Lead Added!</h3>
                            <p className="text-green-600">Mobile: {mobile}</p>
                            <div className="flex gap-3 justify-center pt-2">
                                <Button variant="outline" onClick={resetAll}>Go Home</Button>
                                <Button onClick={() => { setSuccess(false); setMobile(''); setName('') }}>
                                    Add Another
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <UserPlus className="h-5 w-5 text-blue-600" />
                                Add New Number
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>Mobile Number *</Label>
                                <Input
                                    type="tel"
                                    placeholder="9876543210"
                                    value={mobile}
                                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                    maxLength={10}
                                    className="text-lg tracking-wider"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Name (optional)</Label>
                                <Input
                                    placeholder="Customer name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Source</Label>
                                <Select value={source} onValueChange={setSource}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Manual">Manual</SelectItem>
                                        <SelectItem value="Meta">Meta (Facebook)</SelectItem>
                                        <SelectItem value="IVR">IVR</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button className="w-full" onClick={handleAddNumber} disabled={loading}>
                                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
                                Add Lead
                            </Button>
                        </CardFooter>
                    </Card>
                )}
            </div>
        )
    }

    // CHECK NUMBER SCREEN
    return (
        <div className="space-y-4">
            <button onClick={resetAll} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900">
                <ArrowLeft className="h-4 w-4" /> Back
            </button>

            {/* Search */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Search className="h-5 w-5 text-green-600" />
                        Check Number
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex gap-2">
                        <Input
                            type="tel"
                            placeholder="Enter mobile number"
                            value={mobile}
                            onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                            onKeyDown={(e) => e.key === 'Enter' && handleCheckNumber()}
                            className="text-lg tracking-wider"
                            maxLength={10}
                        />
                        <Button onClick={handleCheckNumber} disabled={loading}>
                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Not Found */}
            {notFound && (
                <Card className="border-orange-200 bg-orange-50">
                    <CardContent className="pt-6 text-center">
                        <p className="text-orange-700 font-medium">❌ Number not found in database</p>
                        <p className="text-orange-500 text-sm mt-1">Use "Add Number" to add this lead</p>
                    </CardContent>
                </Card>
            )}

            {/* Lead Found */}
            {lead && (
                <>
                    <Card className="border-green-200">
                        <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-base">Lead Info</CardTitle>
                                <Badge className={lead.lead_score >= 50 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}>
                                    Score: {lead.lead_score}
                                </Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-500">Name</span>
                                <span className="font-medium">{lead.name || 'Unknown'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Mobile</span>
                                <span className="font-medium">{lead.mobile_number}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Source</span>
                                <Badge variant="outline">{lead.source}</Badge>
                            </div>
                            {lead.last_summary && (
                                <div className="pt-2 border-t">
                                    <span className="text-gray-500 text-xs">Last Summary</span>
                                    <p className="text-sm mt-1">{lead.last_summary}</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Log Call */}
                    <Card className="border-blue-200 bg-blue-50/30">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base flex items-center gap-2">
                                <Phone className="h-4 w-4 text-blue-600" />
                                Log Call
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="space-y-1">
                                <Label className="text-sm">Call Status *</Label>
                                <Select onValueChange={setStatus} value={status}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Connected">✅ Connected</SelectItem>
                                        <SelectItem value="Not Connected">❌ Not Connected</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {status === 'Connected' && (
                                <div className="space-y-1">
                                    <Label className="text-sm">Outcome</Label>
                                    <Select onValueChange={setSubStatus} value={subStatus}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select outcome" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Callback">📞 Asking for Callback</SelectItem>
                                            <SelectItem value="Not Interested">👎 Not Interested</SelectItem>
                                            <SelectItem value="Converted">🎉 Converted / Interested</SelectItem>
                                            <SelectItem value="Other">📝 Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}

                            <div className="space-y-1">
                                <Label className="text-sm">Remarks</Label>
                                <Textarea
                                    placeholder="Notes about the call..."
                                    value={remarks}
                                    onChange={(e) => setRemarks(e.target.value)}
                                    rows={2}
                                />
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button className="w-full" onClick={handleLogCall} disabled={logging}>
                                {logging ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                                Save Call Log
                            </Button>
                        </CardFooter>
                    </Card>

                    {/* Call History */}
                    {history.length > 0 && (
                        <Card>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base">Call History ({history.length})</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                {history.map((h) => (
                                    <div key={h.id} className="flex items-start gap-3 text-sm border-b last:border-0 pb-2 last:pb-0">
                                        <div className={`w-2 h-2 rounded-full mt-1.5 ${h.status === 'Connected' ? 'bg-green-500' : 'bg-red-400'}`} />
                                        <div className="flex-1">
                                            <div className="flex justify-between">
                                                <span className="font-medium">{h.status}</span>
                                                <span className="text-xs text-gray-400">
                                                    {new Date(h.created_at).toLocaleString()}
                                                </span>
                                            </div>
                                            {h.sub_status && <p className="text-gray-600 text-xs">{h.sub_status}</p>}
                                            {h.remarks && <p className="text-gray-500 text-xs mt-0.5">{h.remarks}</p>}
                                        </div>
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    )}
                </>
            )}
        </div>
    )
}
