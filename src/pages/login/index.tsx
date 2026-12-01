import { Text } from '@cincoders/cinnamon';
import { LogIn } from 'lucide-react';
import type { AuthContextProps } from 'react-oidc-context';
import cinLogo from '../../assets/icons/cin-logo.svg';
import { BTN_PRIMARIO, Eyebrow } from '../../modules/compartilhado';

interface LoginPageProps {
  auth: AuthContextProps;
}

const ETAPAS = ['Proponha', 'Sugira', 'Vote'];

export default function LoginPage({ auth }: LoginPageProps) {
  const handleLogin = () => {
    auth.signinRedirect();
  };

  const isActionDisabled = auth.isLoading || auth.activeNavigator !== undefined;

  return (
    <div className="grid min-h-screen bg-cin-fundo font-cin lg:grid-cols-12">
      {/* Painel da marca: vermelho-escuro, 7 colunas no desktop. */}
      <section
        aria-label="Sistema de Iniciativas do CIn"
        className="flex flex-col justify-between gap-12 bg-cin-vermelho-escuro px-6 py-10 text-white md:px-12 lg:col-span-7 lg:px-[120px] lg:py-24"
      >
        <img
          src={cinLogo}
          alt="CIn UFPE Logo"
          className="h-12 w-auto self-start brightness-0 invert lg:h-14"
        />

        <div>
          <Eyebrow tom="branco" className="mb-6">
            Sistema de iniciativas
          </Eyebrow>
          <p className="text-[2rem] font-light leading-10 lg:text-[3.5rem] lg:leading-[64px]">
            Ideias da comunidade, <em className="font-light italic">decididas</em> em conjunto.
          </p>
          <p className="mt-6 hidden max-w-[480px] text-lg leading-7 text-white/90 md:block">
            Proponha atividades para o CIn, receba sugestões, colete votos e acompanhe a análise
            do comitê.
          </p>

          <ol className="mt-16 hidden max-w-[480px] grid-cols-3 gap-6 md:grid">
            {ETAPAS.map((etapa, i) => (
              <li key={etapa} className="border-b border-white/40 pb-3">
                <span aria-hidden="true" className="block text-2xl font-light">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="mt-2 block text-xs font-semibold uppercase tracking-[1.5px]">
                  {etapa}
                </span>
              </li>
            ))}
          </ol>
        </div>

        <p className="hidden text-sm text-white/85 lg:block">Centro de Informática · UFPE</p>
      </section>

      {/* Acesso: 5 colunas no desktop. O Text da cinnamon continua como estava. */}
      <section
        aria-label="Acesso"
        className="flex flex-col justify-center px-6 py-12 md:px-12 lg:col-span-5 lg:px-24"
      >
        <div className="w-full max-w-[384px] space-y-8">
          <Eyebrow>Acesso</Eyebrow>
          <div>
            <Text as="h2" variant="title">
              {'Sistema de Iniciativas CIn'}
            </Text>
            <Text as="p" variant="description">
              Acesse com sua conta institucional do CIn para continuar.
            </Text>
          </div>

          {auth.error && (
            <div className="border-l-4 border-cin-vermelho bg-cin-cinza px-4 py-3">
              <Text variant="alarm" className="mt-0 text-red-700 dark:text-red-400">
                Ocorreu um erro ao tentar autenticar: {auth.error.message}
              </Text>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogin}
            disabled={isActionDisabled}
            className={`${BTN_PRIMARIO} w-full`}
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            Entrar
          </button>
        </div>
        <p className="mt-16 text-sm text-cin-texto lg:hidden">Centro de Informática · UFPE</p>
      </section>
    </div>
  );
}
