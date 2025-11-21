import React from 'react';
import { Calendar, Clock } from 'lucide-react';

interface DateTimePickerProps {
    dateLabel: string;
    timeLabel: string;
    dateValue: string;
    timeValue: string;
    onDateChange: (value: string) => void;
    onTimeChange: (value: string) => void;
    dateError?: string;
    timeError?: string;
}

const DateTimePicker = ({
    dateLabel,
    timeLabel,
    dateValue,
    timeValue,
    onDateChange,
    onTimeChange,
    dateError,
    timeError,
}: DateTimePickerProps) => {
    return (
        <div className="flex flex-col sm:flex-row gap-4 w-full">
            <div className="flex flex-col gap-2 w-full sm:w-1/2">
                <label className="text-light-100 text-sm font-medium">
                    {dateLabel}
                </label>
                <div className="relative">
                    <input
                        type="date"
                        value={dateValue}
                        onChange={(e) => onDateChange(e.target.value)}
                        className={`w-full bg-dark-200 text-white rounded-[6px] px-5 py-2.5 outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-light-200/50 appearance-none ${dateError ? 'border border-red-500 focus:ring-red-500/50' : 'border border-transparent'
                            }`}
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-light-200">
                        <Calendar size={18} />
                    </div>
                </div>
                {dateError && <p className="text-red-500 text-xs mt-1">{dateError}</p>}
            </div>

            <div className="flex flex-col gap-2 w-full sm:w-1/2">
                <label className="text-light-100 text-sm font-medium">
                    {timeLabel}
                </label>
                <div className="relative">
                    <input
                        type="time"
                        value={timeValue}
                        onChange={(e) => onTimeChange(e.target.value)}
                        className={`w-full bg-dark-200 text-white rounded-[6px] px-5 py-2.5 outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-light-200/50 appearance-none ${timeError ? 'border border-red-500 focus:ring-red-500/50' : 'border border-transparent'
                            }`}
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-light-200">
                        <Clock size={18} />
                    </div>
                </div>
                {timeError && <p className="text-red-500 text-xs mt-1">{timeError}</p>}
            </div>
        </div>
    );
};

export default DateTimePicker;
