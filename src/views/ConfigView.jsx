import { Link2, Bell, Moon, Sun, Smartphone, Mail, CreditCard, Trash2, ChevronRight } from 'lucide-react'

function Row({ icon: Icon, iconColor = '#6366f1', title, sub, right, onClick, danger }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/40 transition-all hover:bg-slate-800 ${danger ? 'border-red-500/20 bg-red-500/5' : ''}`}
    >
      <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: iconColor + '20' }}>
        <Icon size={17} style={{ color: iconColor }} />
      </div>
      <div className="flex-1 text-left min-w-0">
        <p className={`text-sm font-semibold ${danger ? 'text-red-400' : 'text-white'}`}>{title}</p>
        {sub && <p className="text-xs text-slate-500 mt-0.5">{sub}</p>}
      </div>
      {right || <ChevronRight size={15} className="text-slate-600 shrink-0" />}
    </button>
  )
}

function Toggle({ value, onChange }) {
  return (
    <div
      onClick={() => onChange(!value)}
      className={`w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${value ? 'bg-indigo-600' : 'bg-slate-700'}`}
    >
      <div className={`w-5 h-5 bg-white rounded-full shadow mt-0.5 transition-transform ${value ? 'translate-x-5' : 'translate-x-0.5'}`} />
    </div>
  )
}

export function ConfigView({ dark, onToggleDark }) {
  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-xl font-bold text-white">Configurações</h1>

      <Section title="Banco">
        <Row icon={Link2} iconColor="#6366f1" title="Conectar Itaú" sub="Via Open Finance Brasil (somente leitura)" />
        <Row icon={CreditCard} iconColor="#14b8a6" title="Contas vinculadas" sub="Nenhuma conta conectada" />
      </Section>

      <Section title="Notificações">
        <Row icon={Bell} iconColor="#f59e0b" title="Alertas de vencimento" sub="5 dias, 1 dia e no vencimento" right={<Toggle value={true} onChange={() => {}} />} />
        <Row icon={Mail} iconColor="#3b82f6" title="E-mail" sub="marcelo.kling@gmail.com" />
        <Row icon={Smartphone} iconColor="#22c55e" title="SMS" sub="Número não configurado" />
      </Section>

      <Section title="Aparência">
        <Row
          icon={dark ? Moon : Sun}
          iconColor="#a855f7"
          title="Modo escuro"
          sub={dark ? 'Ativado' : 'Desativado'}
          right={<Toggle value={dark} onChange={onToggleDark} />}
        />
      </Section>

      <Section title="Dados">
        <Row icon={Trash2} iconColor="#ef4444" title="Limpar todos os dados" sub="Remove todos os compromissos" danger onClick={() => {
          if (confirm('Tem certeza? Esta ação não pode ser desfeita.')) {
            localStorage.clear()
            window.location.reload()
          }
        }} />
      </Section>

      <p className="text-center text-[10px] text-slate-700 pb-2">Agenda de Compromissos v1.0</p>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest px-1">{title}</p>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  )
}
