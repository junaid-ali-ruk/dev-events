import React from 'react';

interface FormTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label: string;
    error?: string;
    id: string;
    showCount?: boolean;
}

const FormTextarea = ({ label, error, id, showCount, maxLength, value, className = '', ...props }: FormTextareaProps) => {
    return (
        <div className="flex flex-col gap-2 w-full">
            <div className="flex justify-between items-center">
                <label htmlFor={id} className="text-light-100 text-sm font-medium">
                    {label}
                </label>
                {showCount && maxLength && (
                    <span className="text-xs text-light-200">
                        {(value as string)?.length || 0}/{maxLength}
                    </span>
                )}
            </div>
            <textarea
                id={id}
                maxLength={maxLength}
                value={value}
                className={`bg-dark-200 text-white rounded-[6px] px-5 py-2.5 min-h-[120px] outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-light-200/50 resize-y ${error ? 'border-red-500 focus:ring-red-500/50' : 'border-transparent'
                    } ${className}`}
                {...props}
            />
            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
    );
};

export default FormTextarea;
