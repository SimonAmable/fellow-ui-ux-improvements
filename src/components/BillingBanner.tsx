import React from 'react';
import { XmarkIcon } from './Icons';

interface BillingBannerProps {
  onUpgrade: () => void;
  onDismiss: () => void;
}

export function BillingBanner({ onUpgrade, onDismiss }: BillingBannerProps) {
  return (
    <div
      role="status"
      className="hidden md:flex items-center justify-center relative bg-[rgb(219,142,33)] rounded-[8px] mx-[4px] mb-[4px] py-[16px] px-[44px] shrink-0 text-white"
    >
      <div className="flex items-center justify-center gap-[12px] flex-wrap text-[14px] leading-[20px]">
        <span>
          Your trial expired on <strong className="font-semibold">Nov 27, 2026</strong> and your
          workspace has been downgraded to our Free plan.
        </span>
        <button
          type="button"
          onClick={onUpgrade}
          className="fellow-primary-btn h-[28px] px-[12px] rounded-[6px] text-white text-[13px] font-medium leading-[18px] inline-flex items-center justify-center cursor-pointer shrink-0"
        >
          Upgrade plan
        </button>
      </div>
      <button
        type="button"
        aria-label="Dismiss trial expiration banner"
        onClick={onDismiss}
        className="IconButton-module__button__OB-PR absolute right-[12px] top-1/2 -translate-y-1/2 w-[26px] h-[26px] rounded-[6px] inline-flex items-center justify-center text-white/90 hover:text-white hover:bg-black/15 transition-colors cursor-pointer"
      >
        <XmarkIcon size={14} />
      </button>
    </div>
  );
}
