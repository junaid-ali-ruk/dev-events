import Link from "next/link";
import Image from "next/image";

interface Props {
    title: string;
    image: string;
    slug: string;
    location: string;
    date: string;
    time: string;
}

const EventCard = ({ title, image, slug, location, date, time }: Props) => {
    return (
        <Link href={`/events/${slug}`} className="event-card">
            <div className="card-container">
                <Image src={image} alt={title} width={410} height={300} className="poster" />

                <div className="card-overlay">
                    <div className="card-content">
                        <div className="flex flex-row gap-2 items-center">
                            <Image src="/icons/pin.svg" alt="location" width={14} height={14} />
                            <p className="location">{location}</p>
                        </div>

                        <p className="title">{title}</p>

                        <div className="datetime">
                            <div>
                                <Image src="/icons/calendar.svg" alt="date" width={14} height={14} />
                                <p>{date}</p>
                            </div>
                            <div>
                                <Image src="/icons/clock.svg" alt="time" width={14} height={14} />
                                <p>{time}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Link>
    )
}

export default EventCard
