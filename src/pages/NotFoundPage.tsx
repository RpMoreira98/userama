import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div className="bg-userama-surface text-userama-ink rounded-xl p-10 text-center border border-userama-border space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-userama-ink-muted">
          Erro 404
        </p>
        <h1 className="text-3xl font-bold">Página não encontrada</h1>
        <p className="text-sm text-userama-ink-muted max-w-md mx-auto">
          O endereço acessado não existe ou foi movido. Volte para a vitrine principal para continuar navegando.
        </p>
        <div className="pt-2">
          <Link
            to="/"
            className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-md bg-userama-bg-dark text-userama-text text-sm font-semibold hover:bg-userama-bg-deep transition-colors"
          >
            Voltar para o início
          </Link>
        </div>
      </div>
    </div>
  );
}
