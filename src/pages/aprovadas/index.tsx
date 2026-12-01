import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CartaoAprovada, useAprovadas } from '../../modules/divulgacao';
import { type TipoIniciativa, useTipos } from '../../modules/iniciativas';
import {
  BTN_SECUNDARIO,
  CLASSE_CAMPO,
  CLASSE_CONTEINER,
  CabecalhoPagina,
} from '../../modules/compartilhado';
import { Links } from '../../utils/enums';

/** Iniciativas aprovadas (HU-18): busca e tipo no servidor, cartões e "Ver mais". */
export default function AprovadasPage() {
  const [busca, setBusca] = useState('');
  const [tipo, setTipo] = useState<TipoIniciativa | ''>('');
  const { todos: tipos } = useTipos();
  const { items, isLoading, isLoadingMore, error, temMais, verMais, reload } = useAprovadas({
    busca,
    tipo,
  });

  return (
    <div className={`${CLASSE_CONTEINER} pb-16 pt-12 md:pb-24 md:pt-16`}>
      <CabecalhoPagina
        eyebrow="Agenda do CIn"
        titulo="Iniciativas aprovadas"
        destaque="aprovadas"
        abertura="Todas as iniciativas aprovadas pelo comitê, visíveis a qualquer usuário do sistema."
        acao={
          <Link to={Links.CALENDARIO} className={BTN_SECUNDARIO}>
            Ver no calendário
          </Link>
        }
      />

      <div className="mb-8 mt-12 flex flex-col gap-4 border-b border-cin-fio pb-8 md:flex-row">
        <input
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar por título, organizador ou espaço"
          aria-label="Buscar"
          className={`${CLASSE_CAMPO} md:max-w-md`}
        />
        <select
          value={tipo}
          onChange={(e) => setTipo(e.target.value as TipoIniciativa | '')}
          aria-label="Filtrar por tipo"
          className={`${CLASSE_CAMPO} md:w-64`}
        >
          <option value="">Todos os tipos</option>
          {tipos.map((t) => (
            <option key={t.code} value={t.code}>
              {t.nome}
            </option>
          ))}
        </select>
      </div>

      <div aria-live="polite" aria-busy={isLoading}>
        {isLoading && <p className="py-4 text-cin-texto">Carregando…</p>}

        {!isLoading && error && items.length === 0 && (
          <div role="alert" className="flex flex-col items-start gap-4 py-2">
            <p className="font-semibold text-cin-vermelho-texto">{error.message}</p>
            <button type="button" onClick={reload} className={BTN_SECUNDARIO}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Tentar de novo
            </button>
          </div>
        )}

        {!isLoading && !error && items.length === 0 && (
          <p className="py-4 text-cin-texto">Nenhuma iniciativa aprovada corresponde à busca.</p>
        )}

        {items.length > 0 && (
          <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((iniciativa) => (
              <li key={iniciativa.id} className="flex">
                <CartaoAprovada iniciativa={iniciativa} />
              </li>
            ))}
          </ul>
        )}

        {error && items.length > 0 && (
          <p role="alert" className="mt-4 text-sm font-semibold text-cin-vermelho-texto">
            {error.message}
          </p>
        )}
      </div>

      {temMais && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={verMais}
            disabled={isLoadingMore}
            className={`${BTN_SECUNDARIO} w-full md:w-auto`}
          >
            {isLoadingMore ? 'Carregando…' : 'Ver mais'}
          </button>
        </div>
      )}
    </div>
  );
}
