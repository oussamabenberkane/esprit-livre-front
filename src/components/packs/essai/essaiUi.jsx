import React from 'react';
import { RED, SERIF } from './essaiTheme';

// French typography: no line break before : ; ? ! » nor after «
const frenchSpaces = (text = '') => text.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');

/** Text where *words between stars* are in italics (book titles) */
export function RichText({ children }) {
    const parts = frenchSpaces(String(children ?? '')).split(/\*([^*]+)\*/g);
    return parts.map((part, i) => (i % 2 ? <i key={i}>{part}</i> : <React.Fragment key={i}>{part}</React.Fragment>));
}

/** The red order button of the page */
export const OrderButton = React.forwardRef(function OrderButton({ children, className = '', icon = null, ...props }, ref) {
    return (
        <button
            ref={ref}
            type="button"
            className={`h-14 px-6 rounded-xl text-white font-semibold text-base inline-flex items-center justify-center gap-2.5 shadow-[0_10px_20px_-10px_rgba(186,28,48,0.75)] bg-[#BA1C30] hover:bg-[#9E1828] active:scale-[0.99] transition focus:outline-none focus-visible:ring-4 focus-visible:ring-[#BA1C30]/30 ${className}`}
            {...props}
        >
            {icon}
            {children}
        </button>
    );
});

/** Small red caption with a thin line after it ("Ce qu'il fait", "Ce qu'il pense") */
export function SectionLabel({ children, className = '' }) {
    return (
        <p className={`flex items-center gap-2 mt-5 text-[10.5px] md:text-xs font-bold uppercase tracking-[0.16em] text-[#BA1C30] after:content-[''] after:flex-1 after:h-px after:bg-black/10 ${className}`}>
            {children}
        </p>
    );
}

// The pack description starts with a big red serif letter
export function EssaiStyles() {
    return (
        <style>{`
            .essai-dropcap::first-letter {
                float: left;
                font-family: ${SERIF};
                font-weight: 700;
                font-size: 3.7rem;
                line-height: 0.78;
                color: ${RED};
                padding: 0.42rem 0.4rem 0 0;
            }
        `}</style>
    );
}
