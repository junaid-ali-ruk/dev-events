import React from 'react';
import CreateEventForm from '@/components/CreateEventForm';
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Create Event | DevEvent',
    description: 'Host your own developer event. Create and manage hackathons, meetups, and conferences.',
};

const CreateEventPage = () => {
    return (
        <div className="w-full max-w-7xl mx-auto">
            <div className="mb-10 text-center">
                <h1 className="text-gradient text-4xl md:text-5xl font-bold mb-4">
                    Host an Event
                </h1>
                <p className="text-light-100 text-lg max-w-2xl mx-auto">
                    Share your event with the developer community. Fill out the details below to get started.
                </p>
            </div>

            <CreateEventForm />
        </div>
    );
};

export default CreateEventPage;
