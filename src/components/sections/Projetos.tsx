import ProjetosGiro from "@/components/projetos/ProjetosGiro";
import { projetos } from "@/data/projetos";

/** Seção Projetos (#projetos): carrossel 3D com os sistemas entregues (dados de src/data/projetos.ts). */
export default function Projetos() {
  return <ProjetosGiro projetos={projetos} />;
}
