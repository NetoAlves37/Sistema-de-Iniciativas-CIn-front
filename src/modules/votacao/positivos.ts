/** Percentual de likes sobre o total de votos (0 sem votos). */
export function percentualPositivos(likes: number, dislikes: number): number {
  const total = likes + dislikes;
  return total ? Math.round((likes / total) * 100) : 0;
}
