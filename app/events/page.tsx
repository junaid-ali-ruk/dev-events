import EventCard from "@/components/EventCard";
import { cacheLife } from "next/cache";
import type { Metadata } from "next";
import { getAllEvents } from "@/lib/actions/event.actions";

export const metadata: Metadata = {
    title: "All Developer Events | DevEvent",
    description: "Discover all developer events happening around the world. Browse hackathons, meetups, and conferences for developers.",
    openGraph: {
        title: "All Developer Events | DevEvent",
        description: "Discover all developer events happening around the world. Browse hackathons, meetups, and conferences for developers.",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "All Developer Events | DevEvent",
        description: "Discover all developer events happening around the world. Browse hackathons, meetups, and conferences for developers.",
    },
};

const EventsPage = async () => {
    'use cache';
    cacheLife('hours')
    const events = await getAllEvents();

    return (
        <section>
            <h1 className="text-center">All Events</h1>
            <p className="text-center mt-5">Discover all developer events happening around the world</p>

            <div className="mt-20 space-y-7">
                <ul className="events">
                    {events && events.length > 0 ? (
                        events.map((event) => (
                            <li key={event.title} className="list-none">
                                <EventCard {...event} />
                            </li>
                        ))
                    ) : (
                        <p className="text-center text-gray-500">No events found</p>
                    )}
                </ul>
            </div>
        </section>
    )
}

export default EventsPage;
