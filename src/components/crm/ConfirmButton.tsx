"use client";

type Props = {
  message: string;
  children: React.ReactNode;
  className?: string;
  /** Acción distinta a la del formulario (p. ej. borrar dentro de un formulario de editar). */
  formAction?: (formData: FormData) => void | Promise<void>;
};

/** Botón de envío que pide confirmación antes de borrar algo. */
export function ConfirmButton({ message, children, className, formAction }: Props) {
  return (
    <button
      formAction={formAction}
      formNoValidate
      className={className ?? "crm-btn-danger"}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
