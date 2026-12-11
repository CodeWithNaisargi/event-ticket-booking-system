import { ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-white/10 bg-[#11141B]/60 p-12 text-center flex flex-col items-center">
      <div className="w-12 h-12 rounded-2xl bg-[#1C212D] border border-white/10 flex items-center justify-center text-[#9CA3AF] mb-4">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-[#F3F4F6]">{title}</h3>
      <p className="text-sm text-[#9CA3AF] mt-1 max-w-md">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
