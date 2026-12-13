import React from 'react';
import { BookOpen, ExternalLink, HelpCircle } from 'lucide-react';

interface InfoLinkProps {
  topicId: string;
  label: React.ReactNode;
  onOpenTopic: (topicId: string) => void;
  className?: string;
  showIcon?: boolean;
  iconOnly?: boolean;
  ariaLabel?: string;
}

export function InfoLink({
  topicId,
  label,
  onOpenTopic,
  className = '',
  showIcon = false,
  iconOnly = false,
  ariaLabel,
}: InfoLinkProps) {
  if (iconOnly) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onOpenTopic(topicId);
        }}
        aria-label={ariaLabel || `Explain ${typeof label === 'string' ? label : topicId}`}
        title={ariaLabel || `Explain ${typeof label === 'string' ? label : topicId}`}
        className={`inline-flex items-center justify-center text-[#1A5C6B]/75 hover:text-[#1A5C6B] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A5C6B] rounded cursor-pointer ${className}`}
      >
        <HelpCircle className="w-3.5 h-3.5 shrink-0" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onOpenTopic(topicId);
      }}
      aria-label={ariaLabel}
      className={`inline-flex items-center gap-1 text-left underline decoration-[#1A5C6B]/45 decoration-dotted underline-offset-[3px] hover:decoration-[#1A5C6B] hover:decoration-solid text-[#1A5C6B] hover:text-[#113F4A] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A5C6B] rounded-xs cursor-pointer ${className}`}
    >
      <span>{label}</span>
      {showIcon && <BookOpen className="w-3 h-3 shrink-0 opacity-75" />}
    </button>
  );
}

interface ExternalRefLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
}

export function ExternalRefLink({ href, children, className = '' }: ExternalRefLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1 text-[#1A5C6B] hover:text-[#113F4A] underline decoration-[#1A5C6B]/40 underline-offset-[3px] hover:decoration-[#113F4A] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A5C6B] rounded-xs ${className}`}
    >
      <span>{children}</span>
      <ExternalLink className="w-3 h-3 shrink-0 opacity-80" aria-hidden="true" />
    </a>
  );
}
