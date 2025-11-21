import { Suspense } from "react";
import EventDetails from "@/components/EventDetails";
import { getEventBySlug } from "@/lib/actions/event.actions";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const event = await getEventBySlug(slug);

    if (!event) {
        return {
            title: "Event Not Found | DevEvent",
            description: "The requested event could not be found.",
        };
    }

    return {
        title: `${event.title} | DevEvent`,
        description: event.description || event.overview,
        openGraph: {
            title: event.title,
            description: event.description || event.overview,
            images: [
                {
                    url: event.image,
                    width: 1200,
                    height: 630,
                    alt: event.title,
                },
            ],
            type: "website",
        },
        twitter: {
            card: "summary_large_image",
            title: event.title,
            description: event.description || event.overview,
            images: [event.image],
        },
    };
}

const EventDetailsPage = async ({ params }: { params: Promise<{ slug: string }> }) => {
    return (
        <main>
            <Suspense fallback={<div>Loading...</div>}>
                <EventDetails params={params} />
            </Suspense>
        </main>
    )
}
export default EventDetailsPage
