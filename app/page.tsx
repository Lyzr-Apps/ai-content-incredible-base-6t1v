'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { HiOutlineDocumentText, HiOutlineClock, HiOutlineSparkles, HiOutlinePaperAirplane, HiOutlineArrowPath, HiOutlineChevronDown, HiOutlineChevronUp, HiOutlineMagnifyingGlass, HiOutlineBookOpen, HiOutlinePencilSquare, HiOutlineCheckCircle, HiOutlineXCircle, HiOutlineTrash, HiOutlineArrowTopRightOnSquare, HiOutlineHashtag, HiOutlineEnvelope, HiOutlineChatBubbleLeftRight, HiOutlineClipboard, HiOutlineTag, HiOutlineEye, HiOutlineChartBar, HiOutlineBolt, HiOutlineArchiveBox } from 'react-icons/hi2'
import { FiLoader } from 'react-icons/fi'

// ---------- CONSTANTS ----------

const MANAGER_AGENT_ID = '699a42630b1942700968a9b7'
const TOPIC_RESEARCH_AGENT_ID = '699a423f30701b2ab68f9c1d'
const BLOG_WRITER_AGENT_ID = '699a42402248bbbc86582b38'
const LINKEDIN_POST_AGENT_ID = '699a4240806e906f9a18ace1'
const DELIVERY_AGENT_ID = '699a4276bade9b14a87bd601'

const HISTORY_KEY = 'contentflow_history'

const THEME_VARS = {
  '--background': '0 0% 98%',
  '--foreground': '0 0% 8%',
  '--card': '0 0% 100%',
  '--card-foreground': '0 0% 8%',
  '--primary': '0 0% 8%',
  '--primary-foreground': '0 0% 98%',
  '--secondary': '0 0% 94%',
  '--secondary-foreground': '0 0% 8%',
  '--accent': '0 80% 45%',
  '--accent-foreground': '0 0% 98%',
  '--muted': '0 0% 92%',
  '--muted-foreground': '0 0% 40%',
  '--border': '0 0% 85%',
  '--input': '0 0% 80%',
  '--ring': '0 0% 8%',
  '--radius': '0px',
  '--popover': '0 0% 100%',
  '--popover-foreground': '0 0% 8%',
  '--destructive': '0 80% 45%',
  '--destructive-foreground': '0 0% 98%',
} as React.CSSProperties

const AGENTS = [
  { id: MANAGER_AGENT_ID, name: 'Content Orchestrator Manager', purpose: 'Coordinates topic research, blog writing, and LinkedIn post generation' },
  { id: TOPIC_RESEARCH_AGENT_ID, name: 'Topic Research Agent', purpose: 'Researches trending topics and SEO keyword opportunities' },
  { id: BLOG_WRITER_AGENT_ID, name: 'Blog Writer Agent', purpose: 'Drafts SEO-optimized blog articles' },
  { id: LINKEDIN_POST_AGENT_ID, name: 'LinkedIn Post Agent', purpose: 'Creates engaging LinkedIn posts with hooks and CTAs' },
  { id: DELIVERY_AGENT_ID, name: 'Content Delivery Agent', purpose: 'Sends content to Slack and Gmail' },
]

// ---------- TYPES ----------

interface KeywordData {
  keyword: string
  search_volume: string
}

interface HeaderData {
  level: string
  text: string
}

interface TopicResearchData {
  trending_topics?: string[]
  primary_keywords?: KeywordData[]
  secondary_keywords?: string[]
  content_angle?: string
  competitor_gaps?: string[]
  trend_summary?: string
}

interface BlogArticleData {
  title?: string
  meta_description?: string
  target_keywords?: string[]
  headers?: HeaderData[]
  body_content?: string
  word_count?: number
  readability_score?: string
}

interface LinkedInPostData {
  post_text?: string
  hook?: string
  hashtags?: string[]
  cta?: string
  character_count?: number
  engagement_tips?: string[]
}

interface ManagerResponse {
  topic_research?: TopicResearchData
  blog_article?: BlogArticleData
  linkedin_post?: LinkedInPostData
}

interface DeliveryResponse {
  gmail_status?: string
  slack_status?: string
  gmail_recipient?: string
  slack_channel?: string
  delivery_timestamp?: string
  error_details?: string
}

interface HistoryItem {
  id: string
  title: string
  type: string
  date: string
  status: string
  blogContent?: BlogArticleData
  linkedinContent?: LinkedInPostData
  seoMetadata?: TopicResearchData
  brief?: string
}

// ---------- SAMPLE DATA ----------

const SAMPLE_TOPICS: string[] = [
  'AI-Powered Sales Enablement',
  'B2B Content Marketing Trends 2025',
  'Account-Based Marketing Strategies',
  'Revenue Operations Best Practices',
  'Conversational Marketing with Chatbots',
]

const SAMPLE_MANAGER_RESPONSE: ManagerResponse = {
  topic_research: {
    trending_topics: ['AI in Sales Automation', 'Hyper-Personalization at Scale', 'Intent Data for B2B', 'Revenue Intelligence Platforms', 'Content-Led Growth Strategies'],
    primary_keywords: [
      { keyword: 'AI sales automation', search_volume: '12,400/mo' },
      { keyword: 'B2B sales tools 2025', search_volume: '8,100/mo' },
      { keyword: 'sales enablement software', search_volume: '6,700/mo' },
    ],
    secondary_keywords: ['predictive analytics', 'pipeline management', 'buyer intent signals', 'sales intelligence'],
    content_angle: 'How AI-powered sales automation is transforming the B2B sales cycle, reducing manual tasks by 40% and improving close rates.',
    competitor_gaps: ['No competitor covers the ROI calculation methodology', 'Lack of real-world case studies from mid-market companies', 'Missing comparison of top 5 tools'],
    trend_summary: 'The sales automation market is projected to reach $7.2B by 2026. Companies adopting AI-driven sales tools report 35% faster deal cycles and 28% higher win rates.',
  },
  blog_article: {
    title: 'The Complete Guide to AI-Powered Sales Automation in 2025',
    meta_description: 'Discover how AI sales automation transforms B2B selling with practical strategies, tool comparisons, and ROI frameworks for modern sales teams.',
    target_keywords: ['AI sales automation', 'B2B sales tools', 'sales enablement'],
    headers: [
      { level: 'h2', text: 'Why Sales Teams Are Embracing AI Automation' },
      { level: 'h2', text: 'Top 5 AI Sales Automation Tools Compared' },
      { level: 'h3', text: 'Feature Comparison Matrix' },
      { level: 'h2', text: 'Measuring ROI: A Practical Framework' },
      { level: 'h2', text: 'Implementation Roadmap for Your Team' },
    ],
    body_content: '# The Complete Guide to AI-Powered Sales Automation in 2025\n\nThe B2B sales landscape is undergoing a fundamental transformation. **AI-powered sales automation** is no longer a luxury -- it is a competitive necessity.\n\n## Why Sales Teams Are Embracing AI Automation\n\nModern sales teams face unprecedented pressure to do more with less. According to recent research, sales reps spend only **34% of their time actually selling**. The rest is consumed by administrative tasks, data entry, and manual follow-ups.\n\nAI automation addresses this by:\n- **Automating lead scoring** with predictive models\n- **Generating personalized outreach** at scale\n- **Forecasting pipeline** with 95% accuracy\n- **Identifying buying signals** across digital touchpoints\n\n## Top 5 AI Sales Automation Tools Compared\n\n1. **Salesforce Einstein** - Best for enterprise CRM integration\n2. **HubSpot Sales Hub** - Best for mid-market teams\n3. **Outreach.io** - Best for sequence automation\n4. **Gong.io** - Best for conversation intelligence\n5. **Apollo.io** - Best for prospecting and data\n\n## Measuring ROI: A Practical Framework\n\nTo calculate your AI sales automation ROI:\n- Track **time saved** per rep per week\n- Measure **deal velocity** improvement\n- Monitor **conversion rate** changes\n- Calculate **cost per acquisition** reduction\n\n## Implementation Roadmap for Your Team\n\n1. Audit your current sales process\n2. Identify automation opportunities\n3. Select and pilot one tool\n4. Train your team\n5. Measure and iterate',
    word_count: 1247,
    readability_score: 'Grade 8 - Excellent',
  },
  linkedin_post: {
    post_text: 'Sales reps spend only 34% of their time actually selling.\n\nThe other 66%? Data entry. Manual follow-ups. Administrative tasks.\n\nHere is what changes when you implement AI sales automation:\n\n- Lead scoring becomes predictive, not reactive\n- Outreach gets personalized at scale\n- Pipeline forecasting hits 95% accuracy\n- Buying signals surface automatically\n\nThe result? Teams using AI automation report:\n- 35% faster deal cycles\n- 28% higher win rates\n- 40% less time on manual tasks\n\nThe future of sales is not about working harder.\nIt is about working smarter.\n\nWhat AI sales tool has made the biggest impact for your team?',
    hook: 'Sales reps spend only 34% of their time actually selling.',
    hashtags: ['#SalesAutomation', '#AIinSales', '#B2BSales', '#SalesEnablement', '#RevenueOps'],
    cta: 'What AI sales tool has made the biggest impact for your team?',
    character_count: 687,
    engagement_tips: [
      'Post between 8-10 AM on Tuesday or Wednesday',
      'Reply to every comment within the first 2 hours',
      'Tag 2-3 relevant industry leaders',
      'Add a carousel document with the tool comparison',
    ],
  },
}

// ---------- HELPERS ----------

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-serif font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-serif font-semibold text-base mt-4 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-serif font-bold text-lg mt-5 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm leading-relaxed">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm leading-relaxed">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-2" />
        return <p key={i} className="text-sm leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Date.now().toString(36)
}

// ---------- ERROR BOUNDARY ----------

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-none text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ---------- INLINE COMPONENTS ----------

function AgentStatusBar({ activeAgentId }: { activeAgentId: string | null }) {
  return (
    <div className="border border-border bg-card p-4">
      <h3 className="font-sans text-xs font-medium uppercase tracking-widest text-muted-foreground mb-3">Agent Network</h3>
      <div className="space-y-2">
        {AGENTS.map((agent) => (
          <div key={agent.id} className="flex items-center gap-2">
            <div className={cn('w-2 h-2 rounded-full flex-shrink-0 transition-colors', activeAgentId === agent.id ? 'bg-[hsl(var(--accent))] animate-pulse' : 'bg-muted-foreground/30')} />
            <span className={cn('text-xs font-sans truncate', activeAgentId === agent.id ? 'text-foreground font-medium' : 'text-muted-foreground')}>{agent.name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function ContentBriefForm({
  formData,
  setFormData,
  onGenerate,
  loading,
}: {
  formData: { topic: string; audience: string; tone: string; keywords: string }
  setFormData: React.Dispatch<React.SetStateAction<{ topic: string; audience: string; tone: string; keywords: string }>>
  onGenerate: () => void
  loading: boolean
}) {
  return (
    <div className="space-y-5">
      <div>
        <Label className="font-sans text-xs uppercase tracking-widest text-muted-foreground mb-2 block">Topic / Content Brief</Label>
        <Textarea
          placeholder="Describe the content you want to create..."
          value={formData.topic}
          onChange={(e) => setFormData(prev => ({ ...prev, topic: e.target.value }))}
          className="min-h-[120px] rounded-none border-border bg-card font-sans text-sm leading-relaxed resize-none"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="font-sans text-xs uppercase tracking-widest text-muted-foreground mb-2 block">Target Audience</Label>
          <Select value={formData.audience} onValueChange={(val) => setFormData(prev => ({ ...prev, audience: val }))}>
            <SelectTrigger className="rounded-none border-border">
              <SelectValue placeholder="Select audience" />
            </SelectTrigger>
            <SelectContent className="rounded-none">
              <SelectItem value="Marketers">Marketers</SelectItem>
              <SelectItem value="Sales Teams">Sales Teams</SelectItem>
              <SelectItem value="Developers">Developers</SelectItem>
              <SelectItem value="Executives">Executives</SelectItem>
              <SelectItem value="General">General</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="font-sans text-xs uppercase tracking-widest text-muted-foreground mb-2 block">Tone</Label>
          <Select value={formData.tone} onValueChange={(val) => setFormData(prev => ({ ...prev, tone: val }))}>
            <SelectTrigger className="rounded-none border-border">
              <SelectValue placeholder="Select tone" />
            </SelectTrigger>
            <SelectContent className="rounded-none">
              <SelectItem value="Professional">Professional</SelectItem>
              <SelectItem value="Casual">Casual</SelectItem>
              <SelectItem value="Authoritative">Authoritative</SelectItem>
              <SelectItem value="Conversational">Conversational</SelectItem>
              <SelectItem value="Technical">Technical</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div>
        <Label className="font-sans text-xs uppercase tracking-widest text-muted-foreground mb-2 block">Keywords (comma-separated, optional)</Label>
        <Input
          placeholder="e.g. sales automation, B2B marketing, lead generation"
          value={formData.keywords}
          onChange={(e) => setFormData(prev => ({ ...prev, keywords: e.target.value }))}
          className="rounded-none border-border bg-card font-sans text-sm"
        />
      </div>
      <Button
        onClick={onGenerate}
        disabled={loading || !formData.topic.trim()}
        className="w-full rounded-none bg-primary text-primary-foreground hover:bg-primary/90 font-sans text-sm tracking-wide uppercase h-12"
      >
        {loading ? (
          <span className="flex items-center gap-2"><FiLoader className="animate-spin h-4 w-4" /> Generating Content Package...</span>
        ) : (
          <span className="flex items-center gap-2"><HiOutlineSparkles className="h-4 w-4" /> Generate Content</span>
        )}
      </Button>
    </div>
  )
}

function TopicSuggestionPanel({
  topics,
  loading,
  onRefresh,
  onSelect,
}: {
  topics: string[]
  loading: boolean
  onRefresh: () => void
  onSelect: (topic: string) => void
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-sans text-xs uppercase tracking-widest text-muted-foreground">Trending Topics</h3>
        <button onClick={onRefresh} disabled={loading} className="text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50">
          <HiOutlineArrowPath className={cn('h-4 w-4', loading && 'animate-spin')} />
        </button>
      </div>
      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-9 w-full rounded-none" />)}
        </div>
      ) : (
        <div className="space-y-2">
          {topics.map((topic, i) => (
            <button
              key={i}
              onClick={() => onSelect(topic)}
              className="w-full text-left px-3 py-2.5 border border-border bg-card hover:bg-secondary text-sm font-sans transition-colors flex items-center gap-2 group"
            >
              <HiOutlineBolt className="h-3.5 w-3.5 text-[hsl(var(--accent))] flex-shrink-0" />
              <span className="truncate">{topic}</span>
              <HiOutlineArrowTopRightOnSquare className="h-3 w-3 ml-auto opacity-0 group-hover:opacity-60 flex-shrink-0 transition-opacity" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function BlogPreview({
  blog,
  editing,
  editedContent,
  setEditedContent,
  setEditing,
}: {
  blog: BlogArticleData
  editing: boolean
  editedContent: string
  setEditedContent: (v: string) => void
  setEditing: (v: boolean) => void
}) {
  const [seoOpen, setSeoOpen] = useState(false)
  const targetKeywords = Array.isArray(blog?.target_keywords) ? blog.target_keywords : []
  const headers = Array.isArray(blog?.headers) ? blog.headers : []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl font-bold tracking-tight">{blog?.title ?? 'Untitled Article'}</h2>
        <button onClick={() => setEditing(!editing)} className="text-muted-foreground hover:text-foreground transition-colors">
          <HiOutlinePencilSquare className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-center gap-3 text-xs text-muted-foreground font-sans">
        <span className="flex items-center gap-1"><HiOutlineBookOpen className="h-3.5 w-3.5" />{blog?.word_count ?? 0} words</span>
        <Separator orientation="vertical" className="h-3" />
        <span className="flex items-center gap-1"><HiOutlineChartBar className="h-3.5 w-3.5" />{blog?.readability_score ?? 'N/A'}</span>
      </div>

      <Collapsible open={seoOpen} onOpenChange={setSeoOpen}>
        <CollapsibleTrigger className="flex items-center gap-2 text-xs font-sans uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors w-full">
          <HiOutlineMagnifyingGlass className="h-3.5 w-3.5" />
          SEO Metadata
          {seoOpen ? <HiOutlineChevronUp className="h-3 w-3 ml-auto" /> : <HiOutlineChevronDown className="h-3 w-3 ml-auto" />}
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-3 space-y-3 border border-border p-4 bg-secondary/30">
          <div>
            <span className="text-xs font-sans text-muted-foreground uppercase tracking-widest">Meta Description</span>
            <p className="text-sm font-sans leading-relaxed mt-1">{blog?.meta_description ?? ''}</p>
          </div>
          <div>
            <span className="text-xs font-sans text-muted-foreground uppercase tracking-widest">Target Keywords</span>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {targetKeywords.map((kw, i) => (
                <Badge key={i} variant="secondary" className="rounded-none font-sans text-xs font-normal">{kw}</Badge>
              ))}
            </div>
          </div>
          <div>
            <span className="text-xs font-sans text-muted-foreground uppercase tracking-widest">Article Structure</span>
            <div className="mt-1.5 space-y-1">
              {headers.map((h, i) => (
                <div key={i} className={cn('text-sm font-sans', h?.level === 'h2' ? 'font-medium' : 'ml-4 text-muted-foreground')}>{h?.text ?? ''}</div>
              ))}
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>

      <Separator className="bg-border" />

      {editing ? (
        <Textarea
          value={editedContent}
          onChange={(e) => setEditedContent(e.target.value)}
          className="min-h-[400px] rounded-none border-border bg-card font-sans text-sm leading-relaxed resize-none"
        />
      ) : (
        <div className="font-sans leading-relaxed">
          {renderMarkdown(editedContent || blog?.body_content || '')}
        </div>
      )}
    </div>
  )
}

function LinkedInPreview({
  post,
  editing,
  editedText,
  setEditedText,
  setEditing,
}: {
  post: LinkedInPostData
  editing: boolean
  editedText: string
  setEditedText: (v: string) => void
  setEditing: (v: boolean) => void
}) {
  const hashtags = Array.isArray(post?.hashtags) ? post.hashtags : []
  const tips = Array.isArray(post?.engagement_tips) ? post.engagement_tips : []

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-lg font-bold tracking-tight">LinkedIn Post</h2>
        <button onClick={() => setEditing(!editing)} className="text-muted-foreground hover:text-foreground transition-colors">
          <HiOutlinePencilSquare className="h-4 w-4" />
        </button>
      </div>

      <div className="border border-border bg-card p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-primary text-primary-foreground flex items-center justify-center font-serif text-sm font-bold">CF</div>
          <div>
            <p className="font-sans text-sm font-medium">ContentFlow AI</p>
            <p className="font-sans text-xs text-muted-foreground">Just now</p>
          </div>
        </div>

        {editing ? (
          <Textarea
            value={editedText}
            onChange={(e) => setEditedText(e.target.value)}
            className="min-h-[250px] rounded-none border-border bg-secondary/30 font-sans text-sm leading-relaxed resize-none"
          />
        ) : (
          <div className="font-sans text-sm leading-relaxed whitespace-pre-line">
            {editedText || post?.post_text || ''}
          </div>
        )}

        <div className="flex flex-wrap gap-1.5 mt-4">
          {hashtags.map((tag, i) => (
            <span key={i} className="text-xs font-sans text-[hsl(var(--accent))] font-medium">{tag?.startsWith('#') ? tag : `#${tag}`}</span>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3 text-xs text-muted-foreground font-sans">
        <span className="flex items-center gap-1"><HiOutlineHashtag className="h-3.5 w-3.5" />{hashtags.length} hashtags</span>
        <Separator orientation="vertical" className="h-3" />
        <span className="flex items-center gap-1"><HiOutlineDocumentText className="h-3.5 w-3.5" />{post?.character_count ?? 0} chars</span>
      </div>

      {post?.hook && (
        <div className="border border-border p-3 bg-secondary/30">
          <span className="text-xs font-sans text-muted-foreground uppercase tracking-widest">Hook</span>
          <p className="text-sm font-sans mt-1 font-medium">{post.hook}</p>
        </div>
      )}

      {post?.cta && (
        <div className="border border-border p-3 bg-secondary/30">
          <span className="text-xs font-sans text-muted-foreground uppercase tracking-widest">Call to Action</span>
          <p className="text-sm font-sans mt-1">{post.cta}</p>
        </div>
      )}

      {tips.length > 0 && (
        <div className="border border-border p-3 bg-secondary/30">
          <span className="text-xs font-sans text-muted-foreground uppercase tracking-widest">Engagement Tips</span>
          <ul className="mt-2 space-y-1.5">
            {tips.map((tip, i) => (
              <li key={i} className="text-xs font-sans text-muted-foreground flex items-start gap-2">
                <HiOutlineCheckCircle className="h-3.5 w-3.5 text-[hsl(var(--accent))] flex-shrink-0 mt-0.5" />
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function DeliveryConfigBar({
  deliveryForm,
  setDeliveryForm,
  onDeliver,
  onSaveDraft,
  loading,
}: {
  deliveryForm: { slackChannel: string; gmailRecipient: string; subjectLine: string }
  setDeliveryForm: React.Dispatch<React.SetStateAction<{ slackChannel: string; gmailRecipient: string; subjectLine: string }>>
  onDeliver: () => void
  onSaveDraft: () => void
  loading: boolean
}) {
  return (
    <div className="border border-border bg-card p-5">
      <h3 className="font-sans text-xs uppercase tracking-widest text-muted-foreground mb-4">Delivery Configuration</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div>
          <Label className="font-sans text-xs text-muted-foreground mb-1.5 block flex items-center gap-1.5">
            <HiOutlineChatBubbleLeftRight className="h-3.5 w-3.5" /> Slack Channel *
          </Label>
          <Input
            placeholder="#content-marketing"
            value={deliveryForm.slackChannel}
            onChange={(e) => setDeliveryForm(prev => ({ ...prev, slackChannel: e.target.value }))}
            className="rounded-none border-border bg-card font-sans text-sm"
          />
        </div>
        <div>
          <Label className="font-sans text-xs text-muted-foreground mb-1.5 block flex items-center gap-1.5">
            <HiOutlineEnvelope className="h-3.5 w-3.5" /> Gmail Recipient *
          </Label>
          <Input
            placeholder="email@example.com"
            type="email"
            value={deliveryForm.gmailRecipient}
            onChange={(e) => setDeliveryForm(prev => ({ ...prev, gmailRecipient: e.target.value }))}
            className="rounded-none border-border bg-card font-sans text-sm"
          />
        </div>
        <div>
          <Label className="font-sans text-xs text-muted-foreground mb-1.5 block flex items-center gap-1.5">
            <HiOutlineTag className="h-3.5 w-3.5" /> Email Subject *
          </Label>
          <Input
            placeholder="New Blog Article: ..."
            value={deliveryForm.subjectLine}
            onChange={(e) => setDeliveryForm(prev => ({ ...prev, subjectLine: e.target.value }))}
            className="rounded-none border-border bg-card font-sans text-sm"
          />
        </div>
      </div>
      <div className="flex gap-3">
        <Button
          onClick={onDeliver}
          disabled={loading || !deliveryForm.slackChannel.trim() || !deliveryForm.gmailRecipient.trim() || !deliveryForm.subjectLine.trim()}
          className="flex-1 rounded-none bg-primary text-primary-foreground hover:bg-primary/90 font-sans text-sm tracking-wide uppercase h-11"
        >
          {loading ? (
            <span className="flex items-center gap-2"><FiLoader className="animate-spin h-4 w-4" /> Delivering...</span>
          ) : (
            <span className="flex items-center gap-2"><HiOutlinePaperAirplane className="h-4 w-4" /> Approve & Deliver</span>
          )}
        </Button>
        <Button
          onClick={onSaveDraft}
          variant="outline"
          className="rounded-none border-border font-sans text-sm tracking-wide uppercase h-11"
        >
          <HiOutlineArchiveBox className="h-4 w-4 mr-2" /> Save Draft
        </Button>
      </div>
    </div>
  )
}

function HistoryView({
  history,
  onViewItem,
  onDeleteItem,
}: {
  history: HistoryItem[]
  onViewItem: (item: HistoryItem) => void
  onDeleteItem: (id: string) => void
}) {
  const [filter, setFilter] = useState<string>('all')
  const filtered = filter === 'all' ? history : history.filter(h => h.status === filter)

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl font-bold tracking-tight">Content History</h2>
        <div className="flex gap-2">
          {['all', 'Delivered', 'Draft'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn('px-3 py-1.5 text-xs font-sans uppercase tracking-widest border transition-colors', filter === f ? 'bg-primary text-primary-foreground border-primary' : 'bg-transparent text-muted-foreground border-border hover:bg-secondary')}
            >
              {f === 'all' ? 'All' : f}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-border bg-card p-12 text-center">
          <HiOutlineClock className="h-8 w-8 text-muted-foreground/40 mx-auto mb-3" />
          <p className="font-sans text-sm text-muted-foreground">
            {filter === 'all' ? 'No content generated yet. Create your first piece from the Dashboard.' : `No ${filter.toLowerCase()} content found.`}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((item) => (
            <div key={item.id} className="border border-border bg-card p-4 flex items-center gap-4 group hover:bg-secondary/30 transition-colors">
              <div className="flex-1 min-w-0">
                <p className="font-sans text-sm font-medium truncate">{item.title || 'Untitled'}</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs font-sans text-muted-foreground">{item.date}</span>
                  <Badge variant={item.status === 'Delivered' ? 'default' : 'secondary'} className="rounded-none text-xs font-sans font-normal">
                    {item.status}
                  </Badge>
                  <span className="text-xs font-sans text-muted-foreground">{item.type}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => onViewItem(item)} className="text-muted-foreground hover:text-foreground transition-colors">
                  <HiOutlineEye className="h-4 w-4" />
                </button>
                <button onClick={() => onDeleteItem(item.id)} className="text-muted-foreground hover:text-[hsl(var(--accent))] transition-colors">
                  <HiOutlineTrash className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function GenerationSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="space-y-4">
        <Skeleton className="h-8 w-3/4 rounded-none" />
        <Skeleton className="h-4 w-1/2 rounded-none" />
        <Skeleton className="h-4 w-full rounded-none" />
        <Skeleton className="h-64 w-full rounded-none" />
        <Skeleton className="h-4 w-full rounded-none" />
        <Skeleton className="h-4 w-2/3 rounded-none" />
      </div>
      <div className="space-y-4">
        <Skeleton className="h-8 w-1/2 rounded-none" />
        <Skeleton className="h-48 w-full rounded-none" />
        <Skeleton className="h-4 w-full rounded-none" />
        <Skeleton className="h-20 w-full rounded-none" />
      </div>
    </div>
  )
}

// ---------- MAIN PAGE ----------

export default function Page() {
  // -- Navigation --
  const [currentView, setCurrentView] = useState<'dashboard' | 'review' | 'history'>('dashboard')
  const [sampleMode, setSampleMode] = useState(false)

  // -- Form state --
  const [formData, setFormData] = useState({ topic: '', audience: 'Marketers', tone: 'Professional', keywords: '' })

  // -- Agent state --
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [generating, setGenerating] = useState(false)
  const [delivering, setDelivering] = useState(false)
  const [topicsLoading, setTopicsLoading] = useState(false)

  // -- Data state --
  const [suggestedTopics, setSuggestedTopics] = useState<string[]>([])
  const [contentData, setContentData] = useState<ManagerResponse | null>(null)
  const [deliveryResult, setDeliveryResult] = useState<DeliveryResponse | null>(null)

  // -- Edit state --
  const [editingBlog, setEditingBlog] = useState(false)
  const [editedBlogContent, setEditedBlogContent] = useState('')
  const [editingLinkedIn, setEditingLinkedIn] = useState(false)
  const [editedLinkedInText, setEditedLinkedInText] = useState('')

  // -- Delivery form --
  const [deliveryForm, setDeliveryForm] = useState({ slackChannel: '', gmailRecipient: 'boazmaurits', subjectLine: '' })

  // -- History --
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [historyDialogItem, setHistoryDialogItem] = useState<HistoryItem | null>(null)

  // -- Status messages --
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null)

  // -- Load history from localStorage --
  useEffect(() => {
    try {
      const stored = localStorage.getItem(HISTORY_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setHistory(parsed)
        }
      }
    } catch {
      // ignore parse errors
    }
  }, [])

  // -- Save history to localStorage --
  const saveHistory = useCallback((items: HistoryItem[]) => {
    setHistory(items)
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(items))
    } catch {
      // ignore storage errors
    }
  }, [])

  // -- Fetch trending topics --
  const fetchTopics = useCallback(async () => {
    setTopicsLoading(true)
    setActiveAgentId(TOPIC_RESEARCH_AGENT_ID)
    try {
      const result = await callAIAgent('Suggest trending content topics for digital marketing, sales technology, and B2B growth strategies in 2025', TOPIC_RESEARCH_AGENT_ID)
      if (result.success) {
        const data = result?.response?.result
        const topics = Array.isArray(data?.trending_topics) ? data.trending_topics : []
        if (topics.length > 0) {
          setSuggestedTopics(topics)
        } else {
          setSuggestedTopics(SAMPLE_TOPICS)
        }
      } else {
        setSuggestedTopics(SAMPLE_TOPICS)
      }
    } catch {
      setSuggestedTopics(SAMPLE_TOPICS)
    } finally {
      setTopicsLoading(false)
      setActiveAgentId(null)
    }
  }, [])

  // -- Fetch topics on mount --
  const hasFetchedTopics = useRef(false)
  useEffect(() => {
    if (!hasFetchedTopics.current) {
      hasFetchedTopics.current = true
      fetchTopics()
    }
  }, [fetchTopics])

  // -- Apply sample data --
  useEffect(() => {
    if (sampleMode) {
      setFormData({ topic: 'AI-powered sales automation tools and strategies for B2B teams', audience: 'Sales Teams', tone: 'Authoritative', keywords: 'AI sales, automation, B2B' })
      setContentData(SAMPLE_MANAGER_RESPONSE)
      setEditedBlogContent(SAMPLE_MANAGER_RESPONSE.blog_article?.body_content ?? '')
      setEditedLinkedInText(SAMPLE_MANAGER_RESPONSE.linkedin_post?.post_text ?? '')
      setSuggestedTopics(SAMPLE_TOPICS)
      setDeliveryForm({ slackChannel: '#content-marketing', gmailRecipient: 'boazmaurits', subjectLine: 'New Blog Article: AI-Powered Sales Automation Guide' })
    } else {
      setContentData(null)
      setEditedBlogContent('')
      setEditedLinkedInText('')
      setDeliveryResult(null)
      setStatusMessage(null)
    }
  }, [sampleMode])

  // -- Generate content --
  const handleGenerate = useCallback(async () => {
    if (!formData.topic.trim()) return

    setGenerating(true)
    setActiveAgentId(MANAGER_AGENT_ID)
    setStatusMessage({ type: 'info', text: 'Generating your content package... This may take a moment.' })
    setDeliveryResult(null)
    setCurrentView('review')

    try {
      const prompt = `Create a complete content package on the following topic:

Topic: ${formData.topic}
Target Audience: ${formData.audience}
Tone: ${formData.tone}
${formData.keywords.trim() ? `Focus Keywords: ${formData.keywords}` : ''}

Please generate:
1. Topic research with trending topics, keywords, and competitor analysis
2. A full SEO-optimized blog article
3. A LinkedIn post derived from the blog article`

      const result = await callAIAgent(prompt, MANAGER_AGENT_ID)

      if (result.success) {
        const data = result?.response?.result as ManagerResponse | undefined
        if (data) {
          setContentData(data)
          setEditedBlogContent(data?.blog_article?.body_content ?? '')
          setEditedLinkedInText(data?.linkedin_post?.post_text ?? '')
          setDeliveryForm(prev => ({
            ...prev,
            subjectLine: data?.blog_article?.title ? `New Article: ${data.blog_article.title}` : prev.subjectLine
          }))
          setStatusMessage({ type: 'success', text: 'Content package generated successfully!' })
        } else {
          setStatusMessage({ type: 'error', text: 'Received an empty response. Please try again.' })
        }
      } else {
        setStatusMessage({ type: 'error', text: result?.error ?? 'Generation failed. Please try again.' })
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: 'An unexpected error occurred. Please try again.' })
    } finally {
      setGenerating(false)
      setActiveAgentId(null)
    }
  }, [formData])

  // -- Deliver content --
  const handleDeliver = useCallback(async () => {
    if (!deliveryForm.slackChannel.trim() || !deliveryForm.gmailRecipient.trim() || !deliveryForm.subjectLine.trim()) return

    setDelivering(true)
    setActiveAgentId(DELIVERY_AGENT_ID)
    setStatusMessage({ type: 'info', text: 'Delivering content to Slack and Gmail...' })

    const blogContent = editedBlogContent || contentData?.blog_article?.body_content || ''
    const linkedinText = editedLinkedInText || contentData?.linkedin_post?.post_text || ''

    const deliveryMessage = `Please deliver the following content:

GMAIL DELIVERY:
- Recipient: ${deliveryForm.gmailRecipient}
- Subject: ${deliveryForm.subjectLine}
- Body: ${blogContent}

SLACK DELIVERY:
- Channel: ${deliveryForm.slackChannel}
- Message: ${linkedinText}`

    try {
      const result = await callAIAgent(deliveryMessage, DELIVERY_AGENT_ID)

      if (result.success) {
        const data = result?.response?.result as DeliveryResponse | undefined
        setDeliveryResult(data ?? null)
        setStatusMessage({ type: 'success', text: 'Content delivered successfully!' })

        // Save to history as delivered
        const newItem: HistoryItem = {
          id: generateId(),
          title: contentData?.blog_article?.title ?? 'Untitled',
          type: 'Blog + LinkedIn',
          date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
          status: 'Delivered',
          blogContent: contentData?.blog_article,
          linkedinContent: contentData?.linkedin_post,
          seoMetadata: contentData?.topic_research,
          brief: formData.topic,
        }
        saveHistory([newItem, ...history])
      } else {
        setStatusMessage({ type: 'error', text: result?.error ?? 'Delivery failed. Please try again.' })
      }
    } catch {
      setStatusMessage({ type: 'error', text: 'An unexpected error occurred during delivery.' })
    } finally {
      setDelivering(false)
      setActiveAgentId(null)
    }
  }, [deliveryForm, editedBlogContent, editedLinkedInText, contentData, formData.topic, history, saveHistory])

  // -- Save draft --
  const handleSaveDraft = useCallback(() => {
    const newItem: HistoryItem = {
      id: generateId(),
      title: contentData?.blog_article?.title ?? 'Untitled Draft',
      type: 'Blog + LinkedIn',
      date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
      status: 'Draft',
      blogContent: {
        ...contentData?.blog_article,
        body_content: editedBlogContent || contentData?.blog_article?.body_content,
      },
      linkedinContent: {
        ...contentData?.linkedin_post,
        post_text: editedLinkedInText || contentData?.linkedin_post?.post_text,
      },
      seoMetadata: contentData?.topic_research,
      brief: formData.topic,
    }
    saveHistory([newItem, ...history])
    setStatusMessage({ type: 'success', text: 'Draft saved to history.' })
  }, [contentData, editedBlogContent, editedLinkedInText, formData.topic, history, saveHistory])

  // -- Delete history item --
  const handleDeleteHistoryItem = useCallback((id: string) => {
    saveHistory(history.filter(item => item.id !== id))
  }, [history, saveHistory])

  // -- Topic selection --
  const handleTopicSelect = useCallback((topic: string) => {
    setFormData(prev => ({ ...prev, topic }))
  }, [])

  // -- Recent history for dashboard --
  const recentHistory = history.slice(0, 3)

  // -- Research data display --
  const topicResearch = contentData?.topic_research
  const trendingTopicsData = Array.isArray(topicResearch?.trending_topics) ? topicResearch.trending_topics : []
  const primaryKeywords = Array.isArray(topicResearch?.primary_keywords) ? topicResearch.primary_keywords : []
  const secondaryKeywords = Array.isArray(topicResearch?.secondary_keywords) ? topicResearch.secondary_keywords : []
  const competitorGaps = Array.isArray(topicResearch?.competitor_gaps) ? topicResearch.competitor_gaps : []

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-background text-foreground font-sans">
        <div className="flex min-h-screen">
          {/* -- SIDEBAR -- */}
          <aside className="w-56 border-r border-border bg-card flex-shrink-0 flex flex-col">
            <div className="p-5 border-b border-border">
              <div className="flex items-center gap-2">
                <HiOutlineDocumentText className="h-5 w-5 text-[hsl(var(--accent))]" />
                <h1 className="font-serif text-lg font-bold tracking-tight">ContentFlow</h1>
              </div>
              <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-muted-foreground mt-0.5">Sales & Marketing Engine</p>
            </div>

            <nav className="flex-1 p-3 space-y-1">
              <button
                onClick={() => { setCurrentView('dashboard'); setStatusMessage(null); setDeliveryResult(null) }}
                className={cn('w-full text-left px-3 py-2.5 text-sm font-sans flex items-center gap-2.5 transition-colors', currentView === 'dashboard' ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-secondary')}
              >
                <HiOutlineSparkles className="h-4 w-4" /> Dashboard
              </button>
              <button
                onClick={() => { if (contentData || sampleMode) { setCurrentView('review'); setStatusMessage(null) } }}
                className={cn('w-full text-left px-3 py-2.5 text-sm font-sans flex items-center gap-2.5 transition-colors', currentView === 'review' ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-secondary', !contentData && !sampleMode && 'opacity-40 cursor-not-allowed')}
              >
                <HiOutlineEye className="h-4 w-4" /> Review & Deliver
              </button>
              <button
                onClick={() => { setCurrentView('history'); setStatusMessage(null) }}
                className={cn('w-full text-left px-3 py-2.5 text-sm font-sans flex items-center gap-2.5 transition-colors', currentView === 'history' ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-secondary')}
              >
                <HiOutlineClock className="h-4 w-4" /> Content History
              </button>
            </nav>

            <div className="p-3 border-t border-border">
              <AgentStatusBar activeAgentId={activeAgentId} />
            </div>
          </aside>

          {/* -- MAIN CONTENT -- */}
          <main className="flex-1 overflow-hidden">
            {/* -- TOP BAR -- */}
            <header className="border-b border-border bg-card px-6 py-3 flex items-center justify-between">
              <div>
                <h2 className="font-serif text-lg font-bold tracking-tight">
                  {currentView === 'dashboard' && 'Dashboard'}
                  {currentView === 'review' && 'Content Review & Delivery'}
                  {currentView === 'history' && 'Content History'}
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <Label className="text-xs font-sans text-muted-foreground">Sample Data</Label>
                <Switch checked={sampleMode} onCheckedChange={setSampleMode} />
              </div>
            </header>

            {/* -- STATUS MESSAGE -- */}
            {statusMessage && (
              <div className={cn('px-6 py-3 border-b border-border text-sm font-sans flex items-center gap-2', statusMessage.type === 'success' && 'bg-green-50 text-green-800 border-green-200', statusMessage.type === 'error' && 'bg-red-50 text-red-800 border-red-200', statusMessage.type === 'info' && 'bg-blue-50 text-blue-800 border-blue-200')}>
                {statusMessage.type === 'success' && <HiOutlineCheckCircle className="h-4 w-4 flex-shrink-0" />}
                {statusMessage.type === 'error' && <HiOutlineXCircle className="h-4 w-4 flex-shrink-0" />}
                {statusMessage.type === 'info' && <FiLoader className="h-4 w-4 flex-shrink-0 animate-spin" />}
                <span>{statusMessage.text}</span>
                {statusMessage.type === 'error' && (
                  <button onClick={() => { if (currentView === 'review' && !contentData) handleGenerate(); }} className="ml-auto text-xs underline font-medium">Retry</button>
                )}
                <button onClick={() => setStatusMessage(null)} className="ml-2 text-current opacity-60 hover:opacity-100">
                  <HiOutlineXCircle className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <ScrollArea className="h-[calc(100vh-57px)]">
              <div className="p-6">
                {/* ============ DASHBOARD VIEW ============ */}
                {currentView === 'dashboard' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                      {/* -- Left: Content Brief Form (60%) -- */}
                      <div className="lg:col-span-3">
                        <div className="border border-border bg-card p-6">
                          <h3 className="font-serif text-base font-bold tracking-tight mb-5">Content Brief</h3>
                          <ContentBriefForm
                            formData={formData}
                            setFormData={setFormData}
                            onGenerate={handleGenerate}
                            loading={generating}
                          />
                        </div>
                      </div>

                      {/* -- Right: Trending Topics (40%) -- */}
                      <div className="lg:col-span-2">
                        <div className="border border-border bg-card p-6">
                          <TopicSuggestionPanel
                            topics={sampleMode ? SAMPLE_TOPICS : suggestedTopics}
                            loading={topicsLoading}
                            onRefresh={fetchTopics}
                            onSelect={handleTopicSelect}
                          />
                        </div>
                      </div>
                    </div>

                    {/* -- Bottom: Recent History -- */}
                    <div className="border border-border bg-card p-6">
                      <h3 className="font-sans text-xs uppercase tracking-widest text-muted-foreground mb-4">Recent Content</h3>
                      {recentHistory.length === 0 ? (
                        <div className="text-center py-8">
                          <HiOutlineDocumentText className="h-6 w-6 text-muted-foreground/30 mx-auto mb-2" />
                          <p className="text-sm text-muted-foreground font-sans">Enter a topic or pick a suggestion above to get started.</p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {recentHistory.map((item) => (
                            <div key={item.id} className="flex items-center gap-3 py-2 px-3 border border-border hover:bg-secondary/30 transition-colors cursor-pointer" onClick={() => { setHistoryDialogItem(item) }}>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-sans font-medium truncate">{item.title}</p>
                                <span className="text-xs text-muted-foreground font-sans">{item.date}</span>
                              </div>
                              <Badge variant={item.status === 'Delivered' ? 'default' : 'secondary'} className="rounded-none text-xs font-normal font-sans">{item.status}</Badge>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* ============ REVIEW & DELIVERY VIEW ============ */}
                {currentView === 'review' && (
                  <div className="space-y-6">
                    {generating ? (
                      <div className="space-y-6">
                        <div className="border border-border bg-card p-6 text-center">
                          <FiLoader className="h-6 w-6 animate-spin mx-auto mb-3 text-[hsl(var(--accent))]" />
                          <p className="font-sans text-sm text-muted-foreground">Generating your content package...</p>
                          <p className="font-sans text-xs text-muted-foreground mt-1">Our AI agents are researching, writing, and optimizing.</p>
                        </div>
                        <GenerationSkeleton />
                      </div>
                    ) : contentData ? (
                      <>
                        {/* -- Topic Research Summary -- */}
                        {topicResearch && (
                          <Collapsible defaultOpen={false}>
                            <div className="border border-border bg-card">
                              <CollapsibleTrigger className="w-full px-6 py-4 flex items-center justify-between text-left">
                                <div className="flex items-center gap-2">
                                  <HiOutlineMagnifyingGlass className="h-4 w-4 text-[hsl(var(--accent))]" />
                                  <span className="font-sans text-xs uppercase tracking-widest text-muted-foreground">Topic Research Insights</span>
                                </div>
                                <HiOutlineChevronDown className="h-4 w-4 text-muted-foreground" />
                              </CollapsibleTrigger>
                              <CollapsibleContent>
                                <div className="px-6 pb-5 space-y-4">
                                  <Separator className="bg-border" />

                                  {topicResearch?.trend_summary && (
                                    <div>
                                      <span className="text-xs font-sans text-muted-foreground uppercase tracking-widest">Trend Summary</span>
                                      <p className="text-sm font-sans leading-relaxed mt-1">{topicResearch.trend_summary}</p>
                                    </div>
                                  )}

                                  {topicResearch?.content_angle && (
                                    <div>
                                      <span className="text-xs font-sans text-muted-foreground uppercase tracking-widest">Content Angle</span>
                                      <p className="text-sm font-sans leading-relaxed mt-1 font-medium">{topicResearch.content_angle}</p>
                                    </div>
                                  )}

                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {primaryKeywords.length > 0 && (
                                      <div>
                                        <span className="text-xs font-sans text-muted-foreground uppercase tracking-widest">Primary Keywords</span>
                                        <div className="mt-2 space-y-1.5">
                                          {primaryKeywords.map((kw, i) => (
                                            <div key={i} className="flex items-center justify-between text-sm font-sans">
                                              <span>{kw?.keyword ?? ''}</span>
                                              <span className="text-xs text-muted-foreground">{kw?.search_volume ?? ''}</span>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}

                                    {secondaryKeywords.length > 0 && (
                                      <div>
                                        <span className="text-xs font-sans text-muted-foreground uppercase tracking-widest">Secondary Keywords</span>
                                        <div className="flex flex-wrap gap-1.5 mt-2">
                                          {secondaryKeywords.map((kw, i) => (
                                            <Badge key={i} variant="secondary" className="rounded-none text-xs font-normal font-sans">{kw}</Badge>
                                          ))}
                                        </div>
                                      </div>
                                    )}

                                    {competitorGaps.length > 0 && (
                                      <div>
                                        <span className="text-xs font-sans text-muted-foreground uppercase tracking-widest">Competitor Gaps</span>
                                        <ul className="mt-2 space-y-1">
                                          {competitorGaps.map((gap, i) => (
                                            <li key={i} className="text-xs font-sans text-muted-foreground flex items-start gap-1.5">
                                              <HiOutlineBolt className="h-3 w-3 text-[hsl(var(--accent))] mt-0.5 flex-shrink-0" />
                                              {gap}
                                            </li>
                                          ))}
                                        </ul>
                                      </div>
                                    )}
                                  </div>

                                  {trendingTopicsData.length > 0 && (
                                    <div>
                                      <span className="text-xs font-sans text-muted-foreground uppercase tracking-widest">Related Trending Topics</span>
                                      <div className="flex flex-wrap gap-1.5 mt-2">
                                        {trendingTopicsData.map((t, i) => (
                                          <Badge key={i} variant="outline" className="rounded-none text-xs font-normal font-sans">{t}</Badge>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </CollapsibleContent>
                            </div>
                          </Collapsible>
                        )}

                        {/* -- Blog + LinkedIn Side-by-Side -- */}
                        <div className="grid grid-cols-1 lg:grid-cols-11 gap-6">
                          {/* -- Blog Article (55%) -- */}
                          <div className="lg:col-span-6 border border-border bg-card p-6">
                            <BlogPreview
                              blog={contentData?.blog_article ?? {}}
                              editing={editingBlog}
                              editedContent={editedBlogContent}
                              setEditedContent={setEditedBlogContent}
                              setEditing={setEditingBlog}
                            />
                          </div>

                          {/* -- LinkedIn Post (45%) -- */}
                          <div className="lg:col-span-5 border border-border bg-card p-6">
                            <LinkedInPreview
                              post={contentData?.linkedin_post ?? {}}
                              editing={editingLinkedIn}
                              editedText={editedLinkedInText}
                              setEditedText={setEditedLinkedInText}
                              setEditing={setEditingLinkedIn}
                            />
                          </div>
                        </div>

                        {/* -- Delivery Config -- */}
                        <DeliveryConfigBar
                          deliveryForm={deliveryForm}
                          setDeliveryForm={setDeliveryForm}
                          onDeliver={handleDeliver}
                          onSaveDraft={handleSaveDraft}
                          loading={delivering}
                        />

                        {/* -- Delivery Result -- */}
                        {deliveryResult && (
                          <div className="border border-border bg-card p-5">
                            <h3 className="font-sans text-xs uppercase tracking-widest text-muted-foreground mb-3">Delivery Status</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="flex items-center gap-3">
                                <HiOutlineEnvelope className="h-5 w-5 text-muted-foreground" />
                                <div>
                                  <p className="text-sm font-sans font-medium">Gmail: {deliveryResult?.gmail_status ?? 'Unknown'}</p>
                                  <p className="text-xs font-sans text-muted-foreground">To: {deliveryResult?.gmail_recipient ?? deliveryForm.gmailRecipient}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <HiOutlineChatBubbleLeftRight className="h-5 w-5 text-muted-foreground" />
                                <div>
                                  <p className="text-sm font-sans font-medium">Slack: {deliveryResult?.slack_status ?? 'Unknown'}</p>
                                  <p className="text-xs font-sans text-muted-foreground">Channel: {deliveryResult?.slack_channel ?? deliveryForm.slackChannel}</p>
                                </div>
                              </div>
                            </div>
                            {deliveryResult?.delivery_timestamp && (
                              <p className="text-xs font-sans text-muted-foreground mt-3">Delivered at: {deliveryResult.delivery_timestamp}</p>
                            )}
                            {deliveryResult?.error_details && deliveryResult.error_details !== 'null' && deliveryResult.error_details !== '' && (
                              <p className="text-xs font-sans text-[hsl(var(--accent))] mt-2">Error: {deliveryResult.error_details}</p>
                            )}
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="border border-border bg-card p-12 text-center">
                        <HiOutlineDocumentText className="h-8 w-8 text-muted-foreground/30 mx-auto mb-3" />
                        <p className="font-sans text-sm text-muted-foreground">No content generated yet. Go to Dashboard to create content.</p>
                        <Button onClick={() => setCurrentView('dashboard')} variant="outline" className="rounded-none mt-4 font-sans text-sm">
                          Go to Dashboard
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {/* ============ HISTORY VIEW ============ */}
                {currentView === 'history' && (
                  <HistoryView
                    history={history}
                    onViewItem={(item) => setHistoryDialogItem(item)}
                    onDeleteItem={handleDeleteHistoryItem}
                  />
                )}
              </div>
            </ScrollArea>
          </main>
        </div>

        {/* -- History Detail Dialog -- */}
        <Dialog open={!!historyDialogItem} onOpenChange={(open) => { if (!open) setHistoryDialogItem(null) }}>
          <DialogContent className="max-w-3xl rounded-none max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-serif text-lg">{historyDialogItem?.title ?? 'Content Details'}</DialogTitle>
              <DialogDescription className="font-sans text-xs text-muted-foreground">
                {historyDialogItem?.date} | {historyDialogItem?.status} | {historyDialogItem?.type}
              </DialogDescription>
            </DialogHeader>

            {historyDialogItem && (
              <Tabs defaultValue="blog" className="mt-3">
                <TabsList className="rounded-none w-full">
                  <TabsTrigger value="blog" className="rounded-none flex-1 font-sans text-xs uppercase tracking-widest">Blog Article</TabsTrigger>
                  <TabsTrigger value="linkedin" className="rounded-none flex-1 font-sans text-xs uppercase tracking-widest">LinkedIn Post</TabsTrigger>
                  <TabsTrigger value="research" className="rounded-none flex-1 font-sans text-xs uppercase tracking-widest">Research</TabsTrigger>
                </TabsList>

                <TabsContent value="blog" className="mt-4">
                  {historyDialogItem?.blogContent ? (
                    <div className="space-y-3">
                      <h3 className="font-serif text-base font-bold">{historyDialogItem.blogContent?.title ?? ''}</h3>
                      {historyDialogItem.blogContent?.meta_description && (
                        <p className="text-xs font-sans text-muted-foreground italic">{historyDialogItem.blogContent.meta_description}</p>
                      )}
                      <div className="flex items-center gap-3 text-xs text-muted-foreground font-sans">
                        <span>{historyDialogItem.blogContent?.word_count ?? 0} words</span>
                        <span>{historyDialogItem.blogContent?.readability_score ?? ''}</span>
                      </div>
                      <Separator />
                      <div className="font-sans leading-relaxed">
                        {renderMarkdown(historyDialogItem.blogContent?.body_content ?? '')}
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No blog content available.</p>
                  )}
                </TabsContent>

                <TabsContent value="linkedin" className="mt-4">
                  {historyDialogItem?.linkedinContent ? (
                    <div className="space-y-3">
                      <div className="border border-border p-4 bg-secondary/20">
                        <p className="font-sans text-sm leading-relaxed whitespace-pre-line">{historyDialogItem.linkedinContent?.post_text ?? ''}</p>
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {Array.isArray(historyDialogItem.linkedinContent?.hashtags) && historyDialogItem.linkedinContent.hashtags.map((tag, i) => (
                            <span key={i} className="text-xs font-sans text-[hsl(var(--accent))] font-medium">{tag}</span>
                          ))}
                        </div>
                      </div>
                      {historyDialogItem.linkedinContent?.hook && (
                        <div>
                          <span className="text-xs text-muted-foreground uppercase tracking-widest font-sans">Hook</span>
                          <p className="text-sm font-sans mt-1">{historyDialogItem.linkedinContent.hook}</p>
                        </div>
                      )}
                      {historyDialogItem.linkedinContent?.cta && (
                        <div>
                          <span className="text-xs text-muted-foreground uppercase tracking-widest font-sans">CTA</span>
                          <p className="text-sm font-sans mt-1">{historyDialogItem.linkedinContent.cta}</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No LinkedIn content available.</p>
                  )}
                </TabsContent>

                <TabsContent value="research" className="mt-4">
                  {historyDialogItem?.seoMetadata ? (
                    <div className="space-y-3">
                      {historyDialogItem.seoMetadata?.trend_summary && (
                        <div>
                          <span className="text-xs text-muted-foreground uppercase tracking-widest font-sans">Trend Summary</span>
                          <p className="text-sm font-sans leading-relaxed mt-1">{historyDialogItem.seoMetadata.trend_summary}</p>
                        </div>
                      )}
                      {historyDialogItem.seoMetadata?.content_angle && (
                        <div>
                          <span className="text-xs text-muted-foreground uppercase tracking-widest font-sans">Content Angle</span>
                          <p className="text-sm font-sans mt-1">{historyDialogItem.seoMetadata.content_angle}</p>
                        </div>
                      )}
                      {Array.isArray(historyDialogItem.seoMetadata?.primary_keywords) && historyDialogItem.seoMetadata.primary_keywords.length > 0 && (
                        <div>
                          <span className="text-xs text-muted-foreground uppercase tracking-widest font-sans">Keywords</span>
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {historyDialogItem.seoMetadata.primary_keywords.map((kw, i) => (
                              <Badge key={i} variant="secondary" className="rounded-none text-xs font-normal font-sans">{kw?.keyword ?? ''} ({kw?.search_volume ?? ''})</Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      {Array.isArray(historyDialogItem.seoMetadata?.competitor_gaps) && historyDialogItem.seoMetadata.competitor_gaps.length > 0 && (
                        <div>
                          <span className="text-xs text-muted-foreground uppercase tracking-widest font-sans">Competitor Gaps</span>
                          <ul className="mt-2 space-y-1">
                            {historyDialogItem.seoMetadata.competitor_gaps.map((gap, i) => (
                              <li key={i} className="text-sm font-sans flex items-start gap-2">
                                <HiOutlineBolt className="h-3.5 w-3.5 text-[hsl(var(--accent))] mt-0.5 flex-shrink-0" />{gap}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No research data available.</p>
                  )}
                </TabsContent>
              </Tabs>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </ErrorBoundary>
  )
}
