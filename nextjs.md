# Next.js AI Developer Guide

## Table of Contents
1. [Introduction to Next.js](#introduction-to-nextjs)
2. [Next.js 16 Key Features](#nextjs-16-key-features)
3. [File Structure & Conventions](#file-structure--conventions)
4. [Server vs Client Components](#server-vs-client-components)
5. [Data Fetching & Caching](#data-fetching--caching)
6. [Routing & Navigation](#routing--navigation)
7. [API Routes & Server Actions](#api-routes--server-actions)
8. [AI Integration Patterns](#ai-integration-patterns)
9. [Performance Optimization](#performance-optimization)
10. [Best Practices](#best-practices)

---

## Introduction to Next.js

Next.js is a React framework for building full-stack web applications with hybrid rendering, file-based routing, and built-in optimizations. It provides powerful features like server components, streaming, and caching that make it ideal for AI-powered applications.

Key concepts to understand:
- **File-based routing** via the `app/` directory
- **Server Components** (default, run on the server)
- **Client Components** (opt-in with `"use client"`)
- **Hybrid rendering** allowing SSR, SSG, and CSR per route
- **Streaming and Suspense** for improved UX

---

## Next.js 16 Key Features

### Turbopack by Default
Starting with Next.js 16, Turbopack is stable and used by default:
```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build"
  }
}
```

Configuration changes:
```ts
// Before Next.js 16
const nextConfig = {
  experimental: {
    turbopack: {}
  }
}

// After Next.js 16
const nextConfig = {
  turbopack: {}
}
```

### Cache Components
Cache Components provide fine-grained control over caching and rendering:
```ts
const nextConfig = {
  cacheComponents: true,
}
```

Three key tools for controlling rendering:
1. **Suspense boundaries** for dynamic content
2. **'use cache' directive** for cached content
3. **Activity component** for state preservation during navigation

Example with Cache Components:
```tsx
import { Suspense } from 'react'

export default function Page() {
  return (
    <>
      <h1>This will be pre-rendered</h1>
      <Suspense fallback={<Skeleton />}>
        <DynamicContent />
      </Suspense>
    </>
  )
}

async function DynamicContent() {
  'use cache'
  // This will be cached and included in the initial shell
  const res = await fetch('http://api.cms.com/posts')
  const { posts } = await res.json()
  return <div>{posts.map(post => <p key={post.id}>{post.title}</p>)}</div>
}
```

### React Compiler Support
Built-in support for React Compiler to automatically memoize components:
```ts
const nextConfig = {
  reactCompiler: true,
}
```

### Async Request APIs
All request APIs are now asynchronous in Next.js 16:
```tsx
import { cookies } from 'next/headers'

export default async function Page() {
  const cookieStore = await cookies() // Async access required
  const theme = cookieStore.get('theme')
  return <div>Theme: {theme?.value}</div>
}

// For params and searchParams:
export default async function BlogPage(props: PageProps<'/blog/[slug]'>) {
  const { slug } = await props.params // params now requires await
  const query = await props.searchParams // searchParams now requires await
  return <h1>Blog Post: {slug}</h1>
}
```

### Enhanced Caching APIs
New caching functions available:
- `cacheLife`: Set cache lifetime with presets ('seconds', 'minutes', 'hours', 'days', 'weeks', 'max')
- `updateTag`: Update cached data on-demand for read-your-own-writes scenarios
- `refresh`: Refresh client router from Server Actions

Example:
```tsx
import { cacheLife, cacheTag } from 'next/cache'

export default async function BlogPost() {
  'use cache'
  cacheLife('days') // Blog posts updated daily
  const post = await fetchBlogPost()
  return <article>{post.content}</article>
}

// Server Action with updateTag
'use server'
import { updateTag } from 'next/cache'

export async function createPost(formData: FormData) {
  const title = formData.get('title')
  const content = formData.get('content')

  const post = await db.post.create({
    data: { title, content },
  })

  // Expire cache and refresh immediately
  updateTag(`post-${post.id}`)
}
```

### Proxy Replaces Middleware
`middleware.ts` is now `proxy.ts`:
```ts
// proxy.ts
export function proxy(request: Request) {
  return NextResponse.redirect(new URL('/home', request.url))
}

export const config = {
  matcher: '/about/:path*',
}
```

---

## File Structure & Conventions

### Core Directory Structure
```
my-next-app/
├── app/                    # App Router (required)
│   ├── layout.tsx          # Root layout (required)
│   ├── page.tsx            # Homepage (required)
│   ├── globals.css         # Global styles
│   └── [route]/            # Dynamic routes
│       ├── page.tsx        # Page component
│       ├── layout.tsx      # Route-specific layout
│       └── loading.tsx     # Loading UI
├── public/                 # Static assets
├── components/             # Reusable components
├── lib/                    # Utilities and business logic
└── next.config.ts          # Next.js configuration
```

### File Conventions
- `page.tsx` - Defines a route and renders UI
- `layout.tsx` - Shared UI for nested routes
- `loading.tsx` - Loading UI for Suspense boundaries
- `error.tsx` - Error UI with error recovery
- `not-found.tsx` - Custom 404 page
- `route.ts` - API endpoints
- `default.tsx` - Required for parallel routes in Next.js 16

### Parallel Route Requirements
In Next.js 16, all parallel route slots require explicit `default.js` files:
```tsx
import { notFound } from 'next/navigation'

export default function Default() {
  notFound()
}
```

---

## Server vs Client Components

### Server Components (Default)
- Run only on the server, code never sent to browser
- Can directly access databases, APIs, and environment variables
- Zero client-side JavaScript, faster page loads
- Use for data fetching, rendering, and secure operations

```tsx
// app/page.tsx (Server Component)
import { getPosts } from './lib/posts'

export default async function HomePage() {
  const posts = await getPosts() // Direct server access

  return (
    <main>
      <h1>Latest Posts</h1>
      <ul>
        {posts.map(post => (
          <li key={post.id}>{post.title}</li>
        ))}
      </ul>
    </main>
  )
}
```

### Client Components (Opt-in)
- Run in the browser, marked with `"use client"`
- Support interactivity, React hooks, and browser APIs
- Add to bundle size, use sparingly

```tsx
// app/components/Counter.tsx (Client Component)
"use client"

import { useState } from 'react'

export default function Counter() {
  const [count, setCount] = useState(0)

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>Increment</button>
    </div>
  )
}
```

### Best Practices
- Default to Server Components
- Use Client Components only for interactivity
- Push Client Components as deep as possible in the tree
- Server Components can accept Client Components as children

---

## Data Fetching & Caching

### Data Fetching Patterns
Next.js 16 supports multiple caching strategies:

#### Static Caching (default)
```tsx
async function getData() {
  'use cache' // Cache for the lifetime of the server process
  const res = await fetch('https://api.example.com/data', {
    cache: 'force-cache' // Caches indefinitely
  })
  return res.json()
}
```

#### Time-based Revalidation
```tsx
async function getData() {
  'use cache'
  cacheLife('hours') // Cache for hours
  const res = await fetch('https://api.example.com/data', {
    next: { revalidate: 3600 } // Revalidate every hour
  })
  return res.json()
}
```

#### Dynamic (No Caching)
```tsx
async function getData() {
  const res = await fetch('https://api.example.com/data', {
    cache: 'no-store' // Fetch fresh on every request
  })
  return res.json()
}
```

### Streaming with Suspense
Improve user experience with streaming:
```tsx
// app/page.tsx
import { Suspense } from 'react'
import PostFeed from './components/PostFeed'
import Weather from './components/Weather'
import PostSkeleton from './components/PostSkeleton'

export default function Page() {
  return (
    <main>
      <h1>Dashboard</h1>
      <Weather /> {/* Fast content */}
      <Suspense fallback={<PostSkeleton />}>
        <PostFeed /> {/* Slow content */}
      </Suspense>
    </main>
  )
}
```

### Cache Tags and Revalidation
```tsx
// Tagging cached data
async function getBlogPosts() {
  'use cache'
  cacheTag('blog-posts')
  const posts = await db.posts.findMany()
  return posts
}

// Server Action to revalidate
'use server'
import { revalidateTag } from 'next/cache'

export async function updateBlogPost(postId: string) {
  await db.post.update({
    where: { id: postId },
    data: { /* updated data */ }
  })
  revalidateTag('blog-posts')
}
```

---

## Routing & Navigation

### File-based Routing
```
app/page.tsx → /
app/about/page.tsx → /about
app/blog/[slug]/page.tsx → /blog/[slug]
app/(admin)/dashboard/page.tsx → /dashboard (group)
```

### Dynamic Routes
```tsx
// app/blog/[slug]/page.tsx
export default async function BlogPostPage({ 
  params 
}: { 
  params: Promise<{ slug: string }> 
}) {
  const { slug } = await params // params is now a Promise in Next.js 16
  const post = await getPostBySlug(slug)

  return <div>{post.content}</div>
}
```

### Linking
```tsx
import Link from 'next/link'

export default function Navigation() {
  return (
    <nav>
      <Link href="/">Home</Link>
      <Link href="/about">About</Link>
      <Link href="/blog/first-post">First Post</Link>
    </nav>
  )
}
```

### Typed Routes (Next.js 16)
Enable type-safe routing:
```ts
// next.config.ts
const nextConfig = {
  typedRoutes: true,
}
```

---

## API Routes & Server Actions

### Route Handlers (API Routes)
```tsx
// app/api/hello/route.ts
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const name = searchParams.get('name')

  return NextResponse.json({
    message: `Hello, ${name || 'World'}!`
  })
}

export async function POST(request: Request) {
  const body = await request.json()
  return NextResponse.json({ message: 'Data received', body })
}
```

### Server Actions
Secure server-side code execution from components:
```tsx
// app/components/AddTaskForm.tsx
"use client"

import { useState } from 'react'

export default function AddTaskForm() {
  const [error, setError] = useState<string | null>(null)

  async function addTask(formData: FormData) {
    "use server" // Server Action directive
    
    const task = formData.get('task') as string
    try {
      if (task) {
        await db.tasks.create({ data: { text: task } })
        // Revalidate path to show new task
        revalidatePath('/tasks')
      }
    } catch (err) {
      setError('Failed to add task')
    }
  }

  return (
    <form action={addTask}>
      <input type="text" name="task" placeholder="Add a new task" />
      <button type="submit">Add</button>
      {error && <p>{error}</p>}
    </form>
  )
}
```

---

## AI Integration Patterns

### Using Vercel AI SDK
Install the SDK:
```bash
npm install ai
```

### Streaming AI Responses
For real-time AI experiences, use streaming responses:

```tsx
// app/api/chat/route.ts (Server Component)
import { OpenAIStream, StreamingTextResponse } from 'ai'
import { OpenAI } from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export const runtime = 'edge'

export async function POST(req: Request) {
  const { messages } = await req.json()

  const response = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    stream: true,
    messages: messages,
  })

  const stream = OpenAIStream(response)
  return new StreamingTextResponse(stream)
}
```

### Advanced Streaming with Custom Transformers
For more control over the streaming response:

```tsx
// app/api/transform-stream/route.ts
import { StreamingTextResponse, experimental_StreamData, streamText } from 'ai'
import { createOpenAI } from '@ai-sdk/openai'

const openai = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(req: Request) {
  const { prompt } = await req.json()

  const result = await streamText({
    model: openai('gpt-4'),
    prompt,
    onToken(token) {
      // Called for each token
      console.log(token)
    },
    onFinish() {
      // Called when streaming is complete
    }
  })

  return new StreamingTextResponse(result.textStream)
}
```

### AI Chat Interface
```tsx
// app/chat/page.tsx (Client Component)
"use client"

import { useChat } from 'ai/react'

export default function Chat() {
  const { messages, input, handleInputChange, handleSubmit } = useChat({
    api: '/api/chat',
  })

  return (
    <div className="flex flex-col w-full max-w-md mx-auto">
      <div className="flex-1 overflow-y-auto">
        {messages.map(m => (
          <div key={m.id} className={`whitespace-pre-wrap ${m.role === 'user' ? 'bg-blue-100' : 'bg-gray-100'} p-4 my-2`}>
            <strong>{m.role === 'user' ? 'You: ' : 'AI: '}</strong>
            {m.content}
          </div>
        ))}
      </div>
      <form onSubmit={handleSubmit} className="flex border-t border-gray-300 p-4">
        <input
          className="flex-1 border border-gray-300 rounded-l px-4 py-2"
          value={input}
          placeholder="Say something..."
          onChange={handleInputChange}
        />
        <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded-r">
          Send
        </button>
      </form>
    </div>
  )
}
```

### Multi-modal AI Integration
For image and text processing:

```tsx
// app/api/vision/route.ts
import { createOpenAI } from '@ai-sdk/openai'
import { streamText, convertToCoreMessages } from 'ai'

const openai = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(req: Request) {
  const { messages } = await req.json()

  const result = await streamText({
    model: openai('gpt-4-vision-preview'),
    messages: convertToCoreMessages(messages),
  })

  return new StreamingTextResponse(result.textStream)
}
```

### Cache AI Responses
Optimize expensive AI operations with intelligent caching:

```tsx
// Cache expensive AI operations
async function getAISummary(text: string) {
  'use cache'
  cacheLife('hours') // Cache for hours
  cacheTag('ai-summaries')

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  const response = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: [{ role: 'user', content: `Summarize: ${text}` }]
  })

  return response.choices[0].message.content
}

// For personalized AI responses with private caching
async function getPersonalizedRecommendation(userId: string, items: string[]) {
  'use cache: private' // Enables runtime prefetching of personalized content
  const cookieStore = await cookies()
  const userToken = cookieStore.get('auth_token')?.value

  // Fetch personalized recommendations based on user context
  const response = await fetch('/api/recommendations', {
    headers: {
      'Authorization': `Bearer ${userToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ userId, items })
  })

  return response.json()
}
```

### AI Data Processing with Server Actions
```tsx
// Server Action for AI processing
'use server'

import { updateTag } from 'next/cache'

export async function processDocument(formData: FormData) {
  'use server'

  const file = formData.get('document') as File
  const buffer = await file.arrayBuffer()

  // Process with AI
  const analysis = await analyzeDocumentWithAI(buffer)

  // Store results
  await db.documentAnalysis.create({
    data: {
      documentId: file.name,
      analysis
    }
  })

  // Update cache tags
  updateTag('document-analyses')

  return { success: true, analysis }
}

// Server Action for real-time AI updates
'use server'
import { updateTag, refresh } from 'next/cache'

export async function generateContent(prompt: string) {
  'use server'

  const aiResponse = await generateWithAI(prompt)

  // Update related cache tags
  updateTag('generated-content')
  updateTag(`content-${prompt.substring(0, 10)}`)

  // Refresh client UI for immediate feedback
  refresh()

  return aiResponse
}
```

### AI Agent Integration
For more complex AI agent workflows:

```tsx
// app/api/agent/route.ts
import { streamText, tool } from 'ai'
import { z } from 'zod'
import { createOpenAI } from '@ai-sdk/openai'

const openai = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(req: Request) {
  const { prompt } = await req.json()

  const result = await streamText({
    model: openai('gpt-4'),
    prompt,
    tools: {
      calculator: tool({
        description: 'A simple calculator',
        parameters: z.object({
          a: z.number(),
          b: z.number(),
          operation: z.enum(['add', 'subtract', 'multiply', 'divide'])
        }),
        execute: async ({ a, b, operation }) => {
          switch (operation) {
            case 'add': return a + b
            case 'subtract': return a - b
            case 'multiply': return a * b
            case 'divide': return b !== 0 ? a / b : 0
          }
        }
      })
    }
  })

  return new StreamingTextResponse(result.textStream)
}
```

### AI Security Best Practices
```tsx
// Secure AI API route with input validation
import { z } from 'zod'

const aiInputSchema = z.object({
  prompt: z.string().min(1).max(1000),
  userId: z.string().optional()
})

export async function POST(req: Request) {
  const body = await req.json()
  const { success, data } = aiInputSchema.safeParse(body)

  if (!success) {
    return new Response('Invalid input', { status: 400 })
  }

  // Rate limit per user
  const userLimit = await checkRateLimit(data.userId)
  if (!userLimit.allowed) {
    return new Response('Rate limit exceeded', { status: 429 })
  }

  const response = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: [{ role: 'user', content: data.prompt }]
  })

  return Response.json({ result: response.choices[0].message.content })
}
```

---

## Performance Optimization

### Image Optimization
```tsx
import Image from 'next/image'

export default function MyImage() {
  return (
    <Image
      src="/path/to/image.jpg"
      alt="Description"
      width={300}
      height={200}
      placeholder="blur" // Show low-quality placeholder while loading
      priority={false} // Only set true for above-the-fold images
    />
  )
}

// For remote images
export function RemoteImage({ url, alt, width, height }: { url: string, alt: string, width: number, height: number }) {
  return (
    <Image
      src={url}
      alt={alt}
      width={width}
      height={height}
      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
    />
  )
}
```

### Font Optimization
```tsx
// app/layout.tsx
import { Inter } from 'next/font/google'

const inter = Inter({ subsets: ['latin'] })

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={inter.className}>
      <body>{children}</body>
    </html>
  )
}

// For custom font loading
import localFont from 'next/font/local'

const myFont = localFont({ src: './my-font.woff2' })

export default function CustomFontLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={myFont.className}>
      <body>{children}</body>
    </html>
  )
}
```

### Code Splitting with Dynamic Imports
```tsx
"use client"
import { useState, useEffect } from 'react'

export default function LazyComponent() {
  const [showChart, setShowChart] = useState(false)

  if (showChart) {
    return import('./HeavyChart').then(Chart => <Chart.default />)
  }

  return <button onClick={() => setShowChart(true)}>Show Chart</button>
}

// Using next/dynamic for more complex components
import dynamic from 'next/dynamic'

const HeavyChart = dynamic(() => import('./HeavyChart'), {
  loading: () => <p>Loading chart...</p>,
  ssr: false // Only render client-side
})

// Dynamic import with named exports
const { SpecificComponent } = await import('./my-module')

export default function Page() {
  return (
    <div>
      <h1>My Page</h1>
      <HeavyChart />
    </div>
  )
}
```

### Caching Strategies for AI Apps
```tsx
// For frequently changing AI results
async function getRecentAnalysis(userId: string) {
  'use cache'
  cacheLife('minutes') // Cache for minutes for frequently changing data
  cacheTag(`analysis-${userId}`)

  return await performAnalysis(userId)
}

// For stable AI model responses
async function getStaticAIResponse(prompt: string) {
  'use cache'
  cacheLife('hours') // Cache for hours for stable prompts
  cacheTag('ai-responses')

  return await getAIResponse(prompt)
}

// Using 'use cache: remote' for external API calls
async function getExternalAIResult(prompt: string) {
  'use cache: remote' // Enables caching in dynamic contexts
  const response = await fetch(`https://external-ai-api.com/process?prompt=${encodeURIComponent(prompt)}`)
  return response.json()
}
```

### Practical Pattern: Conditional Component Loading
```tsx
// Conditionally load components based on user features
"use client"
import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'

// Dynamically import premium features
const PremiumFeature = dynamic(() => import('./PremiumFeature'), {
  loading: () => <div>Loading premium feature...</div>,
})

export default function FeaturePage({ user }: { user: User }) {
  const [showPremium, setShowPremium] = useState(false)

  useEffect(() => {
    // Check user features in effect
    if (user.features.includes('premium')) {
      setShowPremium(true)
    }
  }, [user])

  return (
    <div>
      <h1>Basic Feature</h1>
      {showPremium && <PremiumFeature />}
    </div>
  )
}
```

### Practical Pattern: Data Fetching with Error Handling
```tsx
// Server Component with error handling
import { notFound } from 'next/navigation'

interface Post {
  id: string
  title: string
  content: string
}

async function getPost(slug: string): Promise<Post | null> {
  try {
    const res = await fetch(`https://api.example.com/posts/${slug}`, {
      next: { revalidate: 3600 } // Cache for 1 hour
    })

    if (!res.ok) {
      if (res.status === 404) {
        return null
      }
      throw new Error(`Failed to fetch post: ${res.status}`)
    }

    return res.json()
  } catch (error) {
    console.error('Error fetching post:', error)
    return null
  }
}

export default async function PostPage({
  params
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const post = await getPost(slug)

  if (!post) {
    notFound() // Render 404 page
  }

  return (
    <article>
      <h1>{post.title}</h1>
      <div>{post.content}</div>
    </article>
  )
}
```

### Practical Pattern: Form Handling with Server Actions
```tsx
// app/components/ContactForm.tsx
"use client"
import { useFormState, useFormStatus } from 'react-dom'
import { submitContactForm } from '../actions/contact'

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button
      type="submit"
      aria-disabled={pending}
      className={pending ? 'opacity-50 cursor-not-allowed' : 'opacity-100'}
    >
      {pending ? 'Sending...' : 'Send Message'}
    </button>
  )
}

export default function ContactForm() {
  const [state, formAction] = useFormState(submitContactForm, {
    message: '',
    errors: {},
  })

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="name">Name</label>
        <input
          type="text"
          id="name"
          name="name"
          required
          className="w-full p-2 border rounded"
        />
        {state.errors?.name && (
          <p className="text-red-500 text-sm">{state.errors.name}</p>
        )}
      </div>

      <div>
        <label htmlFor="email">Email</label>
        <input
          type="email"
          id="email"
          name="email"
          required
          className="w-full p-2 border rounded"
        />
        {state.errors?.email && (
          <p className="text-red-500 text-sm">{state.errors.email}</p>
        )}
      </div>

      <div>
        <label htmlFor="message">Message</label>
        <textarea
          id="message"
          name="message"
          required
          rows={4}
          className="w-full p-2 border rounded"
        />
        {state.errors?.message && (
          <p className="text-red-500 text-sm">{state.errors.message}</p>
        )}
      </div>

      <SubmitButton />

      {state.message && (
        <p className={state.message.includes('success') ? 'text-green-500' : 'text-red-500'}>
          {state.message}
        </p>
      )}
    </form>
  )
}

// app/actions/contact.ts
'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'

const contactSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
})

export async function submitContactForm(
  prevState: {
    message: string
    errors?: Record<string, string>
  },
  formData: FormData
) {
  const validatedFields = contactSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    message: formData.get('message'),
  })

  if (!validatedFields.success) {
    return {
      message: 'Missing Fields. Failed to submit form.',
      errors: validatedFields.error.flatten().fieldErrors,
    }
  }

  try {
    // Process the form data (send email, save to DB, etc.)
    console.log('Form data:', validatedFields.data)

    // Example: send email
    // await sendEmail(validatedFields.data)
  } catch (error) {
    return {
      message: 'Database Error: Failed to submit form.',
    }
  }

  revalidatePath('/contact')

  return {
    message: 'Success! Your message has been sent.',
  }
}
```

### Practical Pattern: Protected Route Component
```tsx
// app/components/ProtectedRoute.tsx
import { redirect } from 'next/navigation'
import { getCurrentUser } from '../lib/auth'

export default async function ProtectedRoute({
  children
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  return <>{children}</>
}

// Usage in a page
// app/dashboard/page.tsx
import ProtectedRoute from '../components/ProtectedRoute'
import DashboardContent from './DashboardContent'

export default async function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  )
}
```

### Practical Pattern: SEO Metadata Management
```tsx
// app/blog/[slug]/page.tsx
import { Metadata } from 'next'

interface Post {
  id: string
  title: string
  excerpt: string
  content: string
  image: string
}

async function getPost(slug: string): Promise<Post> {
  // Fetch post data
  const res = await fetch(`https://api.example.com/posts/${slug}`)
  return res.json()
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const post = await getPost(slug)

  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: [post.image],
    },
  }
}

export default async function BlogPostPage({
  params
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const post = await getPost(slug)

  return (
    <article>
      <h1>{post.title}</h1>
      <div>{post.content}</div>
    </article>
  )
}
```

---

## Best Practices

### Security
1. Always validate and sanitize inputs
2. Never expose API keys in client components
3. Use server components for sensitive operations
4. Validate file uploads and limit sizes
5. Implement proper authentication

### Environment Variables
```tsx
// For server-only values (Server Components)
async function fetchData() {
  const dbUrl = process.env.DATABASE_URL // Only available server-side
  return await db.query(dbUrl, 'SELECT * FROM users')
}

// For client values (use NEXT_PUBLIC_ prefix)
export default function ClientComponent() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL // Available client-side
  return <p>API URL: {apiUrl}</p>
}

// Runtime environment variables (Next.js 16)
import { connection } from 'next/server'

export default async function Page() {
  await connection() // Ensures runtime reading
  const config = process.env.RUNTIME_CONFIG
  return <p>{config}</p>
}
```

### Error Handling
```tsx
// app/global-error.tsx
'use client'

import { useEffect } from 'react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <html>
      <body>
        <h2>Something went wrong!</h2>
        <button onClick={() => reset()}>Try again</button>
      </body>
    </html>
  )
}
```

### Testing AI Components
```tsx
// Mock AI responses for testing
export async function getMockAIResponse(prompt: string) {
  if (process.env.NODE_ENV === 'test') {
    return `Mocked response for: ${prompt}`
  }
  
  return await getRealAIResponse(prompt)
}

// Testing utilities
export function createMockAIResponse(response: string) {
  return jest.fn().mockResolvedValue(response)
}
```

### Performance Monitoring
- Monitor TTFB, FCP, LCP, and FID metrics
- Use `next build` to analyze bundle sizes
- Implement proper caching strategies
- Optimize images and assets

---

## Next.js DevTools MCP

Next.js 16 includes support for Model Context Protocol (MCP) for AI coding assistants:

### Setup
Add to your MCP client configuration:
```json
{
  "mcpServers": {
    "next-devtools": {
      "command": "npx",
      "args": ["-y", "next-devtools-mcp@latest"]
    }
  }
}
```

### Example MCP Commands
- `Next Devtools, help me upgrade to Next.js 16`
- `Next Devtools, migrate to Cache Components`
- `Next Devtools, check for performance issues`

---

## Common Next.js 16 Migration Notes

1. **Async APIs**: All request APIs (cookies, headers, params, searchParams) must be awaited
2. **Proxy replaces Middleware**: Rename middleware.ts to proxy.ts
3. **Parallel Routes**: Add default.tsx files to all parallel route slots
4. **Configuration changes**: Update experimental flags to stable counterparts
5. **Image optimization**: Update images configuration for new security defaults
6. **Environment variables**: Use runtime reading when needed

This guide provides comprehensive coverage of Next.js development optimized for AI usage, including the latest Next.js 16 features and AI integration patterns.