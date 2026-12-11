/**
 * Formata uma data como tempo relativo em português.
 * Ex.: "agora mesmo", "há 5 minutos", "há 2 horas", "há 3 dias".
 * Para datas mais antigas, volta a data completa em pt-BR.
 */
export function tempoRelativo(dataISO: string): string {
  const data = new Date(dataISO).getTime();
  if (Number.isNaN(data)) return "";
  const diffSeg = Math.round((Date.now() - data) / 1000);
  if (diffSeg < 60) return "agora mesmo";

  const rtf = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });
  const minutos = Math.floor(diffSeg / 60);
  if (minutos < 60) return rtf.format(-minutos, "minute");
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return rtf.format(-horas, "hour");
  const dias = Math.floor(horas / 24);
  if (dias < 30) return rtf.format(-dias, "day");
  const meses = Math.floor(dias / 30);
  if (meses < 12) return rtf.format(-meses, "month");
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(dataISO));
}

/**
 * Iniciais de um nome para usar no avatar quando não há foto.
 * Ex.: "Ana Souza" -> "AS", "Renato" -> "R".
 */
export function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "?";
  if (partes.length === 1) return partes[0].charAt(0).toUpperCase();
  return (
    partes[0].charAt(0) + partes[partes.length - 1].charAt(0)
  ).toUpperCase();
}
