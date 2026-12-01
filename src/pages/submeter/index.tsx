import { toast } from '@cincoders/cinnamon';
import { useNavigate } from 'react-router-dom';
import { useMe } from '../../modules/identidade';
import {
  type DadosIniciativaInput,
  IniciativaForm,
  useCriarIniciativa,
} from '../../modules/iniciativas';
import { linkDetalhe } from '../../utils/enums';

/** `/iniciativas/nova`: submissão direta (sem rascunho e sem fotos). */
export default function SubmeterPage() {
  const { me } = useMe();
  const navigate = useNavigate();
  const { executar } = useCriarIniciativa();

  const introducao = (comVotacao: boolean) => {
    const prazos = me?.prazos;
    if (!prazos) return 'Preencha os campos e submeta.';
    const refinamento = `A iniciativa fica ${prazos.refinamentoDias} dia(s) aberta a sugestões`;
    return comVotacao
      ? `Preencha os campos e submeta. ${refinamento} e depois ${prazos.votacaoDias} dia(s) em votação, antes de ir para o comitê.`
      : `Preencha os campos e submeta. ${refinamento} e depois segue para o comitê, sem votação.`;
  };

  const aoEnviar = async (dados: DadosIniciativaInput) => {
    const criada = await executar(dados);
    toast.success('Iniciativa submetida e aberta a sugestões');
    navigate(linkDetalhe(criada.id));
  };

  return (
    <IniciativaForm
      eyebrow="Nova iniciativa"
      titulo="Submeter iniciativa"
      destaqueTitulo="iniciativa"
      prazos={me?.prazos}
      introducao={introducao}
      rotuloEnvio="Submeter iniciativa"
      aoEnviar={aoEnviar}
    />
  );
}
