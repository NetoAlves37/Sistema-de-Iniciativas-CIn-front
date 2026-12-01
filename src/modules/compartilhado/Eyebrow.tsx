import type { ElementType, ReactNode } from 'react';

interface EyebrowProps {
  children: ReactNode;
  /** Elemento HTML (padrão `p`); use `h2` quando o rótulo for o título da seção. */
  como?: ElementType;
  id?: string;
  /** Classe da cor do texto e do fio (padrão: vermelho; `branco` para fundos vermelhos). */
  tom?: 'vermelho' | 'branco';
  className?: string;
}

/**
 * Rótulo de seção ("eyebrow"), como o "RECENTES" do portal do CIn: 12 px, peso 600,
 * caixa-alta, espaçamento de 1,5 px e um fio de 32×2 px logo abaixo.
 */
export function Eyebrow({ children, como: Tag = 'p', id, tom = 'vermelho', className = '' }: EyebrowProps) {
  const cor =
    tom === 'branco'
      ? 'text-white after:bg-white'
      : 'text-cin-vermelho-texto after:bg-cin-vermelho-texto';
  return (
    <Tag
      id={id}
      className={`text-xs font-semibold uppercase leading-4 tracking-[1.5px] after:mt-2 after:block after:h-0.5 after:w-8 after:content-[''] ${cor} ${className}`}
    >
      {children}
    </Tag>
  );
}
