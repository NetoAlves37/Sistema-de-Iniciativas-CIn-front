import { Link } from 'react-router-dom';
import { Links } from '../../../utils/enums';
import { BTN_PRIMARIO, BTN_SECUNDARIO, CLASSE_CARTAO } from '../../compartilhado';

interface NadaPorAquiProps {
  mensagem: string;
  /** Mostra "Tentar de novo" (para erros que podem ser passageiros, como falha de rede). */
  aoTentarDeNovo?: () => void;
}

/** Cartão de "Nada por aqui": iniciativa inexistente, sem permissão ou falha ao carregar. */
export function NadaPorAqui({ mensagem, aoTentarDeNovo }: NadaPorAquiProps) {
  return (
    <div className={`${CLASSE_CARTAO} mx-auto max-w-xl text-center md:p-10`}>
      <h1 className="text-[2rem] font-light leading-10 text-cin-vermelho-texto">Nada por aqui</h1>
      <p role="alert" className="mt-3 text-base text-cin-texto">
        {mensagem}
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        {aoTentarDeNovo && (
          <button type="button" onClick={aoTentarDeNovo} className={BTN_SECUNDARIO}>
            Tentar de novo
          </button>
        )}
        <Link to={Links.INICIO} className={BTN_PRIMARIO}>
          Ir para o início
        </Link>
      </div>
    </div>
  );
}
