import React from 'react';
import { ArrowRight, CheckCircle2, Globe, MousePointerClick, Search, TrendingUp } from 'lucide-react';

export const HeroGrowthVisual: React.FC = () => {
  return (
    <div className="relative bg-[#13161D] rounded-2xl border border-neutral-800 p-5 sm:p-7 text-white h-full flex flex-col justify-between">
      <div className="flex items-center justify-between pb-4 border-b border-neutral-800 gap-4">
        <div className="flex items-center gap-2 text-xs text-slate-300 font-medium">
          <Globe className="w-4 h-4 text-[#D4A24E] shrink-0" aria-hidden="true" />
          <span className="truncate">Conversion &amp; Search Architecture</span>
        </div>
        <span className="text-[11px] font-mono text-slate-400 whitespace-nowrap shrink-0">
          Illustrative Example
        </span>
      </div>

      <div className="my-5 space-y-4">
        <div className="bg-[#090A0D] border border-neutral-800 rounded-xl p-4">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Search className="w-3.5 h-3.5 text-[#D4A24E]" aria-hidden="true" />
              <span>Google Search &amp; Paid Placement</span>
            </div>
            <span className="text-[11px] font-mono text-[#D4A24E]">Google Ads</span>
          </div>
          <div className="space-y-1.5">
            <div className="text-sm font-semibold text-white">
              Trusted Local &amp; B2B Service Provider — Request Free Estimate
            </div>
            <div className="text-xs text-slate-400">
              Fast response, transparent scope, and direct online consultation booking.
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="bg-white text-slate-900 rounded-xl p-4 border border-slate-200">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
              <span className="font-medium text-slate-700">High-Converting Website</span>
              <MousePointerClick className="w-3.5 h-3.5 text-[#94631A]" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <div className="h-2.5 w-4/5 bg-slate-900 rounded-sm" />
              <div className="h-2 w-full bg-slate-200 rounded-sm" />
              <div className="h-2 w-2/3 bg-slate-200 rounded-sm" />
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-600">Website Conversion</span>
              <span className="inline-flex items-center px-2.5 py-1 rounded bg-[#D4A24E] text-[#090A0D] text-[11px] font-bold">
                Get Quote
              </span>
            </div>
          </div>

          <div className="bg-[#090A0D] border border-neutral-800 rounded-xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span>Search &amp; Lead Pulse</span>
              <TrendingUp className="w-3.5 h-3.5 text-[#D4A24E]" aria-hidden="true" />
            </div>
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs text-slate-200">+24% Organic Traffic</span>
                <span className="text-[10px] font-mono text-slate-400">Illustrative</span>
              </div>
              <div className="grid grid-cols-6 gap-1 items-end h-10 pt-1" aria-hidden="true">
                <div className="bg-neutral-700 h-4 rounded-t-sm" />
                <div className="bg-neutral-700 h-5 rounded-t-sm" />
                <div className="bg-neutral-600 h-6 rounded-t-sm" />
                <div className="bg-[#D4A24E]/60 h-7 rounded-t-sm" />
                <div className="bg-[#D4A24E]/80 h-8 rounded-t-sm" />
                <div className="bg-[#D4A24E] h-10 rounded-t-sm" />
              </div>
              <div className="pt-2 border-t border-neutral-800 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 text-white font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#D4A24E]" aria-hidden="true" />
                  New Lead
                </span>
                <span className="text-[11px] font-mono text-slate-400">Quote Form</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-neutral-800">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-200">
          <span>Website</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#D4A24E]" aria-hidden="true" />
          <span>Traffic</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#D4A24E]" aria-hidden="true" />
          <span>Leads</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#D4A24E]" aria-hidden="true" />
          <span className="text-[#D4A24E] font-semibold">Customers</span>
        </div>
      </div>
    </div>
  );
};
