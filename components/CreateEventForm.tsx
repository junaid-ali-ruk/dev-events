'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import FormInput from './form/FormInput';
import FormTextarea from './form/FormTextarea';
import TagInput from './form/TagInput';
import AgendaInput from './form/AgendaInput';
import ImageUpload from './form/ImageUpload';
import DateTimePicker from './form/DateTimePicker';
import { createEvent } from '@/lib/actions/create-event.action';

const CreateEventForm = () => {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);

    // Form State
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        overview: '',
        venue: '',
        location: '',
        date: '',
        time: '',
        mode: 'offline',
        audience: '',
        organizer: '',
    });

    const [tags, setTags] = useState<string[]>([]);
    const [agenda, setAgenda] = useState<string[]>([]);
    const [image, setImage] = useState<File | null>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        // Client-side validation
        if (!image) {
            setError('Please upload an event image.');
            return;
        }
        if (tags.length === 0) {
            setError('Please add at least one tag.');
            return;
        }
        if (agenda.length === 0) {
            setError('Please add at least one agenda item.');
            return;
        }

        const submitData = new FormData();
        Object.entries(formData).forEach(([key, value]) => {
            submitData.append(key, value);
        });
        submitData.append('tags', JSON.stringify(tags));
        submitData.append('agenda', JSON.stringify(agenda));
        submitData.append('image', image);

        startTransition(async () => {
            const result = await createEvent(null, submitData);

            if (result.success) {
                router.push(`/events/${result.eventId}`);
            } else {
                setError(result.message);
            }
        });
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 w-full max-w-7xl mx-auto pb-20">
            {/* Left Side - Form */}
            <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-8">
                <form id="create-event-form" onSubmit={handleSubmit} className="flex flex-col gap-8">
                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-500 px-4 py-3 rounded-[6px] text-sm">
                            {error}
                        </div>
                    )}

                    {/* Basic Info Section */}
                    <section className="glass p-6 rounded-[10px] flex flex-col gap-6 border border-border-dark">
                        <div className="flex items-center gap-3 border-b border-border-dark pb-4 mb-2">
                            <div className="h-8 w-1 bg-primary rounded-full"></div>
                            <h2 className="text-2xl font-bold font-schibsted-grotesk text-white">Basic Information</h2>
                        </div>

                        <FormInput
                            id="title"
                            label="Event Title"
                            placeholder="e.g. Next.js Conf 2024"
                            value={formData.title}
                            onChange={handleChange}
                            required
                            maxLength={100}
                        />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormInput
                                id="organizer"
                                label="Organizer"
                                placeholder="e.g. Vercel"
                                value={formData.organizer}
                                onChange={handleChange}
                                required
                            />

                            <div className="flex flex-col gap-2 w-full">
                                <label htmlFor="mode" className="text-light-100 text-sm font-medium">Event Mode</label>
                                <div className="relative">
                                    <select
                                        id="mode"
                                        value={formData.mode}
                                        onChange={handleChange}
                                        className="w-full bg-dark-200 text-white rounded-[6px] px-5 py-2.5 outline-none focus:ring-2 focus:ring-primary/50 transition-all appearance-none border border-transparent cursor-pointer"
                                    >
                                        <option value="offline">Offline</option>
                                        <option value="online">Online</option>
                                        <option value="hybrid">Hybrid</option>
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-light-200">
                                        <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <FormTextarea
                            id="overview"
                            label="Short Overview"
                            placeholder="Brief summary of the event..."
                            value={formData.overview}
                            onChange={handleChange}
                            required
                            maxLength={500}
                            showCount
                            className="min-h-[100px]"
                        />
                    </section>

                    {/* Date & Location Section */}
                    <section className="glass p-6 rounded-[10px] flex flex-col gap-6 border border-border-dark">
                        <div className="flex items-center gap-3 border-b border-border-dark pb-4 mb-2">
                            <div className="h-8 w-1 bg-blue rounded-full"></div>
                            <h2 className="text-2xl font-bold font-schibsted-grotesk text-white">Date & Location</h2>
                        </div>

                        <DateTimePicker
                            dateLabel="Event Date"
                            timeLabel="Start Time"
                            dateValue={formData.date}
                            timeValue={formData.time}
                            onDateChange={(val) => setFormData(prev => ({ ...prev, date: val }))}
                            onTimeChange={(val) => setFormData(prev => ({ ...prev, time: val }))}
                        />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormInput
                                id="venue"
                                label="Venue Name"
                                placeholder="e.g. Moscone Center"
                                value={formData.venue}
                                onChange={handleChange}
                                required
                            />
                            <FormInput
                                id="location"
                                label="Location Address"
                                placeholder="e.g. 747 Howard St, San Francisco, CA"
                                value={formData.location}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </section>

                    {/* Details Section */}
                    <section className="glass p-6 rounded-[10px] flex flex-col gap-6 border border-border-dark">
                        <div className="flex items-center gap-3 border-b border-border-dark pb-4 mb-2">
                            <div className="h-8 w-1 bg-purple-500 rounded-full"></div>
                            <h2 className="text-2xl font-bold font-schibsted-grotesk text-white">Event Details</h2>
                        </div>

                        <ImageUpload
                            label="Event Banner Image"
                            onChange={setImage}
                            error={!image && error ? 'Image is required' : undefined}
                        />

                        <FormTextarea
                            id="description"
                            label="Full Description"
                            placeholder="Detailed description of the event, what to expect, etc."
                            value={formData.description}
                            onChange={handleChange}
                            required
                            maxLength={1000}
                            showCount
                        />

                        <FormInput
                            id="audience"
                            label="Target Audience"
                            placeholder="e.g. Frontend Developers, UI/UX Designers"
                            value={formData.audience}
                            onChange={handleChange}
                            required
                        />

                        <AgendaInput
                            label="Event Agenda"
                            items={agenda}
                            onChange={setAgenda}
                        />

                        <TagInput
                            label="Tags"
                            tags={tags}
                            onChange={setTags}
                            placeholder="Type and press Enter to add tags..."
                        />
                    </section>
                </form>
            </div>

            {/* Right Side - Live Preview */}
            <div className="lg:col-span-5 xl:col-span-4 hidden lg:block">
                <div className="sticky top-24 flex flex-col gap-6">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                        <p className="text-light-200 text-sm font-mono uppercase tracking-wider">Live Preview</p>
                    </div>

                    <div className="pointer-events-none transform scale-100 origin-top transition-all duration-500">
                        {/* Preview Card Mockup */}
                        <div className="event-card bg-dark-100 border border-dark-200 p-4 rounded-[12px] card-shadow flex flex-col gap-4">
                            <div className="relative w-full h-[200px] bg-dark-200 rounded-lg overflow-hidden">
                                {image ? (
                                    <img
                                        src={URL.createObjectURL(image)}
                                        alt="Preview"
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-light-200 bg-dark-200">
                                        <p className="text-sm">Image Preview</p>
                                    </div>
                                )}
                                <div className="absolute top-3 right-3 bg-dark-100/80 backdrop-blur-sm px-3 py-1 rounded-full text-xs text-white border border-white/10">
                                    {formData.mode || 'Mode'}
                                </div>
                            </div>

                            <div className="flex flex-col gap-3">
                                <div className="flex items-center gap-2 text-light-200 text-xs">
                                    <div className="flex items-center gap-1">
                                        <span className="text-primary">📍</span>
                                        <p className="line-clamp-1">{formData.location || 'Location'}</p>
                                    </div>
                                </div>

                                <h3 className="text-xl font-bold text-white line-clamp-2 leading-tight">
                                    {formData.title || 'Event Title'}
                                </h3>

                                <div className="flex flex-wrap gap-3 mt-1">
                                    <div className="flex items-center gap-2 bg-dark-200/50 px-3 py-1.5 rounded-md border border-white/5">
                                        <span className="text-primary text-xs">📅</span>
                                        <p className="text-light-100 text-xs font-medium">{formData.date || 'YYYY-MM-DD'}</p>
                                    </div>
                                    <div className="flex items-center gap-2 bg-dark-200/50 px-3 py-1.5 rounded-md border border-white/5">
                                        <span className="text-primary text-xs">⏰</span>
                                        <p className="text-light-100 text-xs font-medium">{formData.time || 'HH:MM'}</p>
                                    </div>
                                </div>

                                {tags.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5 mt-2">
                                        {tags.slice(0, 3).map(tag => (
                                            <span key={tag} className="text-[10px] bg-primary/10 text-primary px-2 py-1 rounded-full border border-primary/20">
                                                #{tag}
                                            </span>
                                        ))}
                                        {tags.length > 3 && (
                                            <span className="text-[10px] text-light-200 px-1 py-1">+{tags.length - 3}</span>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="bg-dark-100/50 border border-dark-200 p-4 rounded-[10px] backdrop-blur-sm">
                        <h4 className="text-white font-medium mb-2 text-sm">Publishing to DevEvent</h4>
                        <p className="text-light-200 text-xs leading-relaxed">
                            Your event will be reviewed and published immediately. Make sure all details are correct before submitting.
                        </p>

                        <button
                            onClick={() => (document.getElementById('create-event-form') as HTMLFormElement)?.requestSubmit()}
                            disabled={isPending}
                            className="w-full mt-4 bg-primary hover:bg-primary/90 text-black font-bold text-sm rounded-[6px] px-4 py-3 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-[0_0_20px_-5px_rgba(89,222,202,0.4)] hover:shadow-[0_0_25px_-5px_rgba(89,222,202,0.6)]"
                        >
                            {isPending ? (
                                <>
                                    <Loader2 className="animate-spin" size={16} />
                                    Creating Event...
                                </>
                            ) : (
                                'Create Event Now'
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CreateEventForm;
