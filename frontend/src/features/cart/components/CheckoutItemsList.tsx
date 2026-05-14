import React from 'react';
import { getMediaUrl } from '@/shared/lib/mediaUtils';

interface CheckoutItemsListProps {
    selectedItems: any[];
    formatCcy: (num: number) => string;
}

export const CheckoutItemsList: React.FC<CheckoutItemsListProps> = ({
    selectedItems,
    formatCcy
}) => {
    return (
        <div className="space-y-3">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest pl-1">Chi tiết khóa học</h3>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden rounded-none">
                {selectedItems.map((item, idx) => (
                    <div key={item.id} className={`flex items-center gap-4 p-4 ${idx !== selectedItems.length - 1 ? 'border-b border-slate-100 dark:border-slate-800' : ''}`}>
                        <div className="size-16 bg-slate-100 border border-slate-100 dark:border-slate-800 flex-shrink-0">
                            <img src={getMediaUrl('images', item.thumbnail)} className="w-full h-full object-cover" alt={item.title} />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate mb-1">{item.title}</p>
                            <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider"><span className="text-slate-500 dark:text-slate-300">{item.instructorName || 'LearnSphere Expert'}</span></p>
                        </div>
                        <div className="text-sm font-black text-primary text-right">
                            {item.discountedPriceInfo?.formattedPrice || formatCcy(item.discountedPrice)}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
