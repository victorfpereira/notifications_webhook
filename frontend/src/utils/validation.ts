const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()[\]\-_+=.,:;])[A-Za-z\d@$!%*?&#^()[\]\-_+=.,:;]{8,}$/;

export function isStrongPassword(value: string): boolean {
  return PASSWORD_REGEX.test(value);
}

export const passwordHelp =
  'Mínimo 8 caracteres, com ao menos 1 maiúscula, 1 minúscula, 1 número e 1 caractere especial.';
