import { ptBR } from 'date-fns/locale';
import { CalendarDays } from 'lucide-react';
import {
  type ChangeEvent,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  forwardRef,
  useRef,
  useState,
} from 'react';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/style.css';
import { brParaIso, ehDiaIso, isoParaBr, mascararData } from './entradaDataHora';
import { CLASSE_FOCO } from './estilos';
import { PopupCampo } from './PopupCampo';

type CampoDataProps = Omit<
  ComponentPropsWithoutRef<'input'>,
  'type' | 'value' | 'defaultValue' | 'onChange'
> & {
  /** Dia em `YYYY-MM-DD` (ou o texto incompleto que a pessoa digitou). */
  value: string;
  /**
   * Recebe `YYYY-MM-DD` quando a data digitada está completa e existe; enquanto não está,
   * recebe o texto como foi digitado, que a validação do formulário recusa.
   */
  onValueChange: (valor: string) => void;
};

/** O que o campo entrega ao formulário para um texto digitado. */
const valorDoTexto = (texto: string) => brParaIso(texto) ?? texto;

/** `YYYY-MM-DD` como data local (sem passar por UTC). */
function paraData(iso: string): Date | undefined {
  if (!ehDiaIso(iso)) return undefined;
  const [ano, mes, dia] = iso.split('-').map(Number);
  return new Date(ano, mes - 1, dia);
}

const doisDigitos = (n: number) => String(n).padStart(2, '0');
const paraIso = (d: Date) =>
  `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}`;

/** Cores do calendário com os tokens do CIn (claro e escuro). */
const CORES_CALENDARIO = {
  '--rdp-accent-color': 'var(--cin-vermelho-texto)',
  '--rdp-accent-background-color': 'var(--cin-cinza-suave)',
  '--rdp-today-color': 'var(--cin-vermelho-texto)',
  '--rdp-day-width': '38px',
  '--rdp-day-height': '38px',
  '--rdp-day_button-width': '36px',
  '--rdp-day_button-height': '36px',
} as CSSProperties;

const CLASSE_BOTAO_ICONE = `absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1.5 text-cin-meta hover:text-cin-vermelho-texto disabled:cursor-not-allowed ${CLASSE_FOCO}`;

/**
 * Data no padrão brasileiro (`dd/mm/aaaa`), digitada ou escolhida no calendário (pt-BR).
 * Substitui o `<input type="date">`, cujo formato segue o idioma do navegador (`mm/dd/yyyy`
 * num navegador em inglês) e não pode ser fixado pela página. O formulário continua com
 * `YYYY-MM-DD`.
 */
export const CampoData = forwardRef<HTMLInputElement, CampoDataProps>(function CampoData(
  { value, onValueChange, className, disabled, ...props },
  ref,
) {
  const [texto, setTexto] = useState(() => isoParaBr(value));
  const [valorAnterior, setValorAnterior] = useState(value);
  const [aberto, setAberto] = useState(false);
  const ancora = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);

  // O valor recebido mudou. Se não foi pela digitação aqui (formulário reiniciado, datas
  // propostas pelo arrasto no calendário), reexibe no formato brasileiro.
  if (value !== valorAnterior) {
    setValorAnterior(value);
    if (value !== valorDoTexto(texto)) setTexto(isoParaBr(value));
  }

  function aoMudar(evento: ChangeEvent<HTMLInputElement>) {
    const novo = mascararData(evento.target.value);
    setTexto(novo);
    onValueChange(valorDoTexto(novo));
  }

  function fechar(devolverFoco: boolean) {
    setAberto(false);
    if (devolverFoco) botao.current?.focus();
  }

  function aoEscolher(dia: Date | undefined) {
    if (!dia) return;
    const iso = paraIso(dia);
    setTexto(isoParaBr(iso));
    onValueChange(iso);
    fechar(true);
  }

  const selecionado = paraData(value);
  const rotulo = props['aria-label'];

  return (
    <div ref={ancora} className="relative">
      <input
        {...props}
        ref={ref}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder="dd/mm/aaaa"
        maxLength={10}
        disabled={disabled}
        value={texto}
        onChange={aoMudar}
        className={`${className ?? ''} pr-11`}
      />
      <button
        ref={botao}
        type="button"
        disabled={disabled}
        aria-label={rotulo ? `Abrir calendário: ${rotulo}` : 'Abrir calendário'}
        aria-haspopup="dialog"
        aria-expanded={aberto}
        onClick={() => setAberto((a) => !a)}
        className={CLASSE_BOTAO_ICONE}
      >
        <CalendarDays className="h-5 w-5" aria-hidden="true" />
      </button>
      <PopupCampo
        aberto={aberto}
        aoFechar={fechar}
        ancora={ancora}
        rotulo={rotulo ? `Calendário: ${rotulo}` : 'Calendário'}
      >
        <DayPicker
          mode="single"
          locale={ptBR}
          selected={selecionado}
          defaultMonth={selecionado}
          onSelect={aoEscolher}
          autoFocus
          style={CORES_CALENDARIO}
        />
      </PopupCampo>
    </div>
  );
});
