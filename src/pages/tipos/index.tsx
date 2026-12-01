import { useState } from 'react';
import { toast } from '@cincoders/cinnamon';
import { RefreshCw } from 'lucide-react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import {
  BTN_SECUNDARIO,
  CLASSE_CONTEINER,
  CLASSE_LINK_ACAO,
  CabecalhoPagina,
  Eyebrow,
} from '../../modules/compartilhado';
import {
  FormularioTipo,
  type TipoCadastro,
  TipoChip,
  tiposApi,
  useTipos,
} from '../../modules/iniciativas';

const COR_INICIAL = '#3B82F6';

/**
 * Tipos de iniciativa (comitê e ADMIN): cadastrar, renomear, trocar a cor, ativar e desativar
 * e excluir (só sem iniciativas associadas). Toda mudança fica no log de auditoria do banco.
 */
export default function TiposPage() {
  const { todos, carregando, erro, recarregar } = useTipos();
  const [editando, setEditando] = useState<number | null>(null);
  const [excluindo, setExcluindo] = useState<TipoCadastro | null>(null);
  // Remonta o formulário de cadastro vazio depois de salvar.
  const [chaveNovo, setChaveNovo] = useState(0);

  const cadastrar = async (valores: { nome: string; cor: string }) => {
    const criado = await tiposApi.cadastrar(valores);
    await recarregar();
    setChaveNovo((n) => n + 1);
    toast.success(`Tipo "${criado.nome}" cadastrado.`);
  };

  const salvarEdicao = async (tipo: TipoCadastro, valores: { nome: string; cor: string }) => {
    await tiposApi.alterar(tipo.id, valores);
    await recarregar();
    setEditando(null);
    toast.success('Tipo alterado.');
  };

  const alternarAtivo = async (tipo: TipoCadastro) => {
    try {
      await tiposApi.alterar(tipo.id, { ativo: !tipo.ativo });
      await recarregar();
      toast.success(tipo.ativo ? `"${tipo.nome}" desativado.` : `"${tipo.nome}" ativado.`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Não foi possível alterar o tipo.');
    }
  };

  const excluir = async (tipo: TipoCadastro) => {
    try {
      await tiposApi.excluir(tipo.id);
      await recarregar();
      toast.success(`"${tipo.nome}" excluído.`);
    } catch (e) {
      // 409: alguém associou uma iniciativa ao tipo nesse meio-tempo.
      toast.error(e instanceof Error ? e.message : 'Não foi possível excluir o tipo.');
      await recarregar();
    }
  };

  return (
    <div className={`${CLASSE_CONTEINER} pb-16 pt-12 md:pb-24 md:pt-16`}>
      <CabecalhoPagina
        eyebrow="Administração"
        titulo="Tipos de iniciativa"
        destaque="iniciativa"
        abertura="Os tipos ativos aparecem para escolha ao submeter uma iniciativa. Um tipo com iniciativas associadas não pode ser excluído, mas pode ser desativado."
      />

      <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="titulo-novo"
          className="self-start rounded-lg bg-cin-cinza-suave p-6 md:p-8 lg:col-span-4"
        >
          <Eyebrow como="h2" id="titulo-novo" className="mb-6">
            Novo tipo
          </Eyebrow>
          <FormularioTipo
            key={chaveNovo}
            valoresIniciais={{ nome: '', cor: COR_INICIAL }}
            rotuloEnvio="Cadastrar"
            aoEnviar={cadastrar}
          />
        </section>

        <section aria-labelledby="titulo-lista" className="min-w-0 lg:col-span-8">
          <Eyebrow como="h2" id="titulo-lista" className="mb-6">
            Tipos cadastrados
          </Eyebrow>

          <div aria-live="polite">
            {carregando && <p className="py-4 text-cin-texto">Carregando…</p>}
            {!carregando && erro && (
              <div role="alert" className="flex flex-wrap items-center gap-4 py-2">
                <p className="font-semibold text-cin-vermelho-texto">{erro.message}</p>
                <button type="button" onClick={() => void recarregar()} className={BTN_SECUNDARIO}>
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  Tentar de novo
                </button>
              </div>
            )}
            {!carregando && !erro && todos.length === 0 && (
              <p className="py-4 text-cin-texto">
                Nenhum tipo cadastrado ainda. Enquanto não houver um tipo ativo, ninguém consegue
                submeter iniciativas.
              </p>
            )}
          </div>

          {todos.length > 0 && (
            <div className="overflow-x-auto rounded-lg bg-cin-superficie shadow-cin">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-cin-fio bg-cin-cinza-suave text-cin-texto">
                  <tr>
                    <th scope="col" className="px-4 py-4 font-semibold">
                      Tipo
                    </th>
                    <th scope="col" className="px-4 py-4 font-semibold">
                      Código
                    </th>
                    <th scope="col" className="px-4 py-4 font-semibold">
                      Iniciativas
                    </th>
                    <th scope="col" className="px-4 py-4 font-semibold">
                      Situação
                    </th>
                    <th scope="col" className="px-4 py-4 font-semibold">
                      <span className="sr-only">Ações</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cin-fio text-cin-preto">
                  {todos.map((tipo) =>
                    editando === tipo.id ? (
                      <tr key={tipo.id}>
                        <td colSpan={5} className="px-4 py-4">
                          <FormularioTipo
                            compacto
                            valoresIniciais={{ nome: tipo.nome, cor: tipo.cor }}
                            rotuloEnvio="Salvar"
                            aoEnviar={(valores) => salvarEdicao(tipo, valores)}
                            aoCancelar={() => setEditando(null)}
                          />
                        </td>
                      </tr>
                    ) : (
                      <tr key={tipo.id} className={tipo.ativo ? '' : 'text-cin-meta'}>
                        <th scope="row" className="px-4 py-5 font-normal">
                          <TipoChip tipo={tipo.code} />
                        </th>
                        <td className="px-4 py-5 font-mono text-xs">{tipo.code}</td>
                        <td className="px-4 py-5">{tipo.iniciativas}</td>
                        <td className="px-4 py-5">{tipo.ativo ? 'Ativo' : 'Desativado'}</td>
                        <td className="px-4 py-5">
                          <div className="flex flex-nowrap items-center justify-end gap-3 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setEditando(tipo.id)}
                              aria-label={`Editar ${tipo.nome}`}
                              className={CLASSE_LINK_ACAO}
                            >
                              Editar
                            </button>
                            <span aria-hidden="true" className="text-cin-borda-campo">
                              ·
                            </span>
                            <button
                              type="button"
                              onClick={() => void alternarAtivo(tipo)}
                              aria-label={`${tipo.ativo ? 'Desativar' : 'Ativar'} ${tipo.nome}`}
                              className={CLASSE_LINK_ACAO}
                            >
                              {tipo.ativo ? 'Desativar' : 'Ativar'}
                            </button>
                            <span aria-hidden="true" className="text-cin-borda-campo">
                              ·
                            </span>
                            <button
                              type="button"
                              onClick={() => setExcluindo(tipo)}
                              disabled={tipo.iniciativas > 0}
                              aria-label={`Excluir ${tipo.nome}`}
                              title={
                                tipo.iniciativas > 0
                                  ? 'Há iniciativas associadas: não pode ser excluído (só desativado).'
                                  : undefined
                              }
                              aria-describedby={tipo.iniciativas > 0 ? `em-uso-${tipo.id}` : undefined}
                              className={`${CLASSE_LINK_ACAO} disabled:text-cin-meta disabled:no-underline disabled:opacity-100`}
                            >
                              Excluir
                            </button>
                            {tipo.iniciativas > 0 && (
                              <span id={`em-uso-${tipo.id}`} className="sr-only">
                                Não pode ser excluído porque há iniciativas associadas.
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
      <ConfirmDialog
        open={excluindo !== null}
        onOpenChange={(aberto) => {
          if (!aberto) setExcluindo(null);
        }}
        onConfirm={() => {
          if (excluindo) void excluir(excluindo);
          setExcluindo(null);
        }}
        title="Excluir tipo?"
        description={
          excluindo
            ? `O tipo "${excluindo.nome}" será excluído. A exclusão fica registrada no log.`
            : ''
        }
        confirmLabel="Excluir"
      />
    </div>
  );
}
