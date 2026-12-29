"use client";

import NextLink from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";

// Un lien du site public. Par défaut, Next télécharge d'avance chaque page
// dont un lien est à l'écran : sur /metiers, dix-huit pages pour un visiteur
// qui en ouvrira une, et partout le code de l'inscription, pendant que la
// page s'affiche encore. Ici, la page visée se charge au premier contact du
// doigt ou de la souris : assez tôt pour paraître immédiate, sans gaspiller
// un petit forfait. (L'inscription est préparée à part, voir Entete.tsx.)
export default function Lien({ href, ...reste }: Omit<ComponentProps<typeof NextLink>, "href" | "prefetch"> & { href: string }) {
  const router = useRouter();
  const preparer = href.startsWith("/") ? () => router.prefetch(href) : undefined;
  return <NextLink href={href} prefetch={false} onTouchStart={preparer} onMouseEnter={preparer} {...reste} />;
}
