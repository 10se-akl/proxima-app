import { CHAMP, LIBELLE } from "@/components/ui/recettes";
import { useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";

type FieldProps = {
  label: ReactNode;
  required?: boolean;
};

// 08/10 — 16 px au moins : en dessous, l'iPhone zoome toute la page dès
// qu'on touche le champ.
const CLASSE_CHAMP = `${CHAMP} py-3`;
const CLASSE_LIBELLE = LIBELLE;

// 27/09 — Le libellé est relié à son champ (htmlFor / id) : toucher
// « Téléphone » place le curseur dans le champ, et un lecteur d'écran
// annonce le bon libellé. Avant, les deux n'étaient reliés nulle part.
// Un `id` passé par l'appelant reste prioritaire. N'est importé que par
// des composants navigateur (« use client »).

export function Field({
  label,
  required,
  id,
  ...props
}: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const idAuto = useId();
  const idChamp = id ?? idAuto;
  return (
    <div>
      <label htmlFor={idChamp} className={CLASSE_LIBELLE}>
        {label} {required && <span className="text-signal-fonce">*</span>}
      </label>
      <input id={idChamp} required={required} className={CLASSE_CHAMP} {...props} />
    </div>
  );
}

export function TextareaField({
  label,
  required,
  id,
  ...props
}: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const idAuto = useId();
  const idChamp = id ?? idAuto;
  return (
    <div>
      <label htmlFor={idChamp} className={CLASSE_LIBELLE}>
        {label} {required && <span className="text-signal-fonce">*</span>}
      </label>
      <textarea id={idChamp} required={required} className={`${CLASSE_CHAMP} min-h-[6rem] resize-none leading-relaxed`} {...props} />
    </div>
  );
}
