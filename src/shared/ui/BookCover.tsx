interface BookCoverProps {
  url: string | null;
  title: string;
  className?: string;
}

export function BookCover({ url, title, className = '' }: BookCoverProps) {
  const base = `aspect-[2/3] rounded-lg bg-slate-200 dark:bg-slate-700 ${className}`;

  if (!url) {
    return (
      <div className={`${base} flex items-center justify-center p-2 text-center text-xs`}>
        Без обкладинки
      </div>
    );
  }

  return <img src={url} alt={`Обкладинка: ${title}`} loading="lazy" className={`${base} object-cover`} />;
}
