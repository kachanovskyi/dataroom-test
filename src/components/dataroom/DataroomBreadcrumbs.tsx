type Breadcrumb = {
  id: string | null;
  label: string;
};

type DataroomBreadcrumbsProps = {
  breadcrumbs: Breadcrumb[];
  onSelectFolder: (id: string | null) => void;
};

export function DataroomBreadcrumbs({
  breadcrumbs,
  onSelectFolder,
}: DataroomBreadcrumbsProps) {
  return (
    <div className="mb-4 text-[14px] text-dr-muted flex items-center flex-wrap gap-1">
      {breadcrumbs.map((crumb, index) => {
        const isLast = index === breadcrumbs.length - 1;

        return (
          <span
            key={crumb.id ?? `room-${index}`}
            className="flex items-center"
          >
            {index > 0 && <span className="mx-1">›</span>}

            {isLast ? (
              <span className="font-medium text-dr-text">{crumb.label}</span>
            ) : (
              <button
                type="button"
                onClick={() => onSelectFolder(crumb.id)}
                className="hover:text-dr-text"
              >
                {crumb.label}
              </button>
            )}
          </span>
        );
      })}
    </div>
  );
}
