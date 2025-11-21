'use server';

import Event, { IEvent } from '@/database/event.model';
import connectDB from "@/lib/mongodb";

export const getSimilarEventsBySlug = async (slug: string) => {
    try {
        await connectDB();
        const event = await Event.findOne({ slug });

        if (!event) return [];

        const events = await Event.find({ _id: { $ne: event._id }, tags: { $in: event.tags } }).lean();
        return JSON.parse(JSON.stringify(events)) as IEvent[];
    } catch {
        return [];
    }
}

export const getAllEvents = async () => {
    try {
        await connectDB();
        const events = await Event.find().sort({ createdAt: -1 });
        return JSON.parse(JSON.stringify(events)) as IEvent[];
    } catch (e) {
        console.error(e);
        return [];
    }
}

export const getEventBySlug = async (slug: string) => {
    try {
        await connectDB();
        const event = await Event.findOne({ slug });
        return JSON.parse(JSON.stringify(event)) as IEvent | null;
    } catch (e) {
        console.error(e);
        return null;
    }
}
