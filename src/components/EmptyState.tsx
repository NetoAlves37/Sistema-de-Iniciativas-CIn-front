import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="py-4">
      <Icon className="mx-auto mb-4 h-12 w-12 text-cin-vermelho-texto" strokeWidth={1.25} />
      <h3 className="text-xl font-semibold leading-7 text-cin-preto">{title}</h3>
      <p className="mt-2 text-base text-cin-texto">{description}</p>
      {action}
    </div>
  );
}
