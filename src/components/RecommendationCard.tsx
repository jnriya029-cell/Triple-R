import React from 'react';
import { Recommendation } from '../types';
import { ShoppingBag, Tag, Info } from 'lucide-react';
import { motion } from 'motion/react';

interface Props {
  recommendation: Recommendation;
}

export const RecommendationCard: React.FC<Props> = ({ recommendation }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl p-6 shadow-sm border border-[#e5e5df] hover:shadow-md transition-shadow"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="p-2 bg-[#5A5A40]/10 rounded-full">
          <ShoppingBag className="w-5 h-5 text-[#5A5A40]" />
        </div>
        {recommendation.price && (
          <span className="text-sm font-medium text-[#5A5A40] bg-[#5A5A40]/5 px-3 py-1 rounded-full">
            {recommendation.price}
          </span>
        )}
      </div>
      
      <h3 className="serif text-2xl font-semibold mb-2">{recommendation.title}</h3>
      <p className="text-sm text-gray-600 mb-4 line-clamp-2">{recommendation.description}</p>
      
      <div className="space-y-3 pt-4 border-t border-[#f0f0eb]">
        <div className="flex items-start gap-3">
          <Info className="w-4 h-4 text-[#5A5A40] mt-1 shrink-0" />
          <p className="text-xs italic text-gray-500">
            <span className="font-semibold not-italic text-[#5A5A40]">Why Aura picked this:</span> {recommendation.reason}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Tag className="w-3 h-3 text-gray-400" />
          <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">
            {recommendation.category}
          </span>
        </div>
      </div>
    </motion.div>
  );
};
