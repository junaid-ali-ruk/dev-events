import { MetadataRoute } from 'next'
import { getAllEvents } from '@/lib/actions/event.actions'
import { IEvent } from '@/database'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://devevents.com'

    // Get all events
    const events = await getAllEvents()

    const eventUrls = events.map((event: IEvent) => ({
        url: `${baseUrl}/events/${event.slug}`,
        lastModified: new Date(event.createdAt || new Date()),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
    }))

    return [
        {
            url: baseUrl,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 1,
        },
        ...eventUrls,
    ]
}
