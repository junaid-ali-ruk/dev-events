'use server';

import { revalidatePath } from 'next/cache';
import { v2 as cloudinary } from 'cloudinary';
import Event from '@/database/event.model';
import connectDB from '@/lib/mongodb';

export async function createEvent(prevState: any, formData: FormData) {
    try {
        await connectDB();

        const title = formData.get('title') as string;
        const description = formData.get('description') as string;
        const overview = formData.get('overview') as string;
        const venue = formData.get('venue') as string;
        const location = formData.get('location') as string;
        const date = formData.get('date') as string;
        const time = formData.get('time') as string;
        const mode = formData.get('mode') as string;
        const audience = formData.get('audience') as string;
        const organizer = formData.get('organizer') as string;
        const imageFile = formData.get('image') as File;

        // Parse JSON strings back to arrays
        const agenda = JSON.parse(formData.get('agenda') as string || '[]');
        const tags = JSON.parse(formData.get('tags') as string || '[]');

        // Validation
        if (!title || !description || !overview || !venue || !location || !date || !time || !mode || !audience || !organizer) {
            return { success: false, message: 'Please fill in all required fields.' };
        }

        if (!imageFile || imageFile.size === 0) {
            return { success: false, message: 'Please upload an event image.' };
        }

        if (agenda.length === 0) {
            return { success: false, message: 'Please add at least one agenda item.' };
        }

        if (tags.length === 0) {
            return { success: false, message: 'Please add at least one tag.' };
        }

        // Upload image to Cloudinary
        const arrayBuffer = await imageFile.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const uploadResult = await new Promise<any>((resolve, reject) => {
            cloudinary.uploader.upload_stream(
                { folder: 'dev-events' },
                (error, result) => {
                    if (error) reject(error);
                    else resolve(result);
                }
            ).end(buffer);
        });

        const imageUrl = uploadResult.secure_url;

        // Create event in database
        const newEvent = await Event.create({
            title,
            description,
            overview,
            image: imageUrl,
            venue,
            location,
            date,
            time,
            mode,
            audience,
            agenda,
            organizer,
            tags,
        });

        revalidatePath('/');
        return { success: true, message: 'Event created successfully!', eventId: newEvent.slug };

    } catch (error: any) {
        console.error('Error creating event:', error);
        return { success: false, message: error.message || 'Failed to create event. Please try again.' };
    }
}
