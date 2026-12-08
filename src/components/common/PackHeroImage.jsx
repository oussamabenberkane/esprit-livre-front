import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Layers } from 'lucide-react';
import BookShelf3D from '../home/banners/BookShelf3D';

// The single big picture of a pack page: the pack's own photo when the admin uploaded one,
// otherwise the animated 3D shelf with the pack's books. Clicking it shows the pack's content.
// variant "night": the photo has a transparent background and floats on the page's night sky.
const PackHeroImage = ({ photoUrl, alt, books = [], title = '', onClick, variant }) => {
    const { t } = useTranslation();
    const [photoFailed, setPhotoFailed] = useState(false);
    const showPhoto = photoUrl && !photoFailed;
    const night = variant === 'night' && showPhoto;

    return (
        <div
            role="button"
            tabIndex={0}
            onClick={onClick}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onClick?.();
                }
            }}
            aria-label={t('packDetails.viewContent')}
            className={`group relative block w-full aspect-square rounded-xl cursor-pointer focus:outline-none focus-visible:ring-2 ${night ? 'focus-visible:ring-white/70' : 'overflow-hidden shadow-[0px_8px_28px_-6px_rgba(0,30,70,0.35)] focus-visible:ring-[#00417a]'}`}
            style={
                showPhoto
                    ? undefined
                    : {
                          background:
                              'radial-gradient(60% 50% at 80% 15%, rgba(212,168,75,0.22) 0%, rgba(212,168,75,0) 70%), linear-gradient(135deg, #f9f3e4 0%, #f3ead4 100%)',
                      }
            }
        >
            {showPhoto ? (
                <img
                    src={photoUrl}
                    alt={alt || title}
                    width="900"
                    height="900"
                    fetchPriority="high"
                    decoding="async"
                    onError={() => setPhotoFailed(true)}
                    className={night ? 'sb-float w-full h-full object-contain' : 'w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]'}
                />
            ) : (
                <div className="absolute inset-x-4 top-4 bottom-14">
                    <BookShelf3D books={books} isActive withBadge={false} alignClass="items-center" />
                </div>
            )}

            {/* "See the pack's content" pill */}
            <span className="absolute left-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 text-[#1c2d55] font-['Poppins'] font-semibold text-xs sm:text-sm px-3 py-1.5 shadow-md">
                <Layers className="w-4 h-4" />
                {t('packDetails.viewContent')}
            </span>
        </div>
    );
};

export default PackHeroImage;
