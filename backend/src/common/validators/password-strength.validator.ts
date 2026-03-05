import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';

const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()[\]\-_+=.,:;])[A-Za-z\d@$!%*?&#^()[\]\-_+=.,:;]{8,}$/;

export function IsStrongPassword(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isStrongPassword',
      target: object.constructor,
      propertyName,
      options: validationOptions ?? {
        message:
          'A senha deve ter no mínimo 8 caracteres, incluindo ao menos 1 letra maiúscula, 1 minúscula, 1 número e 1 caractere especial.',
      },
      validator: {
        validate(value: unknown, _args: ValidationArguments) {
          return typeof value === 'string' && PASSWORD_REGEX.test(value);
        },
      },
    });
  };
}
