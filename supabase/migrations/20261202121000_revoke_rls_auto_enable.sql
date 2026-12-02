-- Função SECURITY DEFINER do template do projeto (gatilho que ativa RLS em tabelas novas).
-- Só o gatilho de evento precisa dela; ninguém deve poder chamá-la pela API REST.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
