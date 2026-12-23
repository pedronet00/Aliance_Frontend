import Swal from 'sweetalert2';

const classes = (danger: boolean) => ({
  popup: 'app-swal',
  icon: 'app-swal-icon',
  title: 'app-swal-title',
  htmlContainer: 'app-swal-text',
  actions: 'app-swal-actions',
  confirmButton: `btn ${danger ? 'btn-danger' : 'btn-primary'}`,
  cancelButton: 'btn btn-secondary',
  input: 'input app-swal-input',
  validationMessage: 'app-swal-validation',
});

interface ConfirmOptions {
  title: string;
  text?: string;
  confirmText: string;
  cancelText?: string;
  /** Ações destrutivas: botão vermelho e foco inicial em "Voltar". */
  danger?: boolean;
}

/** Pede confirmação num diálogo com o visual do app. Resolve true só se o usuário confirmar. */
export async function confirmAction({ title, text, confirmText, cancelText = 'Voltar', danger = false }: ConfirmOptions) {
  const result = await Swal.fire({
    title,
    text,
    icon: danger ? 'warning' : 'question',
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    reverseButtons: true,
    focusCancel: danger,
    buttonsStyling: false,
    closeButtonAriaLabel: 'Fechar',
    customClass: classes(danger),
  });
  return result.isConfirmed;
}

interface PromptOptions extends ConfirmOptions {
  label: string;
  placeholder?: string;
  /** Texto obrigatório (ex.: motivo do estorno). */
  required?: boolean;
  requiredMessage?: string;
  /** Limite de caracteres do campo na API. */
  maxLength?: number;
}

/** Confirmação com um campo de texto (ex.: motivo). Resolve o texto digitado, ou null se cancelar. */
export async function promptText({
  title, text, confirmText, cancelText = 'Voltar', danger = false, label, placeholder, required = true,
  requiredMessage = 'Preencha este campo para continuar.', maxLength = 500,
}: PromptOptions): Promise<string | null> {
  const result = await Swal.fire({
    title,
    text,
    icon: danger ? 'warning' : 'question',
    input: 'textarea',
    inputLabel: label,
    inputPlaceholder: placeholder,
    inputAttributes: { 'aria-label': label, maxlength: String(maxLength) },
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    reverseButtons: true,
    buttonsStyling: false,
    closeButtonAriaLabel: 'Fechar',
    customClass: classes(danger),
    inputValidator: valor => (required && !valor?.trim() ? requiredMessage : null),
  });
  return result.isConfirmed ? String(result.value ?? '').trim() : null;
}
