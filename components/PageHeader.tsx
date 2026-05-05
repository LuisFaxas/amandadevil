import { ReactNode } from "react";

interface Props {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({ eyebrow, title, description, actions }: Props) {
  return (
    <header className="mb-8 md:mb-10">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <p className="editorial-heading mb-2">{eyebrow}</p>
          <h1 className="display-serif text-4xl md:text-5xl text-pearl leading-tight">
            {title}
          </h1>
          {description && (
            <p className="mt-3 text-sm text-ash max-w-2xl leading-relaxed">
              {description}
            </p>
          )}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      <div className="divider" />
    </header>
  );
}
