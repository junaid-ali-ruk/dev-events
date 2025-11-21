import React from 'react';

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string;
    id: string;
}

const FormInput = ({ label, error, id, className = '', ...props }: FormInputProps) => {
    return (
        <div className="flex flex-col gap-2 w-full">
            <label htmlFor={id} className="text-light-100 text-sm font-medium">
                {label}
            </label>
            <input
                id={id}
                className={`bg-dark-200 text-white rounded-[6px] px-5 py-2.5 outline-none focus:ring-2 focus:ring-primary/50 transition-all placeholder:text-light-200/50 ${error ? 'border-red-500 focus:ring-red-500/50' : 'border-transparent'
                    } ${className}`}
                {...props}
            />
            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
    );
};

export default FormInput;
