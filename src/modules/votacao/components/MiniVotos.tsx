import { ThumbsDown, ThumbsUp } from 'lucide-react';

/** Contagem compacta de likes e dislikes, para listas e tabelas. */
export function MiniVotos({ likes, dislikes }: { likes: number; dislikes: number }) {
  return (
    <span className="inline-flex items-center gap-4 text-sm font-semibold text-cin-preto">
      <span className="inline-flex items-center gap-1.5" title="Likes">
        <ThumbsUp className="h-4 w-4 text-cin-texto" strokeWidth={1.75} aria-hidden="true" />
        <span className="sr-only">Likes:</span>
        {likes}
      </span>
      <span className="inline-flex items-center gap-1.5" title="Dislikes">
        <ThumbsDown className="h-4 w-4 text-cin-texto" strokeWidth={1.75} aria-hidden="true" />
        <span className="sr-only">Dislikes:</span>
        {dislikes}
      </span>
    </span>
  );
}
