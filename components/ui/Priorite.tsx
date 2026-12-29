import { ETIQUETTE, FORME_ETIQUETTE } from "@/components/ui/recettes";

// La priorité d'un projet, dite partout de la même façon : un point et le
// mot, en ambre (à faire).
export function Priorite({ niveau, className = "" }: { niveau: "urgent" | "important" | string | null | undefined; className?: string }) {
  if (niveau !== "urgent" && niveau !== "important") return null;
  return <span className={`${FORME_ETIQUETTE} ${ETIQUETTE.attention} ${className}`}>{niveau === "urgent" ? "Urgent" : "Important"}</span>;
}
