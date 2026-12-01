import { CLASSE_CONTEINER, CLASSE_FOCO, CabecalhoPagina, Eyebrow } from '../../modules/compartilhado';

/**
 * Índice "Nesta página": aponta para os ids dos títulos. Os rótulos são curtos e diferentes
 * dos títulos, para o mesmo texto não aparecer duas vezes na página.
 */
const SECOES = [
  { id: 'priv-dados', titulo: 'Dados usados' },
  { id: 'priv-para-que', titulo: 'Finalidade' },
  { id: 'priv-nao-exibe', titulo: 'O que fica oculto' },
  { id: 'priv-controlador', titulo: 'Controlador' },
  { id: 'priv-direitos', titulo: 'Seus direitos' },
];

/** Aviso de privacidade (HU-24, RNF-01): página estática. */
export default function PrivacidadePage() {
  return (
    <div className={`${CLASSE_CONTEINER} pb-16 pt-12 md:pb-24 md:pt-16`}>
      <CabecalhoPagina
        eyebrow="Aviso de privacidade"
        titulo="Privacidade"
        abertura="Como o Sistema de Iniciativas do CIn/UFPE trata os seus dados pessoais."
      />

      <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-10 lg:grid-cols-12">
        <nav aria-labelledby="priv-indice" className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24">
            <Eyebrow como="h2" id="priv-indice" className="mb-4">
              Nesta página
            </Eyebrow>
            <ul className="space-y-1 border-l border-cin-fio">
              {SECOES.map((secao) => (
                <li key={secao.id}>
                  <a
                    href={`#${secao.id}`}
                    className={`-ml-px block border-l-2 border-transparent py-1.5 pl-4 text-sm text-cin-texto hover:border-cin-vermelho-texto hover:text-cin-vermelho-texto ${CLASSE_FOCO}`}
                  >
                    {secao.titulo}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <div className="space-y-12 text-base leading-7 text-cin-texto lg:col-span-6 lg:col-start-5">
        <section aria-labelledby="priv-dados">
          <h2 id="priv-dados" className="mb-4 scroll-mt-24 text-2xl font-light leading-8 text-cin-vermelho-texto">
            Quais dados o sistema usa
          </h2>
          <ul className="list-disc space-y-3 pl-6 marker:text-cin-vermelho-texto">
            <li>
              O seu identificador, o seu nome e o seu perfil (aluno, professor, comitê avaliador ou
              administrador), que vêm do login institucional.
            </li>
            <li>
              O conteúdo que você registra no sistema: as iniciativas que submete, os comentários
              (sugestões) que escreve e os votos que dá.
            </li>
          </ul>
        </section>

        <section aria-labelledby="priv-para-que">
          <h2 id="priv-para-que" className="mb-4 scroll-mt-24 text-2xl font-light leading-8 text-cin-vermelho-texto">
            Para que esses dados servem
          </h2>
          <ul className="list-disc space-y-3 pl-6 marker:text-cin-vermelho-texto">
            <li>Identificar a autoria das iniciativas e dos comentários.</li>
            <li>Controlar as permissões de cada pessoa (editar, votar, decidir).</li>
            <li>Exibir o seu nome nas suas contribuições.</li>
          </ul>
        </section>

        <section aria-labelledby="priv-nao-exibe">
          <h2 id="priv-nao-exibe" className="mb-4 scroll-mt-24 text-2xl font-light leading-8 text-cin-vermelho-texto">
            O que não é exibido
          </h2>
          <p>
            O seu e-mail e o seu contato não são guardados nem exibidos pelo sistema. Outras pessoas
            veem apenas o seu nome e o seu perfil.
          </p>
        </section>

        <section aria-labelledby="priv-controlador">
          <h2 id="priv-controlador" className="mb-4 scroll-mt-24 text-2xl font-light leading-8 text-cin-vermelho-texto">
            Quem é o controlador
          </h2>
          <p>O controlador dos dados é o Centro de Informática (CIn) da UFPE.</p>
        </section>

        <section aria-labelledby="priv-direitos">
          <h2 id="priv-direitos" className="mb-4 scroll-mt-24 text-2xl font-light leading-8 text-cin-vermelho-texto">
            Como exercer os seus direitos
          </h2>
          <p>
            Para exercer os seus direitos como titular dos dados (acesso, correção, eliminação e
            demais previstos na LGPD), escreva para{' '}
            <a
              href="mailto:privacidade@cin.ufpe.br"
              className={`font-semibold text-cin-vermelho-texto underline underline-offset-2 ${CLASSE_FOCO}`}
            >
              privacidade@cin.ufpe.br
            </a>
            .
          </p>
          <p className="mt-4 text-sm text-cin-meta">
            Endereço provisório, a confirmar pelo CIn.
          </p>
        </section>
      </div>

      </div>
    </div>
  );
}