import { Clock } from 'lucide-react';
import { type ComponentPropsWithoutRef, forwardRef, useEffect, useRef, useState } from 'react';
import { ehHora24h, mascararHora } from './entradaDataHora';
import { CLASSE_FOCO } from './estilos';
import { PopupCampo } from './PopupCampo';

type CampoHoraProps = Omit<
  ComponentPropsWithoutRef<'input'>,
  'type' | 'value' | 'defaultValue' | 'onChange'
> & {
  /** Hora `HH:mm` (ou o texto incompleto que a pessoa digitou); vazio = sem horário. */
  value: string;
  onValueChange: (valor: string) => void;
};

type Modo = 'hora' | 'minuto';

const CLASSE_BOTAO_ICONE = `absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1.5 text-cin-meta hover:text-cin-vermelho-texto disabled:cursor-not-allowed ${CLASSE_FOCO}`;

/** Mostrador: 224px de lado, centro em 112. Anel externo e interno (horas 00 e 13–23). */
const TAMANHO = 224;
const CENTRO = TAMANHO / 2;
const RAIO_EXTERNO = 90;
const RAIO_INTERNO = 58;

const doisDigitos = (n: number) => String(n).padStart(2, '0');

interface Marca {
  valor: number;
  texto: string;
  raio: number;
  /** Posição no mostrador, de 0 a 11 (0 = topo, sentido horário). */
  posicao: number;
}

/** Anel externo 12, 1–11; anel interno 00, 13–23 (como o relógio 24h do Android). */
const MARCAS_HORA: Marca[] = Array.from({ length: 24 }, (_, i) => {
  const posicao = i % 12;
  const externo = i >= 1 && i <= 12;
  return {
    valor: i,
    texto: externo ? String(i) : doisDigitos(i),
    raio: externo ? RAIO_EXTERNO : RAIO_INTERNO,
    posicao,
  };
});

const MARCAS_MINUTO: Marca[] = Array.from({ length: 12 }, (_, i) => ({
  valor: i * 5,
  texto: doisDigitos(i * 5),
  raio: RAIO_EXTERNO,
  posicao: i,
}));

function coordenadas(posicao: number, raio: number) {
  const angulo = (posicao / 12) * 2 * Math.PI - Math.PI / 2;
  return { x: CENTRO + raio * Math.cos(angulo), y: CENTRO + raio * Math.sin(angulo) };
}

/** Hora e minuto do valor atual; sem hora válida, `null`. */
function partes(valor: string): { hora: number; minuto: number } | null {
  if (!ehHora24h(valor)) return null;
  const [hora, minuto] = valor.split(':').map(Number);
  return { hora, minuto };
}

/**
 * Hora no padrão brasileiro (24h, `hh:mm`), digitada ou escolhida num relógio analógico:
 * primeiro a hora (anel externo 1–12, interno 13–23 e 00), depois o minuto (de 5 em 5).
 * Substitui o `<input type="time">`, cujo formato segue o idioma do navegador (AM/PM num
 * navegador em inglês) e não pode ser fixado pela página. O valor continua `HH:mm`.
 */
export const CampoHora = forwardRef<HTMLInputElement, CampoHoraProps>(function CampoHora(
  { value, onValueChange, className, disabled, ...props },
  ref,
) {
  const [aberto, setAberto] = useState(false);
  const [modo, setModo] = useState<Modo>('hora');
  const ancora = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const mostrador = useRef<HTMLDivElement>(null);

  const atual = partes(value);
  const marcas = modo === 'hora' ? MARCAS_HORA : MARCAS_MINUTO;
  const selecionada =
    atual === null
      ? undefined
      : marcas.find((m) => m.valor === (modo === 'hora' ? atual.hora : atual.minuto));

  // Ao abrir ou trocar de modo, o foco vai para o número escolhido (ou o primeiro).
  useEffect(() => {
    if (!aberto) return;
    const alvo =
      mostrador.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]') ??
      mostrador.current?.querySelector<HTMLButtonElement>('button');
    alvo?.focus();
  }, [aberto, modo]);

  function abrir() {
    setModo('hora');
    setAberto((a) => !a);
  }

  function fechar(devolverFoco: boolean) {
    setAberto(false);
    if (devolverFoco) botao.current?.focus();
  }

  function escolher(marca: Marca) {
    if (modo === 'hora') {
      onValueChange(`${doisDigitos(marca.valor)}:${doisDigitos(atual?.minuto ?? 0)}`);
      setModo('minuto');
    } else {
      onValueChange(`${doisDigitos(atual?.hora ?? 0)}:${doisDigitos(marca.valor)}`);
      fechar(true);
    }
  }

  const rotulo = props['aria-label'];
  const ponteiro = selecionada && coordenadas(selecionada.posicao, selecionada.raio);
  const classeCabecalho = (ativo: boolean) =>
    `cursor-pointer rounded px-2 py-1 text-3xl font-light tabular-nums ${
      ativo ? 'bg-cin-cinza-suave text-cin-vermelho-texto' : 'text-cin-preto'
    } ${CLASSE_FOCO}`;

  return (
    <div ref={ancora} className="relative">
      <input
        {...props}
        ref={ref}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder="hh:mm"
        maxLength={5}
        disabled={disabled}
        value={value}
        onChange={(e) => onValueChange(mascararHora(e.target.value))}
        className={`${className ?? ''} pr-11`}
      />
      <button
        ref={botao}
        type="button"
        disabled={disabled}
        aria-label={rotulo ? `Escolher horário: ${rotulo}` : 'Escolher horário'}
        aria-haspopup="dialog"
        aria-expanded={aberto}
        onClick={abrir}
        className={CLASSE_BOTAO_ICONE}
      >
        <Clock className="h-5 w-5" aria-hidden="true" />
      </button>
      <PopupCampo
        aberto={aberto}
        aoFechar={fechar}
        ancora={ancora}
        rotulo={rotulo ? `Relógio: ${rotulo}` : 'Relógio'}
      >
        <div className="flex flex-col items-center gap-2 p-1">
          <div className="flex items-center gap-1" aria-live="polite">
            <button
              type="button"
              aria-label="Escolher a hora"
              aria-pressed={modo === 'hora'}
              onClick={() => setModo('hora')}
              className={classeCabecalho(modo === 'hora')}
            >
              {atual ? doisDigitos(atual.hora) : '--'}
            </button>
            <span className="text-3xl font-light text-cin-meta" aria-hidden="true">
              :
            </span>
            <button
              type="button"
              aria-label="Escolher os minutos"
              aria-pressed={modo === 'minuto'}
              onClick={() => setModo('minuto')}
              className={classeCabecalho(modo === 'minuto')}
            >
              {atual ? doisDigitos(atual.minuto) : '--'}
            </button>
          </div>

          <div
            ref={mostrador}
            role="group"
            aria-label={modo === 'hora' ? 'Horas' : 'Minutos'}
            className="relative rounded-full bg-cin-cinza-suave"
            style={{ width: TAMANHO, height: TAMANHO }}
          >
            <svg
              aria-hidden="true"
              width={TAMANHO}
              height={TAMANHO}
              className="pointer-events-none absolute inset-0"
            >
              <circle cx={CENTRO} cy={CENTRO} r={3} fill="var(--cin-vermelho-texto)" />
              {ponteiro && (
                <line
                  x1={CENTRO}
                  y1={CENTRO}
                  x2={ponteiro.x}
                  y2={ponteiro.y}
                  stroke="var(--cin-vermelho-texto)"
                  strokeWidth={2}
                />
              )}
            </svg>
            {marcas.map((marca) => {
              const { x, y } = coordenadas(marca.posicao, marca.raio);
              const escolhida = marca === selecionada;
              const interno = marca.raio === RAIO_INTERNO;
              return (
                <button
                  key={marca.valor}
                  type="button"
                  aria-label={
                    modo === 'hora'
                      ? `${doisDigitos(marca.valor)} horas`
                      : `${doisDigitos(marca.valor)} minutos`
                  }
                  aria-pressed={escolhida}
                  onClick={() => escolher(marca)}
                  style={{ left: x, top: y }}
                  className={`absolute flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full tabular-nums ${
                    interno ? 'text-xs text-cin-meta' : 'text-sm text-cin-preto'
                  } ${
                    escolhida
                      ? 'bg-cin-vermelho-texto font-semibold text-white'
                      : 'hover:bg-cin-cinza'
                  } ${CLASSE_FOCO}`}
                >
                  {marca.texto}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-cin-meta">
            {modo === 'hora' ? 'Escolha a hora' : 'Escolha os minutos (ou digite no campo)'}
          </p>
        </div>
      </PopupCampo>
    </div>
  );
});
