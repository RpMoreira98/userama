if (process.env.NODE_ENV === 'production') {
  if (!process.env.ADMIN_PASSWORD?.trim()) {
    throw new Error(
      'Configuração obrigatória ausente em produção: defina ADMIN_PASSWORD.'
    );
  }
  if (!process.env.ADMIN_SESSION_SECRET?.trim()) {
    console.warn(
      '[AVISO] ADMIN_SESSION_SECRET não está definida. Os tokens de sessão do /admin serão invalidados a cada reinício do servidor.'
    );
  }
}
