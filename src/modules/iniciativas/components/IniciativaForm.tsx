import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from '@cincoders/cinnamon';
import { Loader2 } from 'lucide-react';
import { type ReactNode, useEffect, useMemo } from 'react';
import {
  Controller,
  useForm,
  useWatch,
  type FieldErrors,
  type FieldPath,
} from 'react-hook-form';
import { Link } from 'react-router-dom';
import { ApiError } from '../../../services/api';
import {
  CAMPOS_FORM,
  iniciativaSchema,
  LIMITES,
  paraDadosInput,
  VALORES_NOVA,
  type IniciativaFormValues,
} from '../iniciativa.schema';
import {
  BTN_PRIMARIO,
  CampoData,
  CampoHora,
  CLASSE_ABERTURA,
  CLASSE_AJUDA,
  CLASSE_CAMPO,
  CLASSE_CONTEINER,
  CLASSE_ERRO,
  CLASSE_FOCO,
  CLASSE_ROTULO,
  CLASSE_TITULO_PAGINA,
  Eyebrow,
  TituloComDestaque,
} from '../../compartilhado';
import type { DadosIniciativaInput } from '../iniciativas.types';
import { PERIODICIDADES, ROTULO_PERIODICIDADE } from '../rotulos';
import { useTipos } from '../useTipos';
import { ComoFunciona } from './ComoFunciona';

export const MENSAGEM_REVISE = 'Revise os campos destacados.';

type NomeCampo = FieldPath<IniciativaFormValues>;

interface IniciativaFormProps {
  /** Título da página (`h1`). */
  titulo: string;
  /** Trecho do título em Light itálico. */
  destaqueTitulo?: string;
  /** Rótulo de seção acima do título. */
  eyebrow?: string;
  /** Prazos do servidor, para o cartão "Como funciona". */
  prazos?: { refinamentoDias: number; votacaoDias: number };
  /** Texto de apoio abaixo do título; pode depender da escolha de votação. */
  introducao?: ReactNode | ((comVotacao: boolean) => ReactNode);
  /** Conteúdo entre a introdução e o formulário (por exemplo, a justificativa do comitê). */
  destaque?: ReactNode;
  valoresIniciais?: IniciativaFormValues;
  rotuloEnvio: string;
  /** Envia os dados. Pode lançar `ApiError`: o 422 preenche os campos; o resto vai a `aoFalhar`. */
  aoEnviar: (dados: DadosIniciativaInput) => Promise<void>;
  /** Falha que não é de validação de campo (403, 409, rede...). Sem isto, mostra um toast. */
  aoFalhar?: (erro: unknown) => void;
  /** Mostra o botão "Cancelar" apontando para este endereço. */
  hrefCancelar?: string;
}

interface CampoProps {
  nome: NomeCampo;
  rotulo: string;
  opcional?: boolean;
  ajuda?: string;
  largura?: keyof typeof LARGURA;
  /** Várias entradas num só campo (datas e horas): rotula com `fieldset`. */
  agrupado?: boolean;
  children: ReactNode;
}

/** Larguras na grade de 6 colunas das seções: ⅓, ⅔, ½ e total. */
const LARGURA = {
  normal: 'md:col-span-2',
  largo: 'md:col-span-4',
  metade: 'md:col-span-3',
  total: 'md:col-span-6',
} as const;

/** Seção numerada do formulário: "01 O que é", com fio embaixo. */
function Secao({ numero, titulo, children }: { numero: string; titulo: string; children: ReactNode }) {
  const id = `secao-form-${numero}`;
  return (
    <section aria-labelledby={id} className="mt-12 first:mt-0">
      <h2
        id={id}
        className="mb-6 flex items-baseline gap-3 border-b border-cin-fio pb-3 text-xs font-semibold uppercase tracking-[1.5px] text-cin-preto"
      >
        <span aria-hidden="true" className="text-2xl font-light tracking-normal text-cin-vermelho-texto">
          {numero}
        </span>
        {titulo}
      </h2>
      <div className="grid grid-cols-1 gap-x-6 gap-y-6 md:grid-cols-6">{children}</div>
    </section>
  );
}

function Campo({ nome, rotulo, opcional, ajuda, largura = 'normal', agrupado, children }: CampoProps) {
  const conteudo = (
    <>
      {children}
      {ajuda && (
        <p id={`f-${nome}-ajuda`} className={CLASSE_AJUDA}>
          {ajuda}
        </p>
      )}
    </>
  );
  const sufixo = opcional && <span className="font-normal text-cin-meta"> (opcional)</span>;
  const estiloRotulo = CLASSE_ROTULO;

  return (
    <div className={LARGURA[largura]}>
      {agrupado ? (
        <fieldset>
          <legend className={estiloRotulo}>
            {rotulo}
            {sufixo}
          </legend>
          {conteudo}
        </fieldset>
      ) : (
        <>
          <label htmlFor={`f-${nome}`} className={estiloRotulo}>
            {rotulo}
            {sufixo}
          </label>
          {conteudo}
        </>
      )}
    </div>
  );
}

/**
 * Formulário de iniciativa (submissão, edição e ressubmissão). Valida no cliente com o
 * schema zod (RN-01 e RN-02), leva o foco ao primeiro campo inválido e mostra no campo os
 * erros 422 devolvidos pelo servidor.
 */
export function IniciativaForm({
  titulo,
  destaqueTitulo,
  eyebrow,
  prazos,
  introducao,
  destaque,
  valoresIniciais,
  rotuloEnvio,
  aoEnviar,
  aoFalhar,
  hrefCancelar,
}: IniciativaFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    setValue,
    getValues,
    control,
    formState: { errors, isSubmitting },
  } = useForm<IniciativaFormValues>({
    resolver: zodResolver(iniciativaSchema),
    defaultValues: valoresIniciais ?? VALORES_NOVA,
    // O foco vai ao primeiro erro na ordem da tela (ver `aoInvalido`): o foco automático segue a
    // ordem de registro, e os campos de data (Controller) se registram depois dos demais.
    shouldFocusError: false,
  });

  const comVotacao = useWatch({ control, name: 'comVotacao' });

  // Tipos do cadastro: só os ativos podem ser escolhidos. Na edição, o tipo atual continua
  // na lista mesmo que tenha sido desativado depois da submissão.
  const tipos = useTipos();
  const tipoInicial = valoresIniciais?.tipo;
  const opcoesDeTipo = useMemo(() => {
    const lista = [...tipos.ativos];
    const atual = tipos.todos.find((t) => t.code === tipoInicial);
    if (atual && !atual.ativo) lista.push(atual);
    return lista;
  }, [tipos.ativos, tipos.todos, tipoInicial]);

  // Se os tipos chegam depois da montagem, o <select> ainda não tinha a opção do valor
  // inicial: reaplica o valor para ele aparecer selecionado.
  useEffect(() => {
    if (opcoesDeTipo.length > 0) setValue('tipo', getValues('tipo'));
  }, [opcoesDeTipo, setValue, getValues]);

  /** `ajuda` é o id do texto de apoio (quando existe); o erro é ligado automaticamente. */
  const aria = (nome: NomeCampo, ajuda?: string) => {
    const descricao = [ajuda ?? null, errors[nome] ? `f-${nome}-erro` : null]
      .filter(Boolean)
      .join(' ');
    return {
      id: `f-${nome}`,
      'aria-invalid': errors[nome] ? (true as const) : undefined,
      'aria-describedby': descricao || undefined,
    };
  };

  const erro = (nome: NomeCampo) =>
    errors[nome]?.message ? (
      <p id={`f-${nome}-erro`} className={CLASSE_ERRO}>
        {errors[nome]?.message}
      </p>
    ) : null;

  const aoInvalido = (errosAtuais: FieldErrors<IniciativaFormValues>) => {
    const primeiro = CAMPOS_FORM.find((campo) => errosAtuais[campo]);
    if (primeiro) setFocus(primeiro);
    toast.error(MENSAGEM_REVISE);
  };

  const aoValido = async (valores: IniciativaFormValues) => {
    try {
      await aoEnviar(paraDadosInput(valores));
    } catch (e) {
      const porCampo = e instanceof ApiError && e.status === 422 ? e.fieldErrors : undefined;
      const mapeados = CAMPOS_FORM.filter((campo) => porCampo?.[campo]?.length);
      if (porCampo && mapeados.length > 0) {
        for (const campo of mapeados) {
          setError(campo, { type: 'server', message: porCampo[campo][0] });
        }
        setFocus(mapeados[0]);
        toast.error(MENSAGEM_REVISE);
        return;
      }
      if (aoFalhar) aoFalhar(e);
      else toast.error(e instanceof Error ? e.message : 'Não foi possível concluir a operação.');
    }
  };

  const intro = typeof introducao === 'function' ? introducao(comVotacao) : introducao;

  return (
    <div className={`${CLASSE_CONTEINER} pb-16 pt-12 md:pb-24 md:pt-16`}>
      <header className="md:max-w-[792px]">
        {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
        <h1 className={CLASSE_TITULO_PAGINA}>
          <TituloComDestaque titulo={titulo} destaque={destaqueTitulo} />
        </h1>
        {intro && <p className={`mt-4 ${CLASSE_ABERTURA}`}>{intro}</p>}
      </header>

      <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-10 lg:grid-cols-12">
      <div className="min-w-0 lg:col-span-8">
      {destaque && <div className="mb-10 [&>div]:mt-0">{destaque}</div>}

      <form noValidate onSubmit={handleSubmit(aoValido, aoInvalido)}>
        <Secao numero="01" titulo="O que é">
          <Campo nome="tipo" rotulo="Tipo">
            <select {...register('tipo')} {...aria('tipo')} className={CLASSE_CAMPO}>
              <option value="">{tipos.carregando ? 'Carregando…' : 'Selecione'}</option>
              {opcoesDeTipo.map((t) => (
                <option key={t.code} value={t.code}>
                  {t.ativo ? t.nome : `${t.nome} (desativado)`}
                </option>
              ))}
            </select>
            {erro('tipo')}
            {!tipos.carregando && opcoesDeTipo.length === 0 && (
              <p className={CLASSE_AJUDA}>
                {tipos.erro
                  ? tipos.erro.message
                  : 'Nenhum tipo de iniciativa cadastrado ainda. Peça ao comitê para cadastrar.'}
              </p>
            )}
          </Campo>

          <Campo nome="titulo" rotulo="Título" largura="largo">
            <input
              {...register('titulo')}
              {...aria('titulo')}
              maxLength={LIMITES.titulo}
              className={CLASSE_CAMPO}
            />
            {erro('titulo')}
          </Campo>

          <Campo nome="participantes" rotulo="Quantidade de participantes">
            <input
              {...register('participantes')}
              {...aria('participantes')}
              type="number"
              min={LIMITES.participantesMin}
              max={LIMITES.participantesMax}
              className={CLASSE_CAMPO}
            />
            {erro('participantes')}
          </Campo>
        </Secao>

        <Secao numero="02" titulo="Descrição">
          <Campo
            nome="resumo"
            rotulo="Descrição resumida"
            largura="total"
            ajuda="Até 280 caracteres. Aparece nas listas."
          >
            <textarea
              {...register('resumo')}
              {...aria('resumo', 'f-resumo-ajuda')}
              rows={3}
              maxLength={LIMITES.resumo}
              className={CLASSE_CAMPO}
            />
            {erro('resumo')}
          </Campo>

          <Campo nome="detalhe" rotulo="Descrição detalhada" largura="total">
            <textarea
              {...register('detalhe')}
              {...aria('detalhe')}
              rows={6}
              maxLength={LIMITES.detalhe}
              className={CLASSE_CAMPO}
            />
            {erro('detalhe')}
          </Campo>
        </Secao>

        <Secao numero="03" titulo="Quando e onde">
          <Campo nome="inicio" rotulo="Período" largura="metade" agrupado ajuda="Início e término">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Controller
                  control={control}
                  name="inicio"
                  render={({ field }) => (
                    <CampoData
                      ref={field.ref}
                      name={field.name}
                      value={field.value}
                      onValueChange={field.onChange}
                      onBlur={field.onBlur}
                      {...aria('inicio', 'f-inicio-ajuda')}
                      aria-label="Data de início"
                      className={CLASSE_CAMPO}
                    />
                  )}
                />
                {erro('inicio')}
              </div>
              <div>
                <Controller
                  control={control}
                  name="fim"
                  render={({ field }) => (
                    <CampoData
                      ref={field.ref}
                      name={field.name}
                      value={field.value}
                      onValueChange={field.onChange}
                      onBlur={field.onBlur}
                      {...aria('fim', 'f-inicio-ajuda')}
                      aria-label="Data de término"
                      className={CLASSE_CAMPO}
                    />
                  )}
                />
                {erro('fim')}
              </div>
            </div>
          </Campo>

          <Campo
            nome="horaInicio"
            rotulo="Horário"
            opcional
            largura="metade"
            agrupado
            ajuda="Sem horário, a iniciativa aparece como dia inteiro no calendário."
          >
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Controller
                  control={control}
                  name="horaInicio"
                  render={({ field }) => (
                    <CampoHora
                      ref={field.ref}
                      name={field.name}
                      value={field.value}
                      onValueChange={field.onChange}
                      onBlur={field.onBlur}
                      {...aria('horaInicio', 'f-horaInicio-ajuda')}
                      aria-label="Hora de início"
                      className={CLASSE_CAMPO}
                    />
                  )}
                />
                {erro('horaInicio')}
              </div>
              <div>
                <Controller
                  control={control}
                  name="horaFim"
                  render={({ field }) => (
                    <CampoHora
                      ref={field.ref}
                      name={field.name}
                      value={field.value}
                      onValueChange={field.onChange}
                      onBlur={field.onBlur}
                      {...aria('horaFim', 'f-horaInicio-ajuda')}
                      aria-label="Hora de término"
                      className={CLASSE_CAMPO}
                    />
                  )}
                />
                {erro('horaFim')}
              </div>
            </div>
          </Campo>

          <Campo nome="periodicidade" rotulo="Periodicidade">
            <select
              {...register('periodicidade')}
              {...aria('periodicidade')}
              className={CLASSE_CAMPO}
            >
              <option value="">Selecione</option>
              {PERIODICIDADES.map((p) => (
                <option key={p} value={p}>
                  {ROTULO_PERIODICIDADE[p]}
                </option>
              ))}
            </select>
            {erro('periodicidade')}
          </Campo>

          <Campo nome="espaco" rotulo="Espaço utilizado" largura="largo">
            <input
              {...register('espaco')}
              {...aria('espaco')}
              maxLength={LIMITES.espaco}
              placeholder="Ex.: Auditório do CIn"
              className={CLASSE_CAMPO}
            />
            {erro('espaco')}
          </Campo>
        </Secao>

        <Secao numero="04" titulo="Quem organiza">
          <Campo nome="organizadores" rotulo="Organizadores" largura="total">
            <input
              {...register('organizadores')}
              {...aria('organizadores')}
              maxLength={LIMITES.organizadores}
              placeholder="Nomes separados por vírgula"
              className={CLASSE_CAMPO}
            />
            {erro('organizadores')}
          </Campo>

          <Campo nome="membros" rotulo="Membros" opcional largura="total">
            <input
              {...register('membros')}
              {...aria('membros')}
              maxLength={LIMITES.membros}
              placeholder="Nomes separados por vírgula"
              className={CLASSE_CAMPO}
            />
            {erro('membros')}
          </Campo>
        </Secao>

        <Secao numero="05" titulo="Votação">
          <div className="md:col-span-6">
            <label className="flex cursor-pointer items-start gap-3 text-base font-semibold text-cin-preto">
              <input
                {...register('comVotacao')}
                {...aria('comVotacao', 'f-comVotacao-ajuda')}
                type="checkbox"
                className={`mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-cin-vermelho ${CLASSE_FOCO}`}
              />
              Enviar para votação geral (tela de like e dislike)
            </label>
            <p id="f-comVotacao-ajuda" className={`${CLASSE_AJUDA} ml-8`}>
              Se desmarcar, a iniciativa vai direto para o comitê ao fim do prazo de sugestões, sem
              votação.
            </p>
          </div>
        </Secao>

        <div className="mt-12 flex flex-col gap-4 border-t border-cin-fio pt-8 md:flex-row md:items-center md:justify-end md:gap-8">
          {hrefCancelar && (
            <Link
              to={hrefCancelar}
              className={`py-3 text-center text-[13px] font-semibold uppercase tracking-[1px] text-cin-texto hover:text-cin-preto hover:underline ${CLASSE_FOCO}`}
            >
              Cancelar
            </Link>
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            className={`${BTN_PRIMARIO} w-full md:w-auto`}
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {rotuloEnvio}
          </button>
        </div>
      </form>
      </div>

      <div className="lg:col-span-3 lg:col-start-10">
        <div className="lg:sticky lg:top-24">
          <ComoFunciona prazos={prazos} comVotacao={comVotacao} />
        </div>
      </div>
      </div>
    </div>
  );
}
