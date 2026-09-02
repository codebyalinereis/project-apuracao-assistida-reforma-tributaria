"use client";
import { AlertTriangle } from "lucide-react";

/** Banner amarelo exibido quando a API não responde e a tela cai no mock. */
export function AvisoBackendIndisponivel({ visivel }: { visivel: boolean }) {
  if (!visivel) return null;
  return (
    <div className="flex items-center gap-2 rounded-lg border border-yellow-300 bg-yellow-50 px-4 py-3 text-sm text-yellow-900">
      <AlertTriangle className="w-4 h-4 flex-shrink-0" />
      Backend indisponível — exibindo dados de demonstração. Inicie o backend em{" "}
      <code className="mx-1 font-mono text-xs bg-yellow-100 px-1 rounded">http://localhost:8001</code>{" "}
      e clique em Atualizar.
    </div>
  );
}
